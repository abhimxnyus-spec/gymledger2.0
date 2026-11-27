import test, { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execSync } from "node:child_process";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const srcPath = path.resolve(__dirname, "..", "src", "index.js");
const src = fs.readFileSync(srcPath, "utf-8");

import {
  computeBackupCodeHmac,
  verifyBackupCodeCandidate,
  checkIpLoginLockout,
  recordIpLoginFailure,
  clearIpLoginFailures
} from "../src/index.js";

describe("GymLedger — Security Audit Fix: MFA Backup Codes Hardening (SEC-06)", () => {
  const testSecret = "test-server-hmac-secret-key-32-bytes-long!!";

  it("1. computeBackupCodeHmac computes deterministic 64-char hex HMAC-SHA256 signature", async () => {
    const code = "ABCD-1234";
    const hmac1 = await computeBackupCodeHmac(code, testSecret);
    const hmac2 = await computeBackupCodeHmac("abcd1234", testSecret);
    const hmac3 = await computeBackupCodeHmac("ABCD 1234", testSecret);

    assert.ok(hmac1, "HMAC must be computed");
    assert.equal(hmac1.length, 64, "HMAC-SHA256 hex must be exactly 64 characters");
    assert.equal(hmac1, hmac2, "Normalization must ignore hyphens and casing");
    assert.equal(hmac1, hmac3, "Normalization must ignore spaces");

    // Different code produces different HMAC
    const hmacDiff = await computeBackupCodeHmac("WXYZ-9999", testSecret);
    assert.notEqual(hmac1, hmacDiff, "Different codes must produce different HMAC signatures");

    // Missing secret or code returns null
    assert.equal(await computeBackupCodeHmac("", testSecret), null);
    assert.equal(await computeBackupCodeHmac(code, null), null);
  });

  it("2. verifyBackupCodeCandidate verifies modern HMAC-SHA256 hashed codes in constant time", async () => {
    const plainCodes = ["1111-2222", "3333-4444", "5555-6666"];
    const hashedCodes = await Promise.all(plainCodes.map(c => computeBackupCodeHmac(c, testSecret)));

    // Verify matching candidate
    const result1 = await verifyBackupCodeCandidate("3333-4444", hashedCodes, testSecret);
    assert.equal(result1.valid, true, "Valid code must match");
    assert.equal(result1.matchedIndex, 1, "Matched index must be 1");

    // Verify case and whitespace insensitivity
    const resultCase = await verifyBackupCodeCandidate("33334444", hashedCodes, testSecret);
    assert.equal(resultCase.valid, true, "Code without hyphen must match");
    assert.equal(resultCase.matchedIndex, 1);

    // Verify invalid candidate
    const resultBad = await verifyBackupCodeCandidate("9999-0000", hashedCodes, testSecret);
    assert.equal(resultBad.valid, false, "Invalid code must not match");
    assert.equal(resultBad.matchedIndex, -1);
  });

  it("3. verifyBackupCodeCandidate supports backward compatibility for legacy unsalted SHA-256 and plaintext", async () => {
    // Generate legacy SHA-256 base64 hash (matching old super-admin bootstrap)
    async function sha256(value) {
      const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
      return Buffer.from(hash).toString("base64url");
    }
    const legacyCode = "LEG1-2026";
    const legacyHash = await sha256(legacyCode.replace(/[\s-]/g, "").toUpperCase());
    const plaintextCode = "PLN1-2026";

    const storedCodes = [legacyHash, plaintextCode];

    // Check legacy hash match
    const legacyRes = await verifyBackupCodeCandidate("leg1-2026", storedCodes, testSecret);
    assert.equal(legacyRes.valid, true, "Legacy SHA-256 hash must be verified");
    assert.equal(legacyRes.matchedIndex, 0);

    // Check plaintext match fallback
    const plainRes = await verifyBackupCodeCandidate("pln1-2026", storedCodes, testSecret);
    assert.equal(plainRes.valid, true, "Plaintext legacy code must be verified");
    assert.equal(plainRes.matchedIndex, 1);
  });

  it("4. Backup codes are strictly single-use (consumed on use and rejected on second attempt)", async () => {
    const rawCodes = ["CODE-AAAA", "CODE-BBBB"];
    const storedList = await Promise.all(rawCodes.map(c => computeBackupCodeHmac(c, testSecret)));

    // First use: matches and gets burned
    const firstUse = await verifyBackupCodeCandidate("CODE-AAAA", storedList, testSecret);
    assert.equal(firstUse.valid, true);
    assert.equal(firstUse.matchedIndex, 0);

    // Burn matched code
    storedList.splice(firstUse.matchedIndex, 1);
    assert.equal(storedList.length, 1, "Stored list must now have 1 code");

    // Second use with same code: must fail
    const secondUse = await verifyBackupCodeCandidate("CODE-AAAA", storedList, testSecret);
    assert.equal(secondUse.valid, false, "Consumed backup code must be rejected on second use");
    assert.equal(secondUse.matchedIndex, -1);
  });

  it("5. Login MFA verification in src/index.js integrates backup code verification, single-use burn, and lockout", () => {
    // Check that /api/auth/login uses verifyBackupCodeCandidate
    assert.ok(
      src.includes("verifyBackupCodeCandidate(mfaCode, storedCodes, hmacSecret)"),
      "Login route must verify backup codes using verifyBackupCodeCandidate"
    );

    // Check that matched backup code is spliced and updated in DB
    const backupSpliceMatch = src.match(/storedCodes\.splice\(verifyResult\.matchedIndex, 1\);[\s\S]*?UPDATE users SET mfa_backup_codes = \?/);
    assert.ok(backupSpliceMatch, "Must burn used backup code and persist remaining codes to users table");

    // Check failed MFA triggers IP lockout tracker and persistent account lockout
    const mfaFailIdx = src.indexOf("if (!mfaValid) {");
    assert.ok(mfaFailIdx !== -1, "Must find if (!mfaValid) block");
    const mfaFailBlock = src.slice(mfaFailIdx, mfaFailIdx + 1500);
    assert.ok(mfaFailBlock.includes("recordIpLoginFailure(ip)"), "Failed 2FA must record IP failure");
    assert.ok(mfaFailBlock.includes("currentAttempts >= 5"), "Failed 2FA must check 5 attempts limit");
    assert.ok(mfaFailBlock.includes("UPDATE users SET failed_login_attempts"), "Failed 2FA must persist attempt count in DB");
    assert.ok(mfaFailBlock.includes("429"), "Failed 2FA exceeding threshold must return 429 lockout");
  });

  it("6. Super Admin recovery verification integrates HMAC verification and 15-minute lockout", () => {
    assert.ok(
      src.includes("verifyBackupCodeCandidate(recoveryCode, storedHashes, hmacSecret)"),
      "Recovery route must verify backup codes using verifyBackupCodeCandidate"
    );
    const recIdx = src.indexOf("if (!verifyResult.valid) {");
    assert.ok(recIdx !== -1, "Must find recovery code failure block");
    const recBlock = src.slice(recIdx, recIdx + 1500);
    assert.ok(recBlock.includes("recordIpLoginFailure(ip)"), "Recovery failure must record IP failure");
    assert.ok(recBlock.includes("429"), "Recovery lockout must return 429");
  });

  it("7. /api/account/2fa/status returns remaining codes count and never exposes stored codes", () => {
    const statusIdx = src.indexOf('path === "/api/account/2fa/status"');
    assert.ok(statusIdx !== -1, "Must find 2fa status route");
    const statusBlock = src.slice(statusIdx, statusIdx + 700);
    assert.ok(statusBlock.includes("backupCodesRemaining: remainingCodes"), "Must return backupCodesRemaining count");
    assert.ok(!statusBlock.includes("mfa_backup_codes:"), "Must NOT return mfa_backup_codes directly");
  });

  it("8. /api/account/2fa/setup and /api/auth/mfa/enable store only HMAC-SHA256 hashes", () => {
    const setupIdx = src.indexOf('path === "/api/account/2fa/setup"');
    assert.ok(setupIdx !== -1, "Must find 2fa setup route");
    const setupBlock = src.slice(setupIdx, setupIdx + 1200);
    assert.ok(setupBlock.includes("computeBackupCodeHmac(c, hmacSecret)"), "Setup must hash backup codes using computeBackupCodeHmac");

    const enableIdx = src.indexOf('path === "/api/auth/mfa/enable"');
    assert.ok(enableIdx !== -1, "Must find mfa enable route");
    const enableBlock = src.slice(enableIdx, enableIdx + 1200);
    assert.ok(enableBlock.includes("computeBackupCodeHmac(c, hmacSecret)"), "Enable must hash backup codes using computeBackupCodeHmac");
  });

  it("9. Migration script dry-run safely verifies zero plaintext codes in remote database backup", () => {
    const out = execSync("node scripts/migrate_mfa_backup_codes.cjs --dry-run", {
      encoding: "utf8",
      cwd: path.resolve(__dirname, "..")
    });

    assert.ok(out.includes("Total user rows examined:       5"), "Must examine 5 rows in production backup");
    assert.ok(out.includes("Plaintext codes (needs hashing): 0"), "Must detect 0 plaintext codes");
    assert.ok(out.includes("Already hashed codes (secure):   1"), "Must detect 1 already hashed super-admin row");
    assert.ok(out.includes("No backup codes (NULL / empty):  4"), "Must detect 4 NULL rows");
    // Verify no secret or code values are leaked in output
    assert.ok(!out.includes("OiKjEiQ"), "Output must not print hash or code values");
  });
});
