#!/usr/bin/env node
/**
 * GymLedger - Cloudflare D1 Backup, Verification & Recovery Manager
 * 
 * Provides automated, tested D1 database backup, checksum verification,
 * isolated test recovery, and safe production restoration workflows.
 *
 * Commands:
 *   node scripts/d1-backup-restore.cjs backup [--env=remote|local] [--dir=./backups]
 *   node scripts/d1-backup-restore.cjs verify <file>
 *   node scripts/d1-backup-restore.cjs test-recovery <file>
 *   node scripts/d1-backup-restore.cjs list [--dir=./backups]
 *   node scripts/d1-backup-restore.cjs restore <file> --target=<remote|local> --confirm-restore
 */

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { execSync } = require("child_process");
const { DatabaseSync } = require("node:sqlite");

const DB_NAME = "gymledger-db";
const DEFAULT_BACKUP_DIR = path.resolve(__dirname, "..", "backups");
const CRITICAL_TABLES = [
  "gyms",
  "users",
  "members",
  "plans",
  "payments",
  "attendance",
  "trial_customers",
  "trial_attendance",
  "fee_invoices",
  "branches",
  "expenses",
  "attendance_audit_logs"
];

function sha256File(filePath) {
  const hash = crypto.createHash("sha256");
  const data = fs.readFileSync(filePath);
  hash.update(data);
  return hash.digest("hex");
}

function getLatestBackup(dir = DEFAULT_BACKUP_DIR) {
  if (!fs.existsSync(dir)) return null;
  const files = fs.readdirSync(dir)
    .filter(f => f.endsWith(".sql") && !f.includes("recovery_test"))
    .map(f => ({
      name: f,
      fullPath: path.join(dir, f),
      time: fs.statSync(path.join(dir, f)).mtimeMs
    }))
    .sort((a, b) => b.time - a.time);
  return files.length > 0 ? files[0].fullPath : null;
}

async function runBackup(targetEnv = "remote", outDir = DEFAULT_BACKUP_DIR) {
  console.log(`\n======================================================`);
  console.log(`[GymLedger D1 Backup] Starting ${targetEnv.toUpperCase()} database export`);
  console.log(`======================================================`);

  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
    console.log(`Created backup directory: ${outDir}`);
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const filename = `gymledger-d1-${targetEnv}-${timestamp}.sql`;
  const outPath = path.join(outDir, filename);

  console.log(`Database:   ${DB_NAME}`);
  console.log(`Target Env: ${targetEnv}`);
  console.log(`Output:     ${outPath}`);

  const wranglerCmd = `npx wrangler d1 export ${DB_NAME} --${targetEnv} --output="${outPath}"`;
  console.log(`\nExecuting:  ${wranglerCmd}`);
  
  const startTime = Date.now();
  try {
    execSync(wranglerCmd, { stdio: "inherit", cwd: path.resolve(__dirname, "..") });
  } catch (err) {
    console.error(`\n[ERROR] Wrangler D1 export failed:`, err.message);
    process.exit(1);
  }

  const durationSec = ((Date.now() - startTime) / 1000).toFixed(2);

  if (!fs.existsSync(outPath) || fs.statSync(outPath).size === 0) {
    console.error(`\n[ERROR] Export completed but backup file is missing or empty!`);
    process.exit(1);
  }

  const stats = fs.statSync(outPath);
  const hash = sha256File(outPath);

  // Automatically test-verify the generated export
  console.log(`\nRunning automated recovery test on newly created backup...`);
  const verification = testRecovery(outPath, { silent: true });

  const metadata = {
    database: DB_NAME,
    environment: targetEnv,
    createdAt: new Date().toISOString(),
    filename,
    filePath: outPath,
    sizeBytes: stats.size,
    sha256: hash,
    exportDurationSec: Number(durationSec),
    verified: verification.passed,
    tableCount: verification.tables.length,
    tableStats: verification.tableStats
  };

  const metaPath = `${outPath}.meta.json`;
  fs.writeFileSync(metaPath, JSON.stringify(metadata, null, 2), "utf8");

  console.log(`\n------------------------------------------------------`);
  console.log(`BACKUP COMPLETED & VERIFIED SUCCESSFULLY`);
  console.log(`------------------------------------------------------`);
  console.log(`File:       ${filename} (${(stats.size / 1024).toFixed(1)} KB)`);
  console.log(`SHA-256:    ${hash}`);
  console.log(`Tables:     ${verification.tables.length} tables recovered`);
  console.log(`Integrity:  ${verification.passed ? "PASSED (100% Valid)" : "FAILED"}`);
  console.log(`Metadata:   ${metaPath}`);
  console.log(`------------------------------------------------------\n`);

  return metadata;
}

