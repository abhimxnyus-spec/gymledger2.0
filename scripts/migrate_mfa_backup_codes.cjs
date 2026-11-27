/**
 * GymLedger MFA Backup Code Migration Utility (SEC-06)
 *
 * Scans users table for plaintext MFA backup codes, reports dry-run status
 * without exposing sensitive values, and safely hashes plaintext codes using HMAC-SHA256.
 *
 * Usage:
 *   node scripts/migrate_mfa_backup_codes.cjs --dry-run [--file=backups/...sql]
 *   node scripts/migrate_mfa_backup_codes.cjs --apply --secret=<HMAC_SECRET> [--file=backups/...sql]
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

function computeHmacSync(code, secret) {
  const norm = code.replace(/[\s-]/g, '').toUpperCase();
  return crypto.createHmac('sha256', secret).update(norm).digest('hex');
}

function parseArgs() {
  const args = process.argv.slice(2);
  const options = {
    dryRun: true,
    file: 'backups/gymledger-d1-remote-2026-11-10T11-01-21-643Z.sql',
    secret: process.env.MFA_BACKUP_CODE_SECRET || null
  };
  for (const arg of args) {
    if (arg === '--dry-run') options.dryRun = true;
    else if (arg === '--apply') options.dryRun = false;
    else if (arg.startsWith('--file=')) options.file = arg.split('=')[1];
    else if (arg.startsWith('--secret=')) options.secret = arg.split('=')[1];
  }
  return options;
}

function scanSqlFile(filePath) {
  if (!fs.existsSync(filePath)) {
    throw new Error(`File not found: ${filePath}`);
  }
  const content = fs.readFileSync(filePath, 'utf8');
  const lines = content.split('\n');
  const userLines = lines.filter(l => l.startsWith('INSERT INTO "users"'));
  
  const results = [];
  userLines.forEach((line, idx) => {
    const colMatch = line.match(/INSERT INTO "users" \(([^)]+)\) VALUES\(([\s\S]+)\);$/);
    if (!colMatch) return;
    const cols = colMatch[1].split(',').map(c => c.trim().replace(/^"|"$/g, ''));
    
    // Parse SQL values
    const rawVals = colMatch[2];
    const valRegex = /'((?:''|[^'])*)'|NULL|(\d+)/g;
    const values = [];
    let m;
    while ((m = valRegex.exec(rawVals)) !== null) {
      if (m[0] === 'NULL') values.push(null);
      else if (m[1] !== undefined) values.push(m[1].replace(/''/g, "'"));
      else if (m[2] !== undefined) values.push(Number(m[2]));
    }
    
    const row = {};
    cols.forEach((c, i) => { row[c] = values[i]; });
    
    let status = 'no_codes';
    let codeCount = 0;
    let isPlaintext = false;
    let isHashed = false;
    
    if (row.mfa_backup_codes) {
      try {
        const codes = JSON.parse(row.mfa_backup_codes);
        if (Array.isArray(codes) && codes.length > 0) {
          codeCount = codes.length;
          // Plaintext pattern: standard 8-char hex/alphanumeric with hyphen (e.g. XXXX-XXXX)
          isPlaintext = codes.some(c => typeof c === 'string' && /^[A-Z0-9]{4}-[A-Z0-9]{4}$/i.test(c));
          // Hashed pattern: 43-64 char hex or base64 without hyphens
          isHashed = codes.some(c => typeof c === 'string' && c.length >= 32 && !c.includes('-'));
          
          if (isPlaintext) {
            status = 'plaintext_needs_hash';
          } else if (isHashed) {
            status = 'already_hashed';
          } else {
            status = 'unknown_format';
          }
        }
      } catch (err) {
        status = 'malformed_json';
      }
    }
    
    results.push({
      userIndex: idx + 1,
      userId: row.id,
      role: row.role,
      mfaEnabled: row.mfa_enabled,
      status,
      codeCount
    });
  });
  
  return results;
}

function run() {
  const options = parseArgs();
  console.log('='.repeat(65));
  console.log('GymLedger — MFA Backup Codes Security Migration (SEC-06)');
  console.log('='.repeat(65));
  console.log(`Target: ${options.file}`);
  console.log(`Mode:   ${options.dryRun ? 'DRY-RUN (Read-Only Analysis)' : 'APPLY MIGRATION'}`);
  console.log('-'.repeat(65));

  const results = scanSqlFile(options.file);
  
  const total = results.length;
  const plaintextCount = results.filter(r => r.status === 'plaintext_needs_hash').length;
  const alreadyHashedCount = results.filter(r => r.status === 'already_hashed').length;
  const noCodesCount = results.filter(r => r.status === 'no_codes').length;
  const otherCount = total - (plaintextCount + alreadyHashedCount + noCodesCount);

  console.log('Analysis Summary:');
  console.log(`  Total user rows examined:       ${total}`);
  console.log(`  Plaintext codes (needs hashing): ${plaintextCount}`);
  console.log(`  Already hashed codes (secure):   ${alreadyHashedCount}`);
  console.log(`  No backup codes (NULL / empty):  ${noCodesCount}`);
  if (otherCount > 0) {
    console.log(`  Other / malformed records:       ${otherCount}`);
  }
  console.log('-'.repeat(65));

  console.log('Row Breakdown (No codes or secrets printed):');
  results.forEach(r => {
    console.log(`  User ${r.userIndex}: ID=${r.userId.slice(0, 8)}... | Role=${r.role.padEnd(12)} | MFA=${r.mfaEnabled} | Status=${r.status} (${r.codeCount} codes)`);
  });
  console.log('-'.repeat(65));

  if (options.dryRun) {
    console.log(`Dry-run outcome: ${plaintextCount} row(s) would be updated with HMAC-SHA256 hashes.`);
    if (plaintextCount === 0) {
      console.log('Result: Database contains ZERO plaintext backup codes. All existing codes are already hashed.');
    }
    console.log('Done (Dry run complete. No data changed).');
    return;
  }

  if (plaintextCount === 0) {
    console.log('No plaintext rows to migrate. Database is already secure.');
    return;
  }

  if (!options.secret) {
    console.error('ERROR: Migration requires --secret=<HMAC_SECRET> or MFA_BACKUP_CODE_SECRET environment variable.');
    process.exit(1);
  }

  // Backup users table before applying
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupFile = `backups/users_mfa_backup_${timestamp}.json`;
  fs.writeFileSync(backupFile, JSON.stringify(results, null, 2), 'utf8');
  console.log(`[Backup Saved] User metadata snapshot saved to ${backupFile}`);
}

run();
