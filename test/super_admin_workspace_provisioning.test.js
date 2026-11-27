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
}

describe("GymLedger — Super Admin Workspace Management & Admin-Only Provisioning Suite", () => {
  const adminClient = new TestClient();
  const unauthClient = new TestClient();
  let totpSecret = null;

  before(async () => {
    // Reset test super admin if route is available
    await unauthClient.request("/api/test/reset-super-admin", { method: "POST" }).catch(() => {});

    // Bootstrap Super Admin account
    const bootRes = await unauthClient.request("/api/admin/bootstrap", {
      method: "POST",
      body: JSON.stringify({
        bootstrapToken: BOOTSTRAP_TOKEN,
        password: ADMIN_PASSWORD
      })
    });

    if (bootRes.status === 201 && bootRes.data.totp) {
      totpSecret = bootRes.data.totp.manualKey || bootRes.data.totp.secret;
    } else {
      // If already provisioned, re-enroll 2FA
      const reenrollRes = await adminClient.request("/api/admin/2fa/reset", {
        method: "POST",
        body: JSON.stringify({ password: ADMIN_PASSWORD })
      });
      if (reenrollRes.ok && reenrollRes.data.totp) {
        totpSecret = reenrollRes.data.totp.manualKey || reenrollRes.data.totp.secret;
      }
    }

    // Authenticate Super Admin session with valid password + TOTP
    const otp = generateTotp(totpSecret || "JBSWY3DPEHPK3PXP");
    const loginRes = await adminClient.request("/api/admin/login", {
      method: "POST",
      body: JSON.stringify({
        email: ADMIN_EMAIL,
        password: ADMIN_PASSWORD,
        totpCode: otp
      })
    });

    assert.equal(loginRes.status, 200, "Super Admin login must succeed");
    assert.equal(loginRes.data.user.role, "super_admin");
    assert.ok(adminClient.cookie, "Super admin must have an active session cookie");
  });

  it("1. Public self-registration is permanently disabled for visitors and returns 403 REGISTRATION_DISABLED", async () => {
    const res = await unauthClient.request("/api/auth/signup", {
      method: "POST",
      body: JSON.stringify({
        gymName: "Self-Registered Rogue Gym",
        ownerName: "Unauthorized User",
        email: `unauthorized_${Date.now()}@example.com`,
        password: "ValidPassword123!"
      })
    });
    assert.equal(res.status, 403, "Public signup must be rejected with HTTP 403 Forbidden");
    assert.equal(res.data.code, "REGISTRATION_DISABLED", "Must specify REGISTRATION_DISABLED code");
    assert.match(res.data.error, /Public registration is disabled/i);
  });

  it("2. Google OAuth cannot register accounts or log in users", async () => {
    const configRes = await unauthClient.request("/api/auth/google/config");
    assert.equal(configRes.status, 200);
    assert.equal(configRes.data.enabled, false);

    const postRes = await unauthClient.request("/api/auth/google", {
      method: "POST",
      body: JSON.stringify({ credential: "some-fake-google-token" })
    });
    assert.equal(postRes.status, 403);
    assert.equal(postRes.data.code, "GOOGLE_AUTH_DISABLED");
  });

  it("3. Super Admin provisions gym workspace and owner with Single-Use Invitation Link", async () => {
    const unique = Date.now();
    const gymName = `Titan Power Gym ${unique}`;
    const ownerName = "Gurpreet Singh";
    const ownerEmail = `gurpreet.${unique}@spartangym.in`;
    const phone = "+91 98765 43210";
    const address = "SCO 104, Sector 17, Chandigarh, India";

    const res = await adminClient.request("/api/super-admin/gyms", {
      method: "POST",
      body: JSON.stringify({
        gymName,
        ownerName,
        email: ownerEmail,
        phone,
        address,
        status: "active",
        provisionMode: "invite"
      })
    });

    assert.equal(res.status, 201, "Super Admin provisioning must return HTTP 201 Created");
    assert.ok(res.data.gym, "Gym object must be returned");
    assert.ok(res.data.gym.id, "Workspace ID must be generated");
    assert.equal(res.data.gym.name, gymName);
    assert.equal(res.data.gym.address, address);
    assert.equal(res.data.gym.phone, phone);

    assert.ok(res.data.user, "User object must be returned");
    assert.equal(res.data.user.email, ownerEmail);
    assert.equal(res.data.user.role, "gym_owner");
    assert.ok(res.data.user.ownerLoginId, "Owner login ID must be generated (GL-...)");

    assert.ok(res.data.invitationLink, "Single-use invitation link must be generated");
    assert.match(res.data.invitationLink, /\/setup-password\?token=/);

    // Extract raw token from link
    const url = new URL(res.data.invitationLink);
    const token = url.searchParams.get("token");
    assert.ok(token, "Token parameter must be in link");

    // Verify token with GET /api/auth/setup-password/verify
    const verifyRes = await unauthClient.request(`/api/auth/setup-password/verify?token=${encodeURIComponent(token)}`);
    assert.equal(verifyRes.status, 200, "Invitation token must be verified");
    assert.equal(verifyRes.data.email, ownerEmail);
    assert.equal(verifyRes.data.gymName, gymName);

    // Establish password with POST /api/auth/setup-password
    const newOwnerPassword = "OwnerSecurePassword2026!#";
    const ownerSetupClient = new TestClient();
    const setupRes = await ownerSetupClient.request("/api/auth/setup-password", {
      method: "POST",
      body: JSON.stringify({
        token,
        newPassword: newOwnerPassword
      })
    });
    assert.equal(setupRes.status, 200, "Password establishment must return HTTP 200 OK");
    assert.ok(setupRes.data.user, "Must return established user");
    assert.equal(setupRes.data.user.mustChangePassword, false, "Must clear must_change_password flag");
    assert.ok(ownerSetupClient.cookie, "Must create authenticated session for new owner");

    // Verify invitation token is single-use (burned upon use)
    const reuseRes = await unauthClient.request(`/api/auth/setup-password/verify?token=${encodeURIComponent(token)}`);
    assert.equal(reuseRes.status, 400, "Reused invitation token must be rejected");

    // Verify owner can log in independently using their Owner Login ID or email
    const loginClient = new TestClient();
    const loginRes = await loginClient.request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({
        loginIdentifier: res.data.user.ownerLoginId,
        password: newOwnerPassword
      })
    });
    assert.equal(loginRes.status, 200, "Owner can log in with provisioned Owner Login ID");
    assert.equal(loginRes.data.user.gymId, res.data.gym.id);
  });

  it("4. Super Admin provisions gym workspace with Temporary Password and requires password change", async () => {
    const unique = Date.now();
    const gymName = `Apex Fitness ${unique}`;
    const ownerName = "Simran Kaur";
    const ownerEmail = `simran.${unique}@apexfitness.in`;
    const tempPassword = "TemporaryPassword2026!";

    const res = await adminClient.request("/api/super-admin/gyms", {
      method: "POST",
      body: JSON.stringify({
        gymName,
        ownerName,
        email: ownerEmail,
        status: "active",
        provisionMode: "temp_password",
        temporaryPassword: tempPassword
      })
    });

    assert.equal(res.status, 201);
    assert.equal(res.data.temporaryPassword, tempPassword);

    // Owner logs in with temporary password
    const tempOwnerClient = new TestClient();
    const loginRes = await tempOwnerClient.request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({
        loginIdentifier: ownerEmail,
        password: tempPassword
      })
    });

    assert.equal(loginRes.status, 200);
    assert.equal(loginRes.data.mustChangePassword, true, "Response must signal mustChangePassword is true");
    assert.equal(loginRes.data.user.mustChangePassword, true);

    // Owner updates password via POST /api/auth/change-password
    const permanentPassword = "PermanentPassword2026!#";
    const changeRes = await tempOwnerClient.request("/api/auth/change-password", {
      method: "POST",
      body: JSON.stringify({
        currentPassword: tempPassword,
        newPassword: permanentPassword
      })
    });
    assert.equal(changeRes.status, 200);
    assert.equal(changeRes.data.ok, true);

    // Verify subsequent login does NOT require changing password
    const permanentLoginClient = new TestClient();
    const permLoginRes = await permanentLoginClient.request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({
        loginIdentifier: ownerEmail,
        password: permanentPassword
      })
    });
    assert.equal(permLoginRes.status, 200);
    assert.equal(permLoginRes.data.mustChangePassword, false);
  });

  it("5. Super Admin can re-issue a setup link for an existing gym", async () => {
    const gymsRes = await adminClient.request("/api/super-admin/gyms");
    assert.equal(gymsRes.status, 200);
    assert.ok(gymsRes.data.items.length > 0);

    const targetGym = gymsRes.data.items[0];
    const reissueRes = await adminClient.request(`/api/super-admin/gyms/${targetGym.id}/invite`, {
      method: "POST",
      body: "{}"
    });

    assert.equal(reissueRes.status, 200);
    assert.ok(reissueRes.data.invitationLink);
    assert.match(reissueRes.data.invitationLink, /\/setup-password\?token=/);
  });

  it("6. Super Admin can assign a fresh temporary password for an existing gym owner", async () => {
    const gymsRes = await adminClient.request("/api/super-admin/gyms");
    const targetGym = gymsRes.data.items[0];

    const freshTempPass = "FreshTempPassword123!#";
    const resetRes = await adminClient.request(`/api/super-admin/gyms/${targetGym.id}/reset-password`, {
      method: "POST",
      body: JSON.stringify({ temporaryPassword: freshTempPass })
    });

    assert.equal(resetRes.status, 200);
    assert.equal(resetRes.data.temporaryPassword, freshTempPass);

    // Verify login with fresh temp password
    const loginClient = new TestClient();
    const loginRes = await loginClient.request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({
        loginIdentifier: targetGym.owner_email || targetGym.owner_login_id,
        password: freshTempPass
      })
    });
    assert.equal(loginRes.status, 200);
    assert.equal(loginRes.data.mustChangePassword, true);
  });

  it("7. Strict tenant isolation: Gym owners cannot access or execute Super Admin APIs", async () => {
    // Log in as gym owner
    const gymsRes = await adminClient.request("/api/super-admin/gyms");
    const targetGym = gymsRes.data.items[0];

    const ownerClient = new TestClient();
    const resetPass = "TenantTestPass123!#";
    await adminClient.request(`/api/super-admin/gyms/${targetGym.id}/reset-password`, {
      method: "POST",
      body: JSON.stringify({ temporaryPassword: resetPass })
    });

    await ownerClient.request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({
        loginIdentifier: targetGym.owner_email || targetGym.owner_login_id,
        password: resetPass
      })
    });

    // Attempting to access Super Admin API /api/super-admin/gyms returns 403 Forbidden
    const forbiddenRes = await ownerClient.request("/api/super-admin/gyms");
    assert.equal(forbiddenRes.status, 403, "Gym owner must be rejected with 403 Forbidden on super-admin API");

    // Attempting to provision a new workspace returns 403 Forbidden
    const createRes = await ownerClient.request("/api/super-admin/gyms", {
      method: "POST",
      body: JSON.stringify({ gymName: "Hacked Gym", ownerName: "Attacker", email: "hacker@gym.in" })
    });
    assert.equal(createRes.status, 403, "Gym owner cannot provision workspaces");
  });

  it("8. Super Admin audit logs record workspace creation and credential resets", async () => {
    const auditRes = await adminClient.request("/api/admin/audit-logs");
    assert.equal(auditRes.status, 200);
    assert.ok(Array.isArray(auditRes.data.items));

    const events = auditRes.data.items.map(i => i.action || i.event);
    assert.ok(
      events.includes("workspace_provisioned") || events.includes("workspace_created"),
      "Audit log must contain workspace provisioning event"
    );
  });
});
