import test, { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";

const BASE_URL = (process.env.TEST_URL || "http://127.0.0.1:8787").trim();

class TestClient {
  constructor(baseUrl = BASE_URL) {
    this.baseUrl = baseUrl;
    this.cookie = null;
  }

  async request(path, options = {}) {
    const headers = {
      "Content-Type": "application/json",
      "Origin": this.baseUrl,
      "x-test-harness": "fixture",
      ...(options.headers || {})
    };
    if (this.cookie) {
      headers["Cookie"] = this.cookie;
    }
    const res = await fetch(`${this.baseUrl}${path}`, {
      ...options,
      headers
    });
    const scList = typeof res.headers.getSetCookie === "function" ? res.headers.getSetCookie() : [res.headers.get("set-cookie")].filter(Boolean);
    for (const sc of scList) {
      const match = sc.match(/fl_session=[^;]+/);
      if (match) {
        this.cookie = match[0];
      }
    }
    let data = null;
    const contentType = res.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      data = await res.json().catch(() => null);
    } else {
      data = await res.text().catch(() => null);
    }
    return { status: res.status, ok: res.ok, headers: res.headers, data };
  }
}

// RFC 6238 TOTP computation helper for integration testing
const B32_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
function base32Decode(str) {
  str = String(str || "").toUpperCase().replace(/=+$/, "").replace(/[\s-]/g, "");
  let bits = 0, val = 0, bytes = [];
  for (let i = 0; i < str.length; i++) {
    const idx = B32_CHARS.indexOf(str[i]);
    if (idx === -1) continue;
    val = (val << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      bytes.push((val >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return new Uint8Array(bytes);
}

async function computeTotp(secret, timeStep = Math.floor(Date.now() / 1000 / 30)) {
  const keyBytes = base32Decode(secret);
  const key = await crypto.subtle.importKey("raw", keyBytes, { name: "HMAC", hash: "SHA-1" }, false, ["sign"]);
  const counterBuf = new ArrayBuffer(8);
  const view = new DataView(counterBuf);
  view.setUint32(4, timeStep, false);
  const sig = await crypto.subtle.sign("HMAC", key, counterBuf);
  const sigBytes = new Uint8Array(sig);
  const offset = sigBytes[sigBytes.length - 1] & 0x0f;
  const code = (
    ((sigBytes[offset] & 0x7f) << 24) |
    ((sigBytes[offset + 1] & 0xff) << 16) |
    ((sigBytes[offset + 2] & 0xff) << 8) |
    (sigBytes[offset + 3] & 0xff)
  ) % 1000000;
  return String(code).padStart(6, "0");
}

describe("GymLedger — Account & Security Verification Suite (All 8 Pillars)", () => {
  const ownerClient = new TestClient();
  const secondDeviceClient = new TestClient();
  const uniqueId = Date.now();
  const ownerEmail = `security_owner_${uniqueId}@example.com`;
  let currentPassword = "InitialSecurePassword123!";
  const gymName = `Iron Fortress Gym ${uniqueId}`;

  // Provision an owner account via test harness fixture
  before(async () => {
    const signupRes = await ownerClient.request("/api/auth/signup", {
      method: "POST",
      headers: { "x-test-harness": "fixture" },
      body: JSON.stringify({
        gymName,
        ownerName: "Alexander Vance",
        email: ownerEmail,
        password: currentPassword
      })
    });
    assert.equal(signupRes.status, 201, "Owner account fixture must be created");

    // Also sign in second device client
    const loginRes = await secondDeviceClient.request("/api/auth/login", {
      method: "POST",
      headers: { "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)" },
      body: JSON.stringify({
        loginIdentifier: ownerEmail,
        password: currentPassword
      })
    });
    assert.equal(loginRes.status, 200, "Second device should sign in");
  });

  // -------------------------------------------------------------
  // PILLAR 1: CHANGE PASSWORD
  // -------------------------------------------------------------
  describe("Pillar 1: Change Password", () => {
    it("1.1 Rejects password shorter than 10 characters", async () => {
      const res = await ownerClient.request("/api/account/change-password", {
        method: "POST",
        body: JSON.stringify({
          currentPassword,
          newPassword: "Short1!",
          confirmPassword: "Short1!"
        })
      });
      assert.equal(res.status, 400);
      assert.match(res.data.error, /at least 10 characters/i);
    });

    it("1.2 Rejects new password equal to current password", async () => {
      const res = await ownerClient.request("/api/account/change-password", {
        method: "POST",
        body: JSON.stringify({
          currentPassword,
          newPassword: currentPassword,
          confirmPassword: currentPassword
        })
      });
      assert.equal(res.status, 400);
      assert.match(res.data.error, /cannot be the same/i);
    });

    it("1.3 Rejects password on common-passwords list", async () => {
      const res = await ownerClient.request("/api/account/change-password", {
        method: "POST",
        body: JSON.stringify({
          currentPassword,
          newPassword: "password1234",
          confirmPassword: "password1234"
        })
      });
      assert.equal(res.status, 400);
      assert.match(res.data.error, /common password/i);
    });

    it("1.4 Rejects incorrect current password and rate limits after 5 attempts", async () => {
      // 4 wrong attempts
      for (let i = 0; i < 4; i++) {
        const res = await ownerClient.request("/api/account/change-password", {
          method: "POST",
          body: JSON.stringify({
            currentPassword: `WrongPassAttempt${i}!`,
            newPassword: "ValidNewPassword123!",
            confirmPassword: "ValidNewPassword123!"
          })
        });
        assert.equal(res.status, 400);
        assert.match(res.data.error, /current password is incorrect/i);
      }

      // 5th wrong attempt triggers 15-minute lockout
      const fifthRes = await ownerClient.request("/api/account/change-password", {
        method: "POST",
        body: JSON.stringify({
          currentPassword: "WrongPassAttempt5!",
          newPassword: "ValidNewPassword123!",
          confirmPassword: "ValidNewPassword123!"
        })
      });
      assert.equal(fifthRes.status, 429);
      assert.match(fifthRes.data.error, /locked.*15 minutes/i);

      // Subsequent attempt while locked out is rejected with 429
      const lockedRes = await ownerClient.request("/api/account/change-password", {
        method: "POST",
        body: JSON.stringify({
          currentPassword,
          newPassword: "ValidNewPassword123!",
          confirmPassword: "ValidNewPassword123!"
        })
      });
      assert.equal(lockedRes.status, 429);
      assert.match(lockedRes.data.error, /locked/i);
    });

    it("1.5 Successful password change invalidates all other devices", async () => {
      // Create a fresh client for successful password change to bypass lockout
      const freshEmail = `pw_change_owner_${Date.now()}@example.com`;
      const freshClient = new TestClient();
      const freshDeviceClient = new TestClient();

      await freshClient.request("/api/auth/signup", {
        method: "POST",
        headers: { "x-test-harness": "fixture" },
        body: JSON.stringify({
          gymName: "Password Test Gym",
          ownerName: "Security Test Owner",
          email: freshEmail,
          password: "OriginalPassword123!"
        })
      });

      // Sign in on second device
      await freshDeviceClient.request("/api/auth/login", {
        method: "POST",
        headers: { "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)" },
        body: JSON.stringify({
          loginIdentifier: freshEmail,
          password: "OriginalPassword123!"
        })
      });

      // Verify second device is authenticated
      const preMe = await freshDeviceClient.request("/api/auth/me");
      assert.equal(preMe.status, 200, "Second device must be logged in before password change");

      // Change password on primary client
      const changeRes = await freshClient.request("/api/account/change-password", {
        method: "POST",
        body: JSON.stringify({
          currentPassword: "OriginalPassword123!",
          newPassword: "BrandNewSecurePassword123!",
          confirmPassword: "BrandNewSecurePassword123!"
        })
      });
      assert.equal(changeRes.status, 200, "Password change must succeed");
      assert.match(changeRes.data.message, /password.*(changed|updated) successfully/i);

      // Primary client must remain authenticated
      const primaryMe = await freshClient.request("/api/auth/me");
      assert.equal(primaryMe.status, 200, "Primary device must remain authenticated");

      // Second device MUST be revoked (401)
      const postMe = await freshDeviceClient.request("/api/auth/me");
      assert.equal(postMe.status, 401, "All other devices must be signed out immediately");

      // Verify login with new password succeeds
      const reloginClient = new TestClient();
      const reloginRes = await reloginClient.request("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({
          loginIdentifier: freshEmail,
          password: "BrandNewSecurePassword123!"
        })
      });
      assert.equal(reloginRes.status, 200, "Login with new password must succeed");
    });
  });

  // -------------------------------------------------------------
  // PILLAR 2: FORGOT PASSWORD (LOGIN PAGE)
  // -------------------------------------------------------------
  describe("Pillar 2: Forgot Password", () => {
    it("2.1 Returns identical generic response for existing and non-existing email (anti-enumeration)", async () => {
      const publicClient = new TestClient();

      const existingRes = await publicClient.request("/api/auth/password-reset/request", {
        method: "POST",
        body: JSON.stringify({ email: ownerEmail })
      });
      assert.equal(existingRes.status, 200);

      const nonExistingRes = await publicClient.request("/api/auth/password-reset/request", {
        method: "POST",
        body: JSON.stringify({ email: "does_not_exist_at_all@gymledger.online" })
      });
      assert.equal(nonExistingRes.status, 200);

      assert.equal(
        existingRes.data.message,
        nonExistingRes.data.message,
        "Response message must be strictly identical to prevent email enumeration"
      );
    });

    it("2.2 Password reset token is single-use and invalidated once confirmed", async () => {
      const publicClient = new TestClient();

      // Request reset for owner email
      const reqRes = await publicClient.request("/api/auth/password-reset/request", {
        method: "POST",
        body: JSON.stringify({ email: ownerEmail })
      });
      assert.equal(reqRes.status, 200);
      assert.ok(reqRes.data.debugToken, "Local environment provides debugToken for testing");

      const token = reqRes.data.debugToken;

      // Confirm reset with token
      const confirmRes = await publicClient.request("/api/auth/password-reset/confirm", {
        method: "POST",
        body: JSON.stringify({
          token,
          email: ownerEmail,
          newPassword: "ResetConfirmedPassword123!"
        })
      });
      assert.equal(confirmRes.status, 200, "Reset confirmation must succeed");

      // Replaying the same token must fail (single-use)
      const replayRes = await publicClient.request("/api/auth/password-reset/confirm", {
        method: "POST",
        body: JSON.stringify({
          token,
          email: ownerEmail,
          newPassword: "AnotherNewPassword123!"
        })
      });
      assert.equal(replayRes.status, 400, "Replaying used reset token must be rejected");

      // Update currentPassword for remaining test suites
      currentPassword = "ResetConfirmedPassword123!";

      // Re-authenticate ownerClient
      await ownerClient.request("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({
          loginIdentifier: ownerEmail,
          password: currentPassword
        })
      });
    });
  });

  // -------------------------------------------------------------
  // PILLAR 3: TWO-STEP VERIFICATION (2FA)
  // -------------------------------------------------------------
  describe("Pillar 3: Two-Step Verification (2FA)", () => {
    let totpSecret = null;
    let backupCodes = null;

    it("3.1 GET /api/account/2fa/status reports 2FA disabled initially", async () => {
      const res = await ownerClient.request("/api/account/2fa/status");
      assert.equal(res.status, 200);
      assert.equal(res.data.mfaEnabled, false);
    });

    it("3.2 POST /api/account/2fa/setup returns secret, otpauth URL, and 8 backup codes", async () => {
      const res = await ownerClient.request("/api/account/2fa/setup", { method: "POST" });
      assert.equal(res.status, 200);
      assert.ok(res.data.secret, "Must return base32 secret");
      assert.ok(res.data.otpauthUrl, "Must return otpauth URL for QR code generation");
      assert.ok(Array.isArray(res.data.backupCodes), "Must return backup codes array");
      assert.equal(res.data.backupCodes.length, 8, "Must return exactly 8 one-time backup codes");

      totpSecret = res.data.secret;
      backupCodes = res.data.backupCodes;
    });

    it("3.3 POST /api/account/2fa/confirm requires valid 6-digit TOTP code", async () => {
      // Invalid code fails
      const badRes = await ownerClient.request("/api/account/2fa/confirm", {
        method: "POST",
        body: JSON.stringify({ token: "000000" })
      });
      assert.equal(badRes.status, 400);

      // Compute valid TOTP code from secret
      const validCode = await computeTotp(totpSecret);
      const goodRes = await ownerClient.request("/api/account/2fa/confirm", {
        method: "POST",
        body: JSON.stringify({ token: validCode })
      });
      assert.equal(goodRes.status, 200, "Valid TOTP code activates 2FA");

      // Verify status is now enabled
      const statusRes = await ownerClient.request("/api/account/2fa/status");
      assert.equal(statusRes.status, 200);
      assert.equal(statusRes.data.mfaEnabled, true);
    });

    it("3.4 POST /api/account/2fa/disable requires current password", async () => {
      // Wrong password fails
      const badPwRes = await ownerClient.request("/api/account/2fa/disable", {
        method: "POST",
        body: JSON.stringify({ currentPassword: "WrongPassword123!" })
      });
      assert.equal(badPwRes.status, 400);
      assert.match(badPwRes.data.error, /current password is incorrect/i);

      // Correct password disables 2FA
      const goodRes = await ownerClient.request("/api/account/2fa/disable", {
        method: "POST",
        body: JSON.stringify({ currentPassword })
      });
      assert.equal(goodRes.status, 200, "Disabling 2FA with valid password succeeds");

      // Verify status is disabled
      const statusRes = await ownerClient.request("/api/account/2fa/status");
      assert.equal(statusRes.status, 200);
      assert.equal(statusRes.data.mfaEnabled, false);
    });
  });

  // -------------------------------------------------------------
  // PILLAR 4: ACTIVE SESSIONS & DEVICES
  // -------------------------------------------------------------
  describe("Pillar 4: Active Sessions & Devices", () => {
    it("4.1 GET /api/account/sessions lists active devices with browser, city, and isCurrent label", async () => {
      const res = await ownerClient.request("/api/account/sessions");
      assert.equal(res.status, 200);
      assert.ok(Array.isArray(res.data.sessions), "Must return sessions array");
      assert.ok(res.data.sessions.length >= 1, "Must contain at least current session");

      const current = res.data.sessions.find(s => s.isCurrent === true);
      assert.ok(current, "Must identify current session with isCurrent: true");
      assert.ok(current.id, "Session must have an ID");
      assert.ok(current.browser, "Session must report browser name");
      assert.ok(current.device, "Session must report device type");
      assert.ok(current.city, "Session must report location or city");
      assert.ok(current.lastActive, "Session must report lastActive timestamp");
    });

    it("4.2 POST /api/account/sessions/revoke-others terminates all devices except current", async () => {
      // Log in on a second device
      const extraClient = new TestClient();
      await extraClient.request("/api/auth/login", {
        method: "POST",
        headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Edge/122" },
        body: JSON.stringify({
          loginIdentifier: ownerEmail,
          password: currentPassword
        })
      });

      // Verify sessions count is now >= 2
      const preList = await ownerClient.request("/api/account/sessions");
      assert.ok(preList.data.sessions.length >= 2, "Must reflect multiple active sessions");

      // Revoke other devices
      const revokeRes = await ownerClient.request("/api/account/sessions/revoke-others", {
        method: "POST"
      });
      assert.equal(revokeRes.status, 200);

      // Verify extra client is now revoked
      const extraMe = await extraClient.request("/api/auth/me");
      assert.equal(extraMe.status, 401, "Revoked session must receive 401 Unauthorized");

      // Verify owner client remains logged in
      const ownerMe = await ownerClient.request("/api/auth/me");
      assert.equal(ownerMe.status, 200, "Current session must remain authenticated");
    });
  });

  // -------------------------------------------------------------
  // PILLAR 5: LOGIN ACTIVITY
  // -------------------------------------------------------------
  describe("Pillar 5: Login Activity", () => {
    it("5.1 GET /api/account/login-activity returns last sign-ins with status and device info", async () => {
      // Generate a failed login record
      const failClient = new TestClient();
      await failClient.request("/api/auth/login", {
        method: "POST",
        headers: { "User-Agent": "Mozilla/5.0 (Android 14; Mobile)" },
        body: JSON.stringify({
          loginIdentifier: ownerEmail,
          password: "DeliberateWrongPassword123!"
        })
      });

      const res = await ownerClient.request("/api/account/login-activity");
      assert.equal(res.status, 200);
      assert.ok(Array.isArray(res.data.activity), "Must return activity array");
      assert.ok(res.data.activity.length >= 1, "Must record login attempts");

      // Check fields of the latest record
      const latest = res.data.activity[0];
      assert.ok(latest.created_at, "Must have created_at timestamp");
      assert.ok(latest.status, "Must have status ('success' or 'failure')");
      assert.ok(latest.user_agent, "Must have user_agent string");
    });
  });

  // -------------------------------------------------------------
  // PILLAR 6: CHANGE EMAIL AND PHONE
  // -------------------------------------------------------------
  describe("Pillar 6: Change Email and Phone", () => {
    const newOwnerEmail = `verified_new_email_${uniqueId}@example.com`;

    it("6.1 Requesting contact change requires current password verification", async () => {
      const badPwRes = await ownerClient.request("/api/account/change-contact/request", {
        method: "POST",
        body: JSON.stringify({
          type: "email",
          newValue: newOwnerEmail,
          currentPassword: "IncorrectCurrentPassword123!"
        })
      });
      assert.equal(badPwRes.status, 400);
      assert.match(badPwRes.data.error, /current password is incorrect/i);
    });

    it("6.2 Valid request issues 6-digit confirmation code and updates contact", async () => {
      const reqRes = await ownerClient.request("/api/account/change-contact/request", {
        method: "POST",
        body: JSON.stringify({
          type: "email",
          newValue: newOwnerEmail,
          currentPassword
        })
      });
      assert.equal(reqRes.status, 200);
      assert.ok(reqRes.data.debugCode, "Local environment returns debugCode for automated testing");

      const code = reqRes.data.debugCode;

      // Confirm code
      const confRes = await ownerClient.request("/api/account/change-contact/confirm", {
        method: "POST",
        body: JSON.stringify({ code })
      });
      assert.equal(confRes.status, 200);
      assert.match(confRes.data.message, /updated successfully/i);

      // Verify email was updated in session
      const meRes = await ownerClient.request("/api/auth/me");
      assert.equal(meRes.data.user.email, newOwnerEmail, "User email must reflect updated value");
    });
  });

  // -------------------------------------------------------------
  // PILLAR 7: STAFF ACCESS & RECEPTIONIST PERMISSIONS
  // -------------------------------------------------------------
  describe("Pillar 7: Staff Access & Receptionist Isolation", () => {
    const receptionistClient = new TestClient();
    const receptionistEmail = `receptionist_${uniqueId}@example.com`;
    let receptionistId = null;

    it("7.1 Owner can create a receptionist account", async () => {
      const res = await ownerClient.request("/api/account/staff", {
        method: "POST",
        body: JSON.stringify({
          fullName: "Front Desk Officer",
          email: receptionistEmail,
          phone: "9876543210",
          password: "ReceptionistSecure123!"
        })
      });
      assert.equal(res.status, 201, "Receptionist creation must return 201");
      assert.ok(res.data.staffId);
      receptionistId = res.data.staffId;

      // Verify in staff list
      const listRes = await ownerClient.request("/api/account/staff");
      assert.equal(listRes.status, 200);
      const found = listRes.data.staff.find(s => s.id === receptionistId);
      assert.ok(found, "Created receptionist must appear in staff directory");
      assert.equal(found.role, "receptionist");
    });

    it("7.2 Receptionist can sign in and is strictly forbidden from security page, exports, and data deletion", async () => {
      const loginRes = await receptionistClient.request("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({
          loginIdentifier: receptionistEmail,
          password: "ReceptionistSecure123!"
        })
      });
      assert.equal(loginRes.status, 200, "Receptionist must be able to log in");
      assert.equal(loginRes.data.user.role, "receptionist");

      // 1. Blocked from /api/account/summary
      const secSummaryRes = await receptionistClient.request("/api/account/summary");
      assert.equal(secSummaryRes.status, 403, "Receptionist must receive 403 on /api/account/summary");

      // 2. Blocked from /api/account/sessions
      const secSessRes = await receptionistClient.request("/api/account/sessions");
      assert.equal(secSessRes.status, 403, "Receptionist must receive 403 on /api/account/sessions");

      // 3. Blocked from /api/account/staff
      const secStaffRes = await receptionistClient.request("/api/account/staff");
      assert.equal(secStaffRes.status, 403, "Receptionist must receive 403 on /api/account/staff");

      // 4. Blocked from data exports
      const exportRes = await receptionistClient.request("/api/owner/export");
      assert.equal(exportRes.status, 403, "Receptionist must receive 403 on data exports");

      // 5. Blocked from DELETE operations on members
      const deleteMemberRes = await receptionistClient.request("/api/members/mock-member-id", {
        method: "DELETE"
      });
      assert.equal(deleteMemberRes.status, 403, "Receptionist cannot delete member records");
    });

    it("7.3 Owner can toggle disable receptionist account and lock them out", async () => {
      const toggleRes = await ownerClient.request(`/api/account/staff/${receptionistId}/toggle-disable`, {
        method: "POST"
      });
      assert.equal(toggleRes.status, 200);
      assert.equal(toggleRes.data.isDisabled, true);

      // Existing receptionist session must be terminated
      const meRes = await receptionistClient.request("/api/auth/me");
      assert.equal(meRes.status, 401, "Disabled staff session must be terminated");

      // Login attempts while disabled must return 403
      const badLogin = await receptionistClient.request("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({
          loginIdentifier: receptionistEmail,
          password: "ReceptionistSecure123!"
        })
      });
      assert.equal(badLogin.status, 403, "Disabled account login must return 403");
      assert.match(badLogin.data.error, /disabled by the gym owner/i);
    });

    it("7.4 Owner can force password reset on receptionist account", async () => {
      // Re-enable first
      await ownerClient.request(`/api/account/staff/${receptionistId}/toggle-disable`, { method: "POST" });

      const forceRes = await ownerClient.request(`/api/account/staff/${receptionistId}/force-reset-password`, {
        method: "POST",
        body: JSON.stringify({ newPassword: "NewForcedPass123!" })
      });
      assert.equal(forceRes.status, 200);
      assert.ok(forceRes.data.temporaryPassword);

      // Login with new password succeeds
      const newLoginRes = await receptionistClient.request("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({
          loginIdentifier: receptionistEmail,
          password: "NewForcedPass123!"
        })
      });
      assert.equal(newLoginRes.status, 200, "Login with reset password must succeed");
    });
  });

  // -------------------------------------------------------------
  // PILLAR 8: DATA AND DANGER ZONE
  // -------------------------------------------------------------
  describe("Pillar 8: Danger Zone (Workspace Deletion & 7-Day Grace Period)", () => {
    it("8.1 Requesting workspace deletion requires password and exact typed gym name confirmation", async () => {
      // Incorrect gym name
      const badNameRes = await ownerClient.request("/api/account/delete/request", {
        method: "POST",
        body: JSON.stringify({
          currentPassword,
          gymNameConfirm: "Wrong Gym Name"
        })
      });
      assert.equal(badNameRes.status, 400);
      assert.match(badNameRes.data.error, /confirmation does not match/i);

      // Incorrect password
      const badPwRes = await ownerClient.request("/api/account/delete/request", {
        method: "POST",
        body: JSON.stringify({
          currentPassword: "IncorrectPassword123!",
          gymNameConfirm: gymName
        })
      });
      assert.equal(badPwRes.status, 400);
      assert.match(badPwRes.data.error, /current password is incorrect/i);
    });

    it("8.2 Valid deletion request schedules deletion for 7 days in future and issues cancel token", async () => {
      const res = await ownerClient.request("/api/account/delete/request", {
        method: "POST",
        body: JSON.stringify({
          currentPassword,
          gymNameConfirm: gymName
        })
      });
      assert.equal(res.status, 200);
      assert.ok(res.data.scheduledAt, "Must report scheduled deletion timestamp");

      // Verify scheduled date is roughly 7 days in future
      const scheduledTime = new Date(res.data.scheduledAt).getTime();
      const expectedMinTime = Date.now() + (6 * 86400 * 1000);
      assert.ok(scheduledTime > expectedMinTime, "Grace period must be 7 days");

      // Check that summary reports deletionScheduledAt
      const summaryRes = await ownerClient.request("/api/account/summary");
      assert.equal(summaryRes.status, 200);
      assert.ok(summaryRes.data.deletionScheduledAt, "Summary must expose deletionScheduledAt");
    });

    it("8.3 Cancellation endpoint revokes the scheduled deletion request", async () => {
      const cancelRes = await ownerClient.request("/api/account/delete/cancel", {
        method: "POST"
      });
      assert.equal(cancelRes.status, 200);
      assert.match(cancelRes.data.message, /cancelled/i);

      // Verify deletionScheduledAt is now cleared
      const summaryRes = await ownerClient.request("/api/account/summary");
      assert.equal(summaryRes.status, 200);
      assert.equal(summaryRes.data.deletionScheduledAt, null, "deletionScheduledAt must be cleared");
    });
  });
});
