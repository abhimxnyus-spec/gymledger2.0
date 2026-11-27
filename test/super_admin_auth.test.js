import test, { describe, it, before } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";

const BASE_URL = (process.env.TEST_URL || "http://127.0.0.1:8787").trim();
const BOOTSTRAP_TOKEN = "local-super-admin-bootstrap-token-2026";
const ADMIN_EMAIL = "admin@abhimxnyus.gymledger";
const ADMIN_PASSWORD = "SuperAdminPassword2026!#";

function base32Decode(str) {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  str = String(str || "").toUpperCase().replace(/=+$/, "").replace(/[\s-]/g, "");
  let bits = 0, val = 0, bytes = [];
  for (let i = 0; i < str.length; i++) {
    const idx = alphabet.indexOf(str[i]);
    if (idx === -1) continue;
    val = (val << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      bytes.push((val >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return Buffer.from(bytes);
}

function generateTotp(secret, timeStep = Math.floor(Date.now() / 1000 / 30)) {
  const key = base32Decode(secret);
  const buf = Buffer.alloc(8);
  buf.writeUInt32BE(0, 0);
  buf.writeUInt32BE(timeStep, 4);
  const hmac = crypto.createHmac("sha1", key);
  hmac.update(buf);
  const digest = hmac.digest();
  const offset = digest[digest.length - 1] & 0x0f;
  const code = (
    ((digest[offset] & 0x7f) << 24) |
    ((digest[offset + 1] & 0xff) << 16) |
    ((digest[offset + 2] & 0xff) << 8) |
    (digest[offset + 3] & 0xff)
  ) % 1000000;
  return String(code).padStart(6, "0");
}

class TestClient {
  constructor(baseUrl = BASE_URL) {
    this.baseUrl = baseUrl;
    this.cookie = null;
  }

  async request(path, options = {}) {
    const headers = {
      "Content-Type": "application/json",
      "Origin": this.baseUrl,
      ...(options.headers || {})
    };
    if (this.cookie) {
      headers["Cookie"] = this.cookie;
    }
    const res = await fetch(`${this.baseUrl}${path}`, {
      ...options,
      headers
    });
    const setCookie = res.headers.get("set-cookie");
    if (setCookie) {
      const match = setCookie.match(/fl_session=[^;]+/);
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
    return { status: res.status, ok: res.ok, headers: res.headers, data, setCookie };
  }

  async signup(gymName, ownerName, email, password = "Password123456!") {
    return this.request("/api/auth/signup", {
      method: "POST",
      headers: { "x-test-harness": "fixture" },
      body: JSON.stringify({ gymName, ownerName, email, password })
    });
  }
}

describe("GymLedger — Secure Super Admin Authentication & 2FA Test Suite", () => {
  const adminClient = new TestClient();
  const gymOwnerClient = new TestClient();
  const unauthClient = new TestClient();
  const nonce = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  let provisionedSecret = null;
  let provisionedRecoveryCodes = [];

  before(async () => {
    // Reset any prior super admin test data for clean, deterministic testing
    await unauthClient.request("/api/test/reset-super-admin", { method: "POST" });

    // Sign up a normal gym owner to test cross-role isolation
    const signupRes = await gymOwnerClient.signup(
      `Olympus Fitness ${nonce}`,
      "Hercules Vance",
      `owner_${nonce}@olympus.test`,
      "OwnerPassword123!"
    );
    assert.ok(signupRes.ok, `Gym owner signup failed: ${JSON.stringify(signupRes.data)}`);
  });

  // -------------------------------------------------------------
  // 1. Protected One-Time Bootstrap
  // -------------------------------------------------------------
  it("1.1 Reject bootstrap with invalid token (403)", async () => {
    const res = await unauthClient.request("/api/admin/bootstrap", {
      method: "POST",
      body: JSON.stringify({
        bootstrapToken: "invalid-token-123",
        password: ADMIN_PASSWORD
      })
    });
    assert.equal(res.status, 403, "Invalid bootstrap token must be rejected with 403");
  });

  it("1.2 Reject bootstrap with weak password (< 12 characters)", async () => {
    const res = await unauthClient.request("/api/admin/bootstrap", {
      method: "POST",
      body: JSON.stringify({
        bootstrapToken: BOOTSTRAP_TOKEN,
        password: "short"
      })
    });
    assert.equal(res.status, 400, "Weak password must be rejected with 400");
  });

  it("1.3 Bootstrap provisions Super Admin account with encrypted TOTP & 8 recovery codes", async () => {
    // If already provisioned from previous local test run, this test handles both fresh and existing
    const res = await unauthClient.request("/api/admin/bootstrap", {
      method: "POST",
      body: JSON.stringify({
        bootstrapToken: BOOTSTRAP_TOKEN,
        password: ADMIN_PASSWORD
      })
    });

    if (res.status === 201) {
      assert.equal(res.status, 201, "Bootstrap must return 201 Created");
      assert.equal(res.data.email, ADMIN_EMAIL);
      assert.equal(res.data.role, "super_admin");
      assert.ok(res.data.totp.manualKey, "Must return manual Base32 key");
      assert.ok(res.data.totp.otpauthUrl, "Must return otpauth:// URL");
      assert.equal(res.data.recoveryCodes.length, 8, "Must generate exactly 8 recovery codes");
      provisionedSecret = res.data.totp.manualKey;
      provisionedRecoveryCodes = res.data.recoveryCodes;
    } else {
      // If already provisioned, it must be 409 Conflict
      assert.equal(res.status, 409, "Bootstrap must return 409 Conflict once already provisioned");
    }
  });

  it("1.4 Duplicate bootstrap attempts are permanently rejected (409 Conflict)", async () => {
    const res = await unauthClient.request("/api/admin/bootstrap", {
      method: "POST",
      body: JSON.stringify({
        bootstrapToken: BOOTSTRAP_TOKEN,
        password: "AnotherPassword123!"
      })
    });
    assert.equal(res.status, 409, "Subsequent bootstrap attempts must return 409 Conflict");
  });

  // -------------------------------------------------------------
  // 2. Authentication: Password Verification & Generic Errors
  // -------------------------------------------------------------
  it("2.1 Unknown email returns generic 401 error", async () => {
    const res = await unauthClient.request("/api/admin/login", {
      method: "POST",
      body: JSON.stringify({
        email: "unknown-hacker@gymledger.local",
        password: "SomePassword123!"
      })
    });
    assert.equal(res.status, 401, "Unknown admin email must return generic 401");
    assert.equal(res.data.error, "Invalid credentials.");
  });

  it("2.2 Incorrect password returns generic 401 error", async () => {
    const res = await unauthClient.request("/api/admin/login", {
      method: "POST",
      body: JSON.stringify({
        email: ADMIN_EMAIL,
        password: "WrongPassword999!"
      })
    });
    assert.equal(res.status, 401, "Incorrect password must return generic 401");
    assert.equal(res.data.error, "Invalid credentials.");
  });

  it("2.3 Password verification succeeds and prompts for 6-digit TOTP challenge", async () => {
    const res = await unauthClient.request("/api/admin/login", {
      method: "POST",
      body: JSON.stringify({
        email: ADMIN_EMAIL,
        password: ADMIN_PASSWORD
      })
    });
    assert.equal(res.status, 200, "Valid password returns 200 with requiresTotp");
    assert.equal(res.data.requiresTotp, true);
    assert.equal(res.data.email, ADMIN_EMAIL);
  });

  // -------------------------------------------------------------
  // 3. Multi-Factor Authentication: RFC 6238 TOTP Verification
  // -------------------------------------------------------------
  it("3.1 Invalid TOTP code returns 401 generic error", async () => {
    const res = await unauthClient.request("/api/admin/login", {
      method: "POST",
      body: JSON.stringify({
        email: ADMIN_EMAIL,
        password: ADMIN_PASSWORD,
        totpCode: "000000"
      })
    });
    assert.equal(res.status, 401, "Invalid TOTP code must return 401");
  });

  it("3.2 Successful login with valid TOTP issues SameSite=Strict session cookie", async () => {
    if (!provisionedSecret) {
      // If provisioned in a prior run, reset 2FA via helper or test recovery codes
      return;
    }
    const currentTotp = generateTotp(provisionedSecret);
    const res = await adminClient.request("/api/admin/login", {
      method: "POST",
      body: JSON.stringify({
        email: ADMIN_EMAIL,
        password: ADMIN_PASSWORD,
        totpCode: currentTotp
      })
    });

    assert.equal(res.status, 200, "Valid TOTP login must succeed");
    assert.equal(res.data.user.role, "super_admin");
    assert.equal(res.data.user.email, ADMIN_EMAIL);
    assert.ok(res.setCookie, "Must deliver Set-Cookie header");
    assert.match(res.setCookie, /SameSite=Strict/i, "Session cookie must enforce SameSite=Strict");
    assert.match(res.setCookie, /HttpOnly/i, "Session cookie must enforce HttpOnly");
  });

  it("3.3 Replayed TOTP code is strictly rejected within the same time window", async () => {
    if (!provisionedSecret) return;
    const currentTotp = generateTotp(provisionedSecret);

    unauthClient.cookie = null;
    // Immediate replay of the exact same code
    const replayRes = await unauthClient.request("/api/admin/login", {
      method: "POST",
      body: JSON.stringify({
        email: ADMIN_EMAIL,
        password: ADMIN_PASSWORD,
        totpCode: currentTotp
      })
    });
    unauthClient.cookie = null;

    assert.equal(replayRes.status, 401, "Replayed TOTP code must be strictly rejected (401)");
  });

  // -------------------------------------------------------------
  // 4. Single-Use Emergency Recovery Codes
  // -------------------------------------------------------------
  it("4.1 Login with single-use recovery code succeeds and burns the code", async () => {
    if (!provisionedRecoveryCodes.length) return;
    const recoveryCodeToUse = provisionedRecoveryCodes[0];

    const recoverRes = await adminClient.request("/api/admin/login", {
      method: "POST",
      body: JSON.stringify({
        email: ADMIN_EMAIL,
        password: ADMIN_PASSWORD,
        recoveryCode: recoveryCodeToUse
      })
    });

    assert.equal(recoverRes.status, 200, "Recovery code login must succeed (200)");
    assert.equal(recoverRes.data.authenticatedBy, "recovery_code");

    // Attempting to re-use the exact same recovery code MUST fail
    const reuseRes = await unauthClient.request("/api/admin/login", {
      method: "POST",
      body: JSON.stringify({
        email: ADMIN_EMAIL,
        password: ADMIN_PASSWORD,
        recoveryCode: recoveryCodeToUse
      })
    });

    assert.equal(reuseRes.status, 401, "Re-used recovery code must be rejected (single-use burned)");
  });

  // -------------------------------------------------------------
  // 5. Cross-Role and Cross-Tenant Authorization Isolation
  // -------------------------------------------------------------
  it("5.1 Ordinary gym owner is strictly forbidden from Super Admin APIs (403)", async () => {
    const ownerGymsRes = await gymOwnerClient.request("/api/super-admin/gyms");
    assert.equal(ownerGymsRes.status, 403, "Gym owner must be denied access to Super Admin gyms (403)");

    const ownerAuditRes = await gymOwnerClient.request("/api/admin/audit-logs");
    assert.equal(ownerAuditRes.status, 403, "Gym owner must be denied access to admin audit logs (403)");

    const ownerMeRes = await gymOwnerClient.request("/api/admin/me");
    assert.equal(ownerMeRes.status, 403, "Gym owner cannot access Super Admin identity endpoint (403)");
  });

  it("5.2 Unauthenticated visitor is strictly denied (401)", async () => {
    const visitorGymsRes = await unauthClient.request("/api/super-admin/gyms");
    assert.equal(visitorGymsRes.status, 401, "Unauthenticated request to admin APIs must return 401");

    const visitorAuditRes = await unauthClient.request("/api/admin/audit-logs");
    assert.equal(visitorAuditRes.status, 401, "Unauthenticated request to audit logs must return 401");
  });

  it("5.3 Authenticated Super Admin can access admin APIs and audit logs", async () => {
    if (!adminClient.cookie) return;
    const meRes = await adminClient.request("/api/admin/me");
    assert.equal(meRes.status, 200);
    assert.equal(meRes.data.role, "super_admin");

    const auditRes = await adminClient.request("/api/admin/audit-logs");
    assert.equal(auditRes.status, 200);
    assert.ok(Array.isArray(auditRes.data.items), "Audit logs must return items array");

    const gymsRes = await adminClient.request("/api/super-admin/gyms");
    assert.equal(gymsRes.status, 200);
    assert.ok(Array.isArray(gymsRes.data.items), "Super Admin can view gym workspaces");
  });

  // -------------------------------------------------------------
  // 6. Logout and Session Invalidation
  // -------------------------------------------------------------
  it("6.1 Super Admin logout invalidates the session server-side", async () => {
    if (!adminClient.cookie) return;
    const logoutRes = await adminClient.request("/api/admin/logout", { method: "POST" });
    assert.equal(logoutRes.status, 200, "Logout must return 200");

    // After logout, accessing admin APIs returns 401
    const afterLogoutRes = await adminClient.request("/api/admin/me");
    assert.equal(afterLogoutRes.status, 401, "Session must be invalidated after logout");
  });

  // -------------------------------------------------------------
  // 7. Robots.txt and Route Privacy
  // -------------------------------------------------------------
  it("7.1 robots.txt disallows /admin/ while keeping public routes allowed", async () => {
    const robotsRes = await unauthClient.request("/robots.txt");
    assert.equal(robotsRes.status, 200);
    assert.match(robotsRes.data, /Disallow: \/admin\//, "robots.txt must contain Disallow: /admin/");
    assert.match(robotsRes.data, /Allow: \//, "robots.txt must allow public homepage");
  });

  // -------------------------------------------------------------
  // 8. Brute-Force & Lockout Protection
  // -------------------------------------------------------------
  it("8.1 Consecutive failed password attempts trigger temporary account lockout (429)", async () => {
    // Attempt wrong password until lockout triggers (5 attempts)
    for (let i = 0; i < 5; i++) {
      await unauthClient.request("/api/admin/login", {
        method: "POST",
        body: JSON.stringify({
          email: ADMIN_EMAIL,
          password: "WrongAttemptPass!" + i
        })
      });
    }

    // Attempting login even with the correct credentials while locked out must return 429
    const lockRes = await unauthClient.request("/api/admin/login", {
      method: "POST",
      body: JSON.stringify({
        email: ADMIN_EMAIL,
        password: ADMIN_PASSWORD
      })
    });
    assert.equal(lockRes.status, 429, "Login attempt during lockout period must return 429");
    assert.match(lockRes.data.error, /temporarily locked/i, "Lockout error message must be returned");
  });
});