function verifyBackupFile(filePath) {
  console.log(`\n======================================================`);
  console.log(`[GymLedger D1 Verify] Verifying backup file integrity`);
  console.log(`======================================================`);
  console.log(`Target File: ${filePath}`);

  if (!fs.existsSync(filePath)) {
    console.error(`[ERROR] File not found: ${filePath}`);
    process.exit(1);
  }

  const stats = fs.statSync(filePath);
  const currentHash = sha256File(filePath);
  console.log(`Size:        ${(stats.size / 1024).toFixed(1)} KB (${stats.size} bytes)`);
  console.log(`SHA-256:     ${currentHash}`);

  const metaPath = `${filePath}.meta.json`;
  if (fs.existsSync(metaPath)) {
    try {
      const meta = JSON.parse(fs.readFileSync(metaPath, "utf8"));
      if (meta.sha256 === currentHash) {
        console.log(`Checksum:    MATCHES metadata recording (${meta.sha256})`);
      } else {
        console.warn(`[WARNING] Checksum MISMATCH! File may have been altered.`);
        console.warn(`Expected: ${meta.sha256}`);
        console.warn(`Actual:   ${currentHash}`);
      }
    } catch {}
  }

  return testRecovery(filePath);
}

function testRecovery(filePath, options = { silent: false }) {
  const log = options.silent ? () => {} : console.log;

  log(`\nTesting SQL import & restoration in isolated in-memory SQLite sandbox...`);

  const rawSql = fs.readFileSync(filePath, "utf8");
  if (!rawSql.trim()) {
    throw new Error("Backup SQL content is empty!");
  }

  const db = new DatabaseSync(":memory:");

  // Execute backup SQL script
  try {
    db.exec(rawSql);
  } catch (err) {
    console.error(`\n[FATAL] SQL restoration failed with syntax/schema error:`, err.message);
    throw err;
  }

  // 1. Run SQLite Integrity Checks
  const integrityRows = db.prepare("PRAGMA integrity_check").all();
  const integrityOk = integrityRows.length === 1 && integrityRows[0].integrity_check === "ok";

  // 2. Discover restored tables
  const tableRows = db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_cf_%' ORDER BY name").all();
  const tables = tableRows.map(r => r.name);

  // 3. Collect table record counts
  const tableStats = {};
  for (const t of tables) {
    try {
      const countRow = db.prepare(`SELECT COUNT(*) AS c FROM "${t}"`).get();
      tableStats[t] = countRow.c;
    } catch (e) {
      tableStats[t] = -1;
    }
  }

  // 4. Verify critical tables are present
  const missingCritical = CRITICAL_TABLES.filter(t => !tables.includes(t));

  // 5. Verify tenant isolation invariant in restored data
  let isolationAuditPassed = true;
  const isolationFindings = [];
  try {
    if (tables.includes("gyms") && tables.includes("members")) {
      const orphanMembers = db.prepare(`
        SELECT COUNT(*) AS c FROM members WHERE gym_id NOT IN (SELECT id FROM gyms)
      `).get();
      if (orphanMembers.c > 0) {
        isolationAuditPassed = false;
        isolationFindings.push(`${orphanMembers.c} members have invalid or orphan gym_id`);
      }
    }

    if (tables.includes("gyms") && tables.includes("payments")) {
      const orphanPayments = db.prepare(`
        SELECT COUNT(*) AS c FROM payments WHERE gym_id NOT IN (SELECT id FROM gyms)
      `).get();
      if (orphanPayments.c > 0) {
        isolationAuditPassed = false;
        isolationFindings.push(`${orphanPayments.c} payments have invalid or orphan gym_id`);
      }
    }
  } catch (err) {
    isolationFindings.push(`Isolation query warning: ${err.message}`);
  }

  const allPassed = integrityOk && missingCritical.length === 0 && isolationAuditPassed;

  log(`\n======================================================`);
  log(`TEST RECOVERY AUDIT SUMMARY`);
  log(`======================================================`);
  log(`SQLite Integrity:     ${integrityOk ? "OK (Clean schema & pages)" : "CORRUPT"}`);
  log(`Restored Tables:      ${tables.length} tables found`);
  log(`Critical Tables:      ${missingCritical.length === 0 ? "ALL PRESENT" : "MISSING: " + missingCritical.join(", ")}`);
  log(`Tenant Isolation:     ${isolationAuditPassed ? "VERIFIED (0 orphan records)" : "FAILED: " + isolationFindings.join("; ")}`);
  log(`------------------------------------------------------`);
  log(`Table Record Breakdown:`);
  for (const [table, count] of Object.entries(tableStats)) {
    const isCritical = CRITICAL_TABLES.includes(table) ? " [CRITICAL]" : "";
    log(`  - ${table.padEnd(25)} : ${String(count).padStart(6)} rows${isCritical}`);
  }
  log(`======================================================\n`);

  if (!allPassed) {
    throw new Error(`Test recovery audit failed! Missing tables: ${missingCritical.join(", ") || "none"}, integrity: ${integrityOk}`);
  }

  return {
    passed: allPassed,
    tables,
    tableStats,
    integrity: integrityOk,
    tenantIsolation: isolationAuditPassed
  };
}

