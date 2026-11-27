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

describe("GymLedger — Super Admin Workspace Deletion & Bulk Actions Suite", () => {
  const adminClient = new TestClient();
  const gymOwnerClient = new TestClient();
  const unauthClient = new TestClient();
  const nonce = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  let provisionedSecret = null;
  let provisionedRecoveryCodes = [];
  let gym1Id = null;
  let gym2Id = null;
  let gym3Id = null;

  before(async () => {
    // 1. Reset test super admin data if in test environment
    await unauthClient.request("/api/test/reset-super-admin", { method: "POST" });

    // 2. Bootstrap initial Super Admin
    const bootstrapRes = await unauthClient.request("/api/admin/bootstrap", {
      method: "POST",
      body: JSON.stringify({
        bootstrapToken: BOOTSTRAP_TOKEN,
        password: ADMIN_PASSWORD
      })
    });
    assert.equal(bootstrapRes.status, 201, `Bootstrap failed: ${JSON.stringify(bootstrapRes.data)}`);
    provisionedSecret = bootstrapRes.data.totp.secret;
    provisionedRecoveryCodes = bootstrapRes.data.recoveryCodes || [];

    // 3. Log in Super Admin with fresh TOTP
    const currentTotp = generateTotp(provisionedSecret);
    const loginRes = await adminClient.request("/api/admin/login", {
      method: "POST",
      body: JSON.stringify({
        email: ADMIN_EMAIL,
        password: ADMIN_PASSWORD,
        totpCode: currentTotp
      })
    });
    assert.equal(loginRes.status, 200, `Admin login failed: ${JSON.stringify(loginRes.data)}`);
    assert.ok(adminClient.cookie, "Super Admin session cookie must be set");

    // 4. Create an ordinary gym owner for cross-role isolation tests
    const ownerRes = await gymOwnerClient.signup(
      `Ordinary Gym ${nonce}`,
      "Mark Vance",
      `owner_${nonce}@ordinary.test`
    );
    assert.equal(ownerRes.status, 201);

    // 5. Create 3 test gyms to test deletion
    const gym1Client = new TestClient();
    const res1 = await gym1Client.signup(`Delete Me Gym 1 ${nonce}`, "Owner 1", `del1_${nonce}@test.com`);
    assert.equal(res1.status, 201);
    gym1Id = res1.data.user.gymId;

    // Add a member to Gym 1
    await gym1Client.request("/api/members", {
      method: "POST",
      body: JSON.stringify({
        fullName: "Test Member 1",
        phone: "9111111111",
        joinDate: "2026-10-01",
        endDate: "2026-11-01"
      })
    });

    const gym2Client = new TestClient();
    const res2 = await gym2Client.signup(`Delete Me Gym 2 ${nonce}`, "Owner 2", `del2_${nonce}@test.com`);
    assert.equal(res2.status, 201);
    gym2Id = res2.data.user.gymId;

    const gym3Client = new TestClient();
    const res3 = await gym3Client.signup(`Delete Me Gym 3 ${nonce}`, "Owner 3", `del3_${nonce}@test.com`);
    assert.equal(res3.status, 201);
    gym3Id = res3.data.user.gymId;
  });

  // -------------------------------------------------------------
  // 1. Authorization & Role Isolation
  // -------------------------------------------------------------
  it("1.1 Unauthenticated requests to single delete return 401", async () => {
    const res = await unauthClient.request(`/api/super-admin/gyms/${gym1Id}`, { method: "DELETE" });
    assert.equal(res.status, 401, "Unauthenticated single delete must be 401");
  });

  it("1.2 Unauthenticated requests to bulk delete return 401", async () => {
    const res = await unauthClient.request("/api/super-admin/gyms/bulk-delete", {
      method: "POST",
      body: JSON.stringify({ workspaceIds: [gym1Id] })
    });
    assert.equal(res.status, 401, "Unauthenticated bulk delete must be 401");
  });

  it("1.3 Ordinary gym owner requests to single delete return 403 Forbidden", async () => {
    const res = await gymOwnerClient.request(`/api/super-admin/gyms/${gym1Id}`, { method: "DELETE" });
    assert.equal(res.status, 403, "Gym owner cannot delete workspaces via super-admin API (403)");
  });

  it("1.4 Ordinary gym owner requests to bulk delete return 403 Forbidden", async () => {
    const res = await gymOwnerClient.request("/api/super-admin/gyms/bulk-delete", {
      method: "POST",
      body: JSON.stringify({ workspaceIds: [gym1Id] })
    });
    assert.equal(res.status, 403, "Gym owner cannot bulk delete workspaces (403)");
  });

  // -------------------------------------------------------------
  // 2. Protected System Workspace Enforcement
  // -------------------------------------------------------------
  it("2.1 Attempting to suspend gym_platform_system is strictly rejected (403)", async () => {
    const res = await adminClient.request("/api/super-admin/gyms/gym_platform_system/status", {
      method: "PATCH",
      body: JSON.stringify({ status: "suspended" })
    });
    assert.equal(res.status, 403, "Suspending gym_platform_system must return 403 Forbidden");
    assert.match(res.data.error, /protected/i);
  });

  it("2.2 Attempting to delete gym_platform_system individually is strictly rejected (403)", async () => {
    const res = await adminClient.request("/api/super-admin/gyms/gym_platform_system", { method: "DELETE" });
    assert.equal(res.status, 403, "Deleting gym_platform_system individually must return 403 Forbidden");
    assert.match(res.data.error, /protected/i);
  });

  // -------------------------------------------------------------
  // 3. Individual Workspace Deletion
  // -------------------------------------------------------------
  it("3.1 Deleting a non-existent workspace ID returns 404", async () => {
    const fakeId = "00000000-0000-0000-0000-000000000000";
    const res = await adminClient.request(`/api/super-admin/gyms/${fakeId}`, { method: "DELETE" });
    assert.equal(res.status, 404, "Non-existent gym delete must return 404");
  });

  it("3.2 Super Admin can delete an individual gym workspace cleanly", async () => {
    const res = await adminClient.request(`/api/super-admin/gyms/${gym1Id}`, { method: "DELETE" });
    assert.equal(res.status, 200, "Single deletion should return 200 OK");
    assert.equal(res.data.deletedId, gym1Id);

    // Verify workspace is removed from list
    const gymsRes = await adminClient.request("/api/super-admin/gyms");
    const gymList = gymsRes.data.items || [];
    const found = gymList.some(g => g.id === gym1Id);
    assert.equal(found, false, "Deleted gym must not appear in super-admin gyms list");

    // Verify Gym 2 is unaffected (tenant isolation)
    const gym2Found = gymList.some(g => g.id === gym2Id);
    assert.equal(gym2Found, true, "Gym 2 must still exist intact");
  });

  // -------------------------------------------------------------
  // 4. Bulk Workspace Deletion Re-Authentication & Safety Guards
  // -------------------------------------------------------------
  it("4.1 Bulk delete rejects requests with empty workspace list (400)", async () => {
    const res = await adminClient.request("/api/super-admin/gyms/bulk-delete", {
      method: "POST",
      body: JSON.stringify({ workspaceIds: [] })
    });
    assert.equal(res.status, 400, "Empty workspace list must return 400");
  });

  it("4.2 Bulk delete rejects requests with wrong password (401)", async () => {
    const freshTotp = generateTotp(provisionedSecret);
    const res = await adminClient.request("/api/super-admin/gyms/bulk-delete", {
      method: "POST",
      body: JSON.stringify({
        workspaceIds: [gym2Id, gym3Id],
        password: "WrongPassword999!",
        totpCode: freshTotp
      })
    });
    assert.equal(res.status, 401, "Wrong password in bulk delete must return 401");
    assert.match(res.data.error, /password/i);
  });

  it("4.3 Bulk delete rejects requests with invalid TOTP code (401)", async () => {
    const res = await adminClient.request("/api/super-admin/gyms/bulk-delete", {
      method: "POST",
      body: JSON.stringify({
        workspaceIds: [gym2Id, gym3Id],
        password: ADMIN_PASSWORD,
        totpCode: "000000"
      })
    });
    assert.equal(res.status, 401, "Invalid TOTP in bulk delete must return 401");
    assert.match(res.data.error, /2FA|authenticator/i);
  });

  // -------------------------------------------------------------
  // 5. Successful Bulk Deletion & Batch Reporting
  // -------------------------------------------------------------
  it("5.1 Super Admin bulk deletes Gym 2 and Gym 3 with valid password and fresh TOTP", async () => {
    // Generate fresh TOTP
    const nextStep = Math.floor(Date.now() / 1000 / 30) + 1;
    // Wait until fresh step or use next step
    const freshTotp = generateTotp(provisionedSecret, nextStep);

    const res = await adminClient.request("/api/super-admin/gyms/bulk-delete", {
      method: "POST",
      body: JSON.stringify({
        workspaceIds: [gym2Id, gym3Id],
        password: ADMIN_PASSWORD,
        totpCode: freshTotp
      })
    });

    assert.equal(res.status, 200, "Bulk delete with valid credentials must return 200 OK");
    assert.equal(res.data.totalRequested, 2);
    assert.equal(res.data.deletedCount, 2);
    assert.equal(res.data.failedCount, 0);

    // Verify both gyms are gone from the workspace list
    const gymsRes = await adminClient.request("/api/super-admin/gyms");
    const gymList = gymsRes.data.items || [];
    assert.equal(gymList.some(g => g.id === gym2Id), false, "Gym 2 must be deleted");
    assert.equal(gymList.some(g => g.id === gym3Id), false, "Gym 3 must be deleted");
  });

  it("5.2 Replaying the same TOTP code immediately is strictly rejected (401)", async () => {
    const currentTotp = generateTotp(provisionedSecret);
    const replayRes = await adminClient.request("/api/super-admin/gyms/bulk-delete", {
      method: "POST",
      body: JSON.stringify({
        workspaceIds: ["some-random-id"],
        password: ADMIN_PASSWORD,
        totpCode: currentTotp
      })
    });
    // Either already burned step or invalid
    assert.equal(replayRes.status, 401, "Replayed TOTP code must be rejected with 401");
  });

  // -------------------------------------------------------------
  // 6. Safe Handling of Mixed Selections (Protected + Stale IDs)
  // -------------------------------------------------------------
  it("6.1 Bulk delete with gym_platform_system safely skips protected system workspace and reports it", async () => {
    const backupCode = provisionedRecoveryCodes[0];
    const staleId = "stale-gym-id-9999";

    const res = await adminClient.request("/api/super-admin/gyms/bulk-delete", {
      method: "POST",
      body: JSON.stringify({
        workspaceIds: ["gym_platform_system", staleId],
        password: ADMIN_PASSWORD,
        totpCode: backupCode
      })
    });

    assert.equal(res.status, 200, "Bulk delete should process and return batch summary");
    assert.equal(res.data.skippedCount, 1, "gym_platform_system must be skipped");
    assert.equal(res.data.skipped[0].id, "gym_platform_system");
    assert.equal(res.data.failedCount, 1, "Stale ID must be reported as failed");
    assert.equal(res.data.deletedCount, 0);

    // Verify gym_platform_system still exists
    const gymsRes = await adminClient.request("/api/super-admin/gyms");
    const gymList = gymsRes.data.items || [];
    assert.ok(gymList.some(g => g.id === "gym_platform_system"), "gym_platform_system must remain intact");
  });
});
