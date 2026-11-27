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
    this.ip = `10.99.${Math.floor(Math.random() * 200) + 1}.${Math.floor(Math.random() * 200) + 1}`;
  }

  async request(path, options = {}) {
    const headers = {
      "Content-Type": "application/json",
      "Origin": this.baseUrl,
      "x-test-harness": "fixture",
      "x-test-client-ip": this.ip,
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

describe("GymLedger — Super Admin Create Gym Space & First-Login Setup Wizard Suite", () => {
  const adminClient = new TestClient();
  const unauthClient = new TestClient();
  let totpSecret = null;

  before(async () => {
    // Reset test super admin if present for clean deterministic run
    const resetRes = await unauthClient.request("/api/test/reset-super-admin", { method: "POST" });
    console.log("resetRes:", resetRes.status, resetRes.data);

    // Bootstrap Super Admin account or re-enroll 2FA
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
      const reenrollRes = await adminClient.request("/api/admin/2fa/reset", {
        method: "POST",
        body: JSON.stringify({ password: ADMIN_PASSWORD })
      });
      if (reenrollRes.ok && reenrollRes.data?.totp) {
        totpSecret = reenrollRes.data.totp.manualKey || reenrollRes.data.totp.secret;
      }
    }

    // Authenticate Super Admin session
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
  });

  it("1. Super Admin creates space with email and password only; rejects duplicate emails with clear error", async () => {
    const unique = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const ownerEmail = `spaceowner_${unique}@testgym.in`;
    const ownerPassword = `P@ssw0rd_${unique}!Strong`;

    // 1. Create gym space with email and password ONLY
    const createRes = await adminClient.request("/api/super-admin/gyms", {
      method: "POST",
      body: JSON.stringify({
        email: ownerEmail,
        password: ownerPassword
      })
    });

    assert.equal(createRes.status, 201, `Create gym space must succeed: ${JSON.stringify(createRes.data)}`);
    assert.equal(createRes.data.ok, true);
    assert.ok(createRes.data.gym?.id, "Gym ID must be generated");
    assert.equal(createRes.data.gym.onboardingComplete, false, "New space must have onboardingComplete = false");
    assert.equal(createRes.data.temporaryPassword, ownerPassword, "Password returned once to Super Admin to copy");

    // 2. Reject duplicate email with HTTP 409
    const dupRes = await adminClient.request("/api/super-admin/gyms", {
      method: "POST",
      body: JSON.stringify({
        email: ownerEmail,
        password: "AnotherPassword123!"
      })
    });
    assert.equal(dupRes.status, 409, "Duplicate email must be rejected with 409 Conflict");
    assert.match(dupRes.data.error, /already exists/i);
  });

  it("2. Super Admin gym list shows owner's email with 'Setup pending' until setup is completed", async () => {
    const unique = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const ownerEmail = `pendingowner_${unique}@testgym.in`;
    const ownerPassword = `TempPass_${unique}!123`;

    const createRes = await adminClient.request("/api/super-admin/gyms", {
      method: "POST",
      body: JSON.stringify({
        email: ownerEmail,
        password: ownerPassword
      })
    });
    assert.equal(createRes.status, 201);
    const gymId = createRes.data.gym.id;

    // Check gym list
    const listRes = await adminClient.request("/api/super-admin/gyms");
    assert.equal(listRes.status, 200);
    const createdGym = listRes.data.items.find(g => g.id === gymId);
    assert.ok(createdGym, "Newly created gym must be listed in super admin gym list");
    assert.equal(createdGym.owner_email, ownerEmail);
    assert.equal(Number(createdGym.onboarding_complete), 0, "onboarding_complete must be 0 (Setup pending)");
    assert.ok(!createdGym.name || createdGym.name === "", "Gym name must be empty initially");
  });

  it("3. Requirement 7 End-to-End: Create space with email & password only -> Owner logs in -> Completes wizard -> Logs in again directly to dashboard", async () => {
    const unique = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const ownerEmail = `e2e_${unique}@testgym.in`;
    const ownerPassword = `StrongPass_${unique}#987`;

    // Step 1: Super admin creates space with email & password only
    const createRes = await adminClient.request("/api/super-admin/gyms", {
      method: "POST",
      body: JSON.stringify({
        email: ownerEmail,
        password: ownerPassword
      })
    });
    assert.equal(createRes.status, 201);
    const gymId = createRes.data.gym.id;

    // Step 2: Owner logs in for the first time
    const ownerClient = new TestClient();
    const loginRes = await ownerClient.request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({
        login: ownerEmail,
        password: ownerPassword
      })
    });

    assert.equal(loginRes.status, 200, `Owner login must succeed: ${JSON.stringify(loginRes.data)}`);
    assert.equal(loginRes.data.user.onboardingComplete, false, "Owner's first login must have onboardingComplete = false (triggers setup wizard)");

    // Step 3: Check /api/auth/me session
    const meRes1 = await ownerClient.request("/api/auth/me");
    assert.equal(meRes1.status, 200);
    assert.equal(meRes1.data.user.onboardingComplete, false);

    // Step 4: Owner completes 4-step setup wizard
    const setupData = {
      gymName: "Iron Temple Fitness",
      country: "India",
      dialCode: "+91",
      phone: "9876501234",
      city: "Bengaluru",
      state: "Karnataka",
      pin: "560001"
    };

    const wizardRes = await ownerClient.request("/api/owner/onboarding", {
      method: "PUT",
      body: JSON.stringify(setupData)
    });

    assert.equal(wizardRes.status, 200, `Wizard submission must succeed: ${JSON.stringify(wizardRes.data)}`);
    assert.equal(wizardRes.data.ok, true);
    assert.equal(wizardRes.data.onboardingComplete, true);
    assert.equal(wizardRes.data.gymName, "Iron Temple Fitness");
    assert.equal(wizardRes.data.phone, "9876501234");
    assert.equal(wizardRes.data.city, "Bengaluru");
    assert.equal(wizardRes.data.state, "Karnataka");
    assert.equal(wizardRes.data.pin, "560001");

    // Step 5: Check Super Admin gym list — now shows the gym name instead of pending
    const adminCheckRes = await adminClient.request("/api/super-admin/gyms");
    assert.equal(adminCheckRes.status, 200);
    const updatedGym = adminCheckRes.data.items.find(g => g.id === gymId);
    assert.ok(updatedGym);
    assert.equal(updatedGym.name, "Iron Temple Fitness", "Gym name is now visible in super admin list");
    assert.equal(Number(updatedGym.onboarding_complete), 1, "onboarding_complete is now 1");

    // Step 6: Owner logs out
    const logoutRes = await ownerClient.request("/api/auth/logout", { method: "POST" });
    assert.equal(logoutRes.status, 200);

    // Step 7: Owner logs in again -> confirm dashboard opens directly (onboardingComplete = true)
    const reloginRes = await ownerClient.request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({
        login: ownerEmail,
        password: ownerPassword
      })
    });

    assert.equal(reloginRes.status, 200);
    assert.equal(reloginRes.data.user.onboardingComplete, true, "Subsequent login has onboardingComplete = true (opens dashboard directly, wizard skipped)");
    assert.equal(reloginRes.data.user.gymName, "Iron Temple Fitness");
    assert.equal(reloginRes.data.user.gymPhone, "9876501234");
  });
});