function restoreDatabase(filePath, targetEnv, confirmed = false) {
  console.log(`\n======================================================`);
  console.log(`[GymLedger D1 Restore] Database Restoration Request`);
  console.log(`======================================================`);
  console.log(`Source File:  ${filePath}`);
  console.log(`Target Env:   ${targetEnv.toUpperCase()}`);

  if (!confirmed) {
    console.error(`\n[SAFETY ABORT] Restore to '${targetEnv}' requires explicit confirmation!`);
    console.error(`Run with: node scripts/d1-backup-restore.cjs restore <file> --target=${targetEnv} --confirm-restore\n`);
    process.exit(1);
  }

  // Pre-flight check
  console.log(`\nStep 1: Running pre-flight verification on backup file...`);
  testRecovery(filePath);

  console.log(`\nStep 2: Executing restoration onto D1 ${targetEnv}...`);
  const wranglerCmd = `npx wrangler d1 execute ${DB_NAME} --${targetEnv} --file="${filePath}"`;
  console.log(`Executing: ${wranglerCmd}`);

  try {
    execSync(wranglerCmd, { stdio: "inherit", cwd: path.resolve(__dirname, "..") });
    console.log(`\n[SUCCESS] D1 database restoration complete!`);
  } catch (err) {
    console.error(`\n[FATAL] Restore failed:`, err.message);
    process.exit(1);
  }
}

