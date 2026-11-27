import test, { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const srcPath = path.resolve(__dirname, "..", "src", "index.js");
const src = fs.readFileSync(srcPath, "utf-8");

import {
  checkIpLoginLockout,
  recordIpLoginFailure,
  clearIpLoginFailures
} from "../src/index.js";

describe("GymLedger — Security Audit Fix 3: Login Lockout (SEC-04)", () => {
  it("1. IP login failure tracker locks after 5 attempts for exactly 15 minutes and reports remaining minutes", () => {
    const testIp = `192.0.2.${Math.floor(Math.random() * 200 + 10)}`;
    clearIpLoginFailures(testIp);

    assert.equal(checkIpLoginLockout(testIp).locked, false, "Fresh IP must not be locked");

    // 4 failed attempts -> not locked
    for (let i = 1; i <= 4; i++) {
      const res = recordIpLoginFailure(testIp);
      assert.equal(res.locked, false, `Attempt ${i} must not lock IP`);
      assert.equal(res.count, i);
      assert.equal(checkIpLoginLockout(testIp).locked, false);
    }

    // 5th failed attempt -> locked for 15 minutes
    const fifth = recordIpLoginFailure(testIp);
    assert.equal(fifth.locked, true, "5th attempt must trigger IP lockout");
    assert.equal(fifth.minsRemaining, 15, "Initial lockout must be 15 minutes");

    const lockState = checkIpLoginLockout(testIp);
    assert.equal(lockState.locked, true, "checkIpLoginLockout must return locked: true");
    assert.ok(lockState.minsRemaining >= 14 && lockState.minsRemaining <= 15, "Remaining minutes must be between 14 and 15");

    // Clear IP on success
    clearIpLoginFailures(testIp);
    assert.equal(checkIpLoginLockout(testIp).locked, false, "Clearing IP failures must unlock IP immediately");
  });

  it("2. src/index.js enforces persistent D1 lockout (failed_login_attempts and lockout_until in users)", () => {
    // Check D1 SELECT includes lockout columns
    assert.ok(
      src.includes("u.failed_login_attempts, u.lockout_until"),
      "Login query must select failed_login_attempts and lockout_until"
    );

    // Check account lockout check before password verification
    const accountLockIdx = src.indexOf("if (row.lockout_until && nowSec < Number(row.lockout_until))");
    assert.ok(accountLockIdx !== -1, "Must find account lockout check");
    const accountLockBlock = src.slice(accountLockIdx, accountLockIdx + 300);
    assert.ok(accountLockBlock.includes("minsRemaining"), "Must calculate remaining minutes for locked account");
    assert.ok(accountLockBlock.includes("429"), "Account lockout must return HTTP 429");
  });

  it("3. Generic error message is identical for unknown email and wrong password", () => {
    // Both return 'Login ID or password is incorrect.' with HTTP 401
    const unknownUserBlock = src.match(/if \(!row\) {([\s\S]*?)return fail\("Login ID or password is incorrect\.", 401\);/);
    assert.ok(unknownUserBlock, "Unknown user must return generic error");

    const badPassBlock = src.match(/if \(!validPass\) {([\s\S]*?)return fail\("Login ID or password is incorrect\.", 401\);/);
    assert.ok(badPassBlock, "Invalid password must return identical generic error");
  });

  it("4. 5 consecutive invalid passwords increment failed_login_attempts and set 15-minute D1 lockout", () => {
    const badPassIdx = src.indexOf("if (!validPass) {");
    assert.ok(badPassIdx !== -1, "Must find invalid password handler");
    const badPassCode = src.slice(badPassIdx, badPassIdx + 1200);
    assert.ok(badPassCode.includes("recordIpLoginFailure(ip)"), "Must record IP login failure");
    assert.ok(badPassCode.includes("currentAttempts = Number(row.failed_login_attempts || 0) + 1"), "Must increment attempts");
    assert.ok(badPassCode.includes("newLockoutUntil = nowSec + (15 * 60)"), "Must set 15-minute lockout on attempt 5");
    assert.ok(badPassCode.includes("UPDATE users"), "Must update users table with failed_login_attempts and lockout_until");
  });

  it("5. Successful login resets failed attempts counter and clears IP lockout", () => {
    const successMatch = src.match(/clearIpLoginFailures\(ip\);[\s\S]*?UPDATE users SET failed_login_attempts = 0, lockout_until = 0/);
    assert.ok(successMatch, "Successful login must clear IP failures and reset failed_login_attempts and lockout_until to 0");
  });

  it("6. Password reset request respects account lockout", () => {
    const pwResetMatch = src.match(/if \(path === "\/api\/auth\/password-reset\/request" && method === "POST"\) {([\s\S]*?)let generatedToken/);
    assert.ok(pwResetMatch, "Must find password reset request handler");
    const pwCode = pwResetMatch[1];
    assert.ok(pwCode.includes("userRow.lockout_until && nowSec < Number(userRow.lockout_until)"), "Password reset must check userRow.lockout_until");
    assert.ok(pwCode.includes("429"), "Password reset on locked account must return 429");
  });

  it("7. Password reset confirmation clears failed_login_attempts and lockout_until", () => {
    const confirmMatch = src.match(/if \(path === "\/api\/auth\/password-reset\/confirm" && method === "POST"\) {([\s\S]*?)password_lockout_until = 0, failed_login_attempts = 0, lockout_until = 0/);
    assert.ok(confirmMatch, "Password reset confirmation must reset failed_login_attempts and lockout_until");
  });

  it("8. Existing active sessions (requireUser) are never blocked by login lockout", () => {
    // requireUser inspects sessions and user.is_disabled, but does NOT invalidate session based on lockout_until
    const reqUserMatch = src.match(/async function requireUser\(request, env\) {([\s\S]*?)return row \|\| null;/);
    assert.ok(reqUserMatch, "Must find requireUser definition");
    assert.ok(!reqUserMatch[1].includes("row.lockout_until"), "Existing active session must not be blocked by login lockout_until");
  });

  it("9. Suspended workspaces are blocked from login", () => {
    assert.ok(
      src.includes('if (row.gym_status === "suspended")') &&
      src.includes('return fail("This workspace has been suspended or scheduled for deletion.", 403);'),
      "Login must reject suspended gym workspaces with 403"
    );
  });
});