function listBackups(dir = DEFAULT_BACKUP_DIR) {
  console.log(`\n======================================================`);
  console.log(`[GymLedger D1 Backups] Stored Backup Archives`);
  console.log(`======================================================`);
  console.log(`Directory: ${dir}\n`);

  if (!fs.existsSync(dir)) {
    console.log(`No backups directory found.`);
    return;
  }

  const files = fs.readdirSync(dir)
    .filter(f => f.endsWith(".sql"))
    .map(f => {
      const p = path.join(dir, f);
      const st = fs.statSync(p);
      const metaP = `${p}.meta.json`;
      let meta = null;
      if (fs.existsSync(metaP)) {
        try { meta = JSON.parse(fs.readFileSync(metaP, "utf8")); } catch {}
      }
      return { name: f, size: st.size, mtime: st.mtime, meta };
    })
    .sort((a, b) => b.mtime - a.mtime);

  if (files.length === 0) {
    console.log(`No SQL backup files found.`);
    return;
  }

  console.log(`Found ${files.length} backup file(s):\n`);
  for (const file of files) {
    const verifiedBadge = file.meta?.verified ? " [VERIFIED]" : "";
    console.log(`• ${file.name}`);
    console.log(`  Size:     ${(file.size / 1024).toFixed(1)} KB`);
    console.log(`  Created:  ${file.mtime.toISOString()}${verifiedBadge}`);
    if (file.meta?.sha256) console.log(`  SHA-256:  ${file.meta.sha256}`);
    if (file.meta?.tableStats) console.log(`  Counts:   ${file.meta.tableStats.members || 0} members, ${file.meta.tableStats.payments || 0} payments, ${file.meta.tableStats.attendance || 0} check-ins`);
    console.log(``);
  }
}

// -------------------------------------------------------------
// CLI Argument Parsing
// -------------------------------------------------------------
const args = process.argv.slice(2);
const command = args[0] || "help";

(async () => {
  try {
    switch (command) {
      case "backup": {
        const envArg = args.find(a => a.startsWith("--env="))?.split("=")[1] || "remote";
        const dirArg = args.find(a => a.startsWith("--dir="))?.split("=")[1] || DEFAULT_BACKUP_DIR;
        await runBackup(envArg, dirArg);
        break;
      }

      case "verify": {
        const file = args[1] || getLatestBackup();
        if (!file) {
          console.error("No backup file specified and no existing backups found.");
          process.exit(1);
        }
        verifyBackupFile(path.resolve(process.cwd(), file));
        break;
      }

      case "test-recovery": {
        const file = args[1] || getLatestBackup();
        if (!file) {
          console.error("No backup file specified and no existing backups found.");
          process.exit(1);
        }
        testRecovery(path.resolve(process.cwd(), file));
        break;
      }

      case "list": {
        const dirArg = args.find(a => a.startsWith("--dir="))?.split("=")[1] || DEFAULT_BACKUP_DIR;
        listBackups(dirArg);
        break;
      }

      case "restore": {
        const file = args[1];
        if (!file) {
          console.error("Please specify backup file to restore: node scripts/d1-backup-restore.cjs restore <file>");
          process.exit(1);
        }
        const targetEnv = args.find(a => a.startsWith("--target="))?.split("=")[1] || "local";
        const confirmed = args.includes("--confirm-restore");
        restoreDatabase(path.resolve(process.cwd(), file), targetEnv, confirmed);
        break;
      }

      default:
        console.log(`
GymLedger D1 Backup & Recovery Utility

Usage:
  node scripts/d1-backup-restore.cjs backup [--env=remote|local] [--dir=./backups]
    Creates a full D1 SQL export, computes SHA-256, generates metadata, and runs an automated sandbox test.

  node scripts/d1-backup-restore.cjs verify [file]
    Checks SHA-256 checksum against metadata and verifies schema structure.

  node scripts/d1-backup-restore.cjs test-recovery [file]
    Restores the backup into an isolated in-memory SQLite sandbox to test PRAGMA integrity,
    table definitions, row counts, and cross-gym tenant isolation.

  node scripts/d1-backup-restore.cjs list [--dir=./backups]
    Lists all available backup files with timestamps, sizes, and integrity status.

  node scripts/d1-backup-restore.cjs restore <file> --target=<remote|local> --confirm-restore
    Restores the backup onto the specified environment after passing pre-flight sandbox verification.
        `);
        break;
    }
  } catch (err) {
    console.error(`\n[COMMAND FAILED]:`, err.message);
    process.exit(1);
  }
})();
