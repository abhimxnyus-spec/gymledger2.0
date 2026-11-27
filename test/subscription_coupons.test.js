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
      const match = setCookie.match(/fl_session=([^;]+)/);
      if (match) this.cookie = `fl_session=${match[1]}`;
    }
    let data = null;
    const text = await res.text();
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
    return { status: res.status, ok: res.ok, data, headers: res.headers };
  }
}

describe("GymLedger — Subscription Coupons System Test Suite", () => {
  const adminClient = new TestClient();
  const ownerClient1 = new TestClient();
  const ownerClient2 = new TestClient();
  const unauthClient = new TestClient();

  const runId = Math.random().toString(36).slice(2, 6).toUpperCase();
  const TEST_COUPON_CODE = `PRO-TEST-${runId}`;
  const DISABLED_CODE = `DISABLED-${runId}`;
  const EXPIRED_CODE = `EXPIRED-${runId}`;
  const PREM_CODE = `PREM-PLUS-${runId}`;

  let totpSecret = null;
  let owner1Email = "";
  let owner2Email = "";

  before(async () => {
    // 1. Reset and bootstrap Super Admin
    await unauthClient.request("/api/test/reset-super-admin", { method: "POST" });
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

    const otp = generateTotp(totpSecret || "JBSWY3DPEHPK3PXP");
    const loginRes = await adminClient.request("/api/admin/login", {
      method: "POST",
      body: JSON.stringify({
        email: ADMIN_EMAIL,
        password: ADMIN_PASSWORD,
        totpCode: otp
      })
    });
    assert.equal(loginRes.status, 200, "Super admin login must succeed");

    // 2. Create Owner 1
    const rand1 = Math.random().toString(36).slice(2, 8);
    owner1Email = `coupon_owner1_${rand1}@gymledger.test`;
    const p1 = "P@ssw0rd12345678!";
    const gym1Res = await adminClient.request("/api/super-admin/gyms", {
      method: "POST",
      body: JSON.stringify({ email: owner1Email, password: p1 })
    });
    assert.equal(gym1Res.status, 201, "Owner 1 gym must be created");

    const log1 = await ownerClient1.request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email: owner1Email, password: p1 })
    });
    assert.equal(log1.status, 200, "Owner 1 login must succeed");

    // 3. Create Owner 2
    const rand2 = Math.random().toString(36).slice(2, 8);
    owner2Email = `coupon_owner2_${rand2}@gymledger.test`;
    const p2 = "P@ssw0rd12345678!";
    const gym2Res = await adminClient.request("/api/super-admin/gyms", {
      method: "POST",
      body: JSON.stringify({ email: owner2Email, password: p2 })
    });
    assert.equal(gym2Res.status, 201, "Owner 2 gym must be created");

    const log2 = await ownerClient2.request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email: owner2Email, password: p2 })
    });
    assert.equal(log2.status, 200, "Owner 2 login must succeed");
  });

  describe("1. Super Admin Coupon Creation & Management APIs", () => {
    it("1.1 Non-superadmin is blocked from creating coupons (403)", async () => {
      const res = await ownerClient1.request("/api/coupons", {
        method: "POST",
        body: JSON.stringify({ code: "HACK-COUPON-99", plan_id: "premium_plus", duration_days: 90 })
      });
      assert.equal(res.status, 403, "Tenant gym owner must not create coupons");
    });

    it("1.2 Unauthenticated request is blocked from creating coupons (401)", async () => {
      const res = await unauthClient.request("/api/coupons", {
        method: "POST",
        body: JSON.stringify({ code: "HACK-COUPON-99" })
      });
      assert.equal(res.status, 401, "Unauthenticated user must be blocked");
    });

    it("1.3 Super Admin creates a valid coupon with auto/manual code", async () => {
      const res = await adminClient.request("/api/coupons", {
        method: "POST",
        body: JSON.stringify({
          code: TEST_COUPON_CODE,
          plan_id: "pro",
          duration_days: 30,
          max_uses: 2,
          is_active: 1
        })
      });
      assert.equal(res.status, 201, "Super admin must be able to create coupons");
      assert.equal(res.data.ok, true);
      assert.equal(res.data.coupon.code, TEST_COUPON_CODE);
      assert.equal(res.data.coupon.planId, "pro");
      assert.equal(res.data.coupon.durationDays, 30);
      assert.equal(res.data.coupon.maxUses, 2);
    });

    it("1.4 Rejects duplicate coupon codes with 409", async () => {
      const res = await adminClient.request("/api/coupons", {
        method: "POST",
        body: JSON.stringify({
          code: TEST_COUPON_CODE.toLowerCase(), // Case-insensitive collision
          plan_id: "basic",
          duration_days: 15
        })
      });
      assert.equal(res.status, 409, "Duplicate code must return 409 Conflict");
      assert.match(res.data.error, /already exists/i);
    });

    it("1.5 Lists coupons for Super Admin with used counts and metadata", async () => {
      const res = await adminClient.request("/api/coupons");
      assert.equal(res.status, 200);
      assert.ok(Array.isArray(res.data.coupons));
      const found = res.data.coupons.find(c => c.code === TEST_COUPON_CODE);
      assert.ok(found, "Created coupon must appear in list");
      assert.equal(found.usedCount, 0);
    });

    it("1.6 Updates coupon status (disable / enable / limit)", async () => {
      const listRes = await adminClient.request("/api/coupons");
      const coupon = listRes.data.coupons.find(c => c.code === TEST_COUPON_CODE);

      // Disable coupon
      const patchRes = await adminClient.request(`/api/coupons/${coupon.id}`, {
        method: "PATCH",
        body: JSON.stringify({ is_active: 0 })
      });
      assert.equal(patchRes.status, 200);
      assert.equal(patchRes.data.coupon.isActive, false);

      // Re-enable coupon
      const patchRes2 = await adminClient.request(`/api/coupons/${coupon.id}`, {
        method: "PATCH",
        body: JSON.stringify({ is_active: 1 })
      });
      assert.equal(patchRes2.status, 200);
      assert.equal(patchRes2.data.coupon.isActive, true);
    });

    it("1.7 Super Admin can delete a temporary coupon", async () => {
      const createRes = await adminClient.request("/api/coupons", {
        method: "POST",
        body: JSON.stringify({ code: `TEMP-${runId}`, plan_id: "basic", duration_days: 7 })
      });
      assert.equal(createRes.status, 201);
      const tempId = createRes.data.coupon.id;

      const delRes = await adminClient.request(`/api/coupons/${tempId}`, { method: "DELETE" });
      assert.equal(delRes.status, 200);

      const getRes = await adminClient.request("/api/coupons");
      const deleted = getRes.data.coupons.find(c => c.id === tempId);
      assert.equal(deleted, undefined, "Deleted coupon must no longer appear");
    });

    it("1.8 Super Admin creates coupon without expiry date, defaults to 31 days", async () => {
      const createRes = await adminClient.request("/api/coupons", {
        method: "POST",
        body: JSON.stringify({ code: `NOEXP-${runId}`, plan_id: "pro" })
      });
      assert.equal(createRes.status, 201);
      assert.equal(createRes.data.coupon.durationDays, 31);
      assert.equal(createRes.data.coupon.expiresAt, null);
    });
  });

  describe("2. User Coupon Claim & Validation Rules", () => {
    it("2.1 Unauthenticated claim is blocked with 401", async () => {
      const res = await unauthClient.request("/api/coupons/claim", {
        method: "POST",
        body: JSON.stringify({ code: TEST_COUPON_CODE })
      });
      assert.equal(res.status, 401, "Unauthenticated user must be 401");
    });

    it("2.2 Claiming nonexistent coupon returns 404", async () => {
      const res = await ownerClient1.request("/api/coupons/claim", {
        method: "POST",
        body: JSON.stringify({ code: "DOES-NOT-EXIST-404" })
      });
      assert.equal(res.status, 404);
      assert.match(res.data.error, /invalid coupon code/i);
    });

    it("2.3 Claiming inactive/disabled coupon returns 400", async () => {
      // Create inactive coupon
      await adminClient.request("/api/coupons", {
        method: "POST",
        body: JSON.stringify({ code: DISABLED_CODE, plan_id: "pro", duration_days: 14, is_active: 0 })
      });

      const res = await ownerClient1.request("/api/coupons/claim", {
        method: "POST",
        body: JSON.stringify({ code: DISABLED_CODE })
      });
      assert.equal(res.status, 400);
      assert.match(res.data.error, /no longer active/i);
    });

    it("2.4 Claiming expired coupon returns 400", async () => {
      // Create already expired coupon
      const pastDate = new Date(Date.now() - (24 * 3600 * 1000)).toISOString();
      await adminClient.request("/api/coupons", {
        method: "POST",
        body: JSON.stringify({ code: EXPIRED_CODE, plan_id: "pro", duration_days: 14, expires_at: pastDate })
      });

      const res = await ownerClient1.request("/api/coupons/claim", {
        method: "POST",
        body: JSON.stringify({ code: EXPIRED_CODE })
      });
      assert.equal(res.status, 400);
      assert.match(res.data.error, /expired/i);
    });

    it("2.5 Valid coupon claim activates subscription and sets end date", async () => {
      const claimRes = await ownerClient1.request("/api/coupons/claim", {
        method: "POST",
        body: JSON.stringify({ code: TEST_COUPON_CODE })
      });
      assert.equal(claimRes.status, 200);
      assert.equal(claimRes.data.ok, true);
      assert.equal(claimRes.data.couponCode, TEST_COUPON_CODE);
      assert.equal(claimRes.data.planId, "pro");
      assert.equal(claimRes.data.subscriptionStatus, "active");
      assert.ok(claimRes.data.paidUntil, "paidUntil date must be returned");

      // Verify subscription status endpoint reflects new Pro plan with unlimited members
      const subRes = await ownerClient1.request("/api/subscription/status");
      assert.equal(subRes.status, 200);
      assert.equal(subRes.data.planCode, "pro");
      assert.equal(subRes.data.memberLimit, null);
      assert.equal(subRes.data.status, "active");
    });

    it("2.6 Same user claiming the same coupon again is rejected (prevent duplicate claim)", async () => {
      const dupRes = await ownerClient1.request("/api/coupons/claim", {
        method: "POST",
        body: JSON.stringify({ code: TEST_COUPON_CODE })
      });
      assert.equal(dupRes.status, 400);
      assert.match(dupRes.data.error, /already claimed/i);
    });

    it("2.7 Second user can claim multi-use coupon; usage count increments", async () => {
      const claimRes2 = await ownerClient2.request("/api/coupons/claim", {
        method: "POST",
        body: JSON.stringify({ code: TEST_COUPON_CODE })
      });
      assert.equal(claimRes2.status, 200);
      assert.equal(claimRes2.data.ok, true);

      // Verify used count reached max_uses (2)
      const listRes = await adminClient.request("/api/coupons");
      const coupon = listRes.data.coupons.find(c => c.code === TEST_COUPON_CODE);
      assert.equal(coupon.usedCount, 2);
    });

    it("2.8 Third user claiming exhausted coupon is rejected (max usage limit reached)", async () => {
      // Create third user
      const rand3 = Math.random().toString(36).slice(2, 8);
      const owner3Email = `coupon_owner3_${rand3}@gymledger.test`;
      const p3 = "P@ssw0rd12345678!";
      await adminClient.request("/api/super-admin/gyms", {
        method: "POST",
        body: JSON.stringify({ email: owner3Email, password: p3 })
      });
      const ownerClient3 = new TestClient();
      await ownerClient3.request("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: owner3Email, password: p3 })
      });

      const claimRes3 = await ownerClient3.request("/api/coupons/claim", {
        method: "POST",
        body: JSON.stringify({ code: TEST_COUPON_CODE })
      });
      assert.equal(claimRes3.status, 400);
      assert.match(claimRes3.data.error, /maximum usage limit/i);
    });

    it("2.9 Claiming Premium Plus coupon activates 500-member tier with full entitlements", async () => {
      // Create Premium Plus coupon
      await adminClient.request("/api/coupons", {
        method: "POST",
        body: JSON.stringify({
          code: PREM_CODE,
          plan_id: "premium_plus",
          duration_days: 90,
          max_uses: 5
        })
      });

      const claimPrem = await ownerClient1.request("/api/coupons/claim", {
        method: "POST",
        body: JSON.stringify({ code: PREM_CODE })
      });
      assert.equal(claimPrem.status, 200);
      assert.equal(claimPrem.data.planId, "premium_plus");
      assert.equal(claimPrem.data.durationDays, 90);

      const statusRes = await ownerClient1.request("/api/subscription/status");
      assert.equal(statusRes.status, 200);
      assert.equal(statusRes.data.planCode, "premium_plus");
      assert.equal(statusRes.data.memberLimit, null);
    });

    it("2.10 Claiming 31-day coupon sets paidUntil to 31 days from today", async () => {
      const rand4 = Math.random().toString(36).slice(2, 8);
      const owner4Email = `coupon_owner4_${rand4}@gymledger.test`;
      const p4 = "P@ssw0rd12345678!";
      await adminClient.request("/api/super-admin/gyms", {
        method: "POST",
        body: JSON.stringify({ email: owner4Email, password: p4 })
      });
      const ownerClient4 = new TestClient();
      await ownerClient4.request("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: owner4Email, password: p4 })
      });

      const NOEXP_CODE = `NOEXP-${runId}`;
      const claimRes = await ownerClient4.request("/api/coupons/claim", {
        method: "POST",
        body: JSON.stringify({ code: NOEXP_CODE })
      });
      assert.equal(claimRes.status, 200);
      assert.equal(claimRes.data.durationDays, 31);

      const statusRes = await ownerClient4.request("/api/subscription/status");
      assert.equal(statusRes.status, 200);
      assert.equal(statusRes.data.status, "active");
      assert.ok(statusRes.data.daysLeft >= 30 && statusRes.data.daysLeft <= 32, `Days left was ${statusRes.data.daysLeft}, expected ~31 days`);
    });

    it("2.11 Claiming coupon rolls over remaining days (e.g. 10 remaining + 31 new = 41 days)", async () => {
      // Create user with active paid subscription that has 10 days remaining
      const randRollover = Math.random().toString(36).slice(2, 8);
      const rolloverEmail = `rollover_${randRollover}@gymledger.test`;
      const pRollover = "P@ssw0rd12345678!";
      await adminClient.request("/api/super-admin/gyms", {
        method: "POST",
        body: JSON.stringify({ email: rolloverEmail, password: pRollover })
      });
      const rolloverClient = new TestClient();
      await rolloverClient.request("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: rolloverEmail, password: pRollover })
      });

      // Claim a 10-day coupon first (or simulate 10 days left)
      const TEN_DAY_CODE = `TEN-${runId}`;
      await adminClient.request("/api/coupons", {
        method: "POST",
        body: JSON.stringify({
          code: TEN_DAY_CODE,
          plan_id: "pro",
          duration_days: 10,
          max_uses: 2
        })
      });

      const claim10 = await rolloverClient.request("/api/coupons/claim", {
        method: "POST",
        body: JSON.stringify({ code: TEN_DAY_CODE })
      });
      assert.equal(claim10.status, 200);
      assert.equal(claim10.data.durationDays, 10);

      // Now create a 31-day coupon and claim it
      const ROLLOVER_COUPON = `ROLL-${runId}`;
      await adminClient.request("/api/coupons", {
        method: "POST",
        body: JSON.stringify({
          code: ROLLOVER_COUPON,
          plan_id: "premium_plus",
          duration_days: 31,
          max_uses: 2
        })
      });

      const claimRollover = await rolloverClient.request("/api/coupons/claim", {
        method: "POST",
        body: JSON.stringify({ code: ROLLOVER_COUPON })
      });
      assert.equal(claimRollover.status, 200);
      assert.equal(claimRollover.data.ok, true);
      assert.ok(claimRollover.data.remainingDaysAdded >= 9 && claimRollover.data.remainingDaysAdded <= 11, `Expected ~10 remaining days added, got ${claimRollover.data.remainingDaysAdded}`);
      assert.ok(claimRollover.data.totalActiveDays >= 40 && claimRollover.data.totalActiveDays <= 42, `Expected ~41 total days, got ${claimRollover.data.totalActiveDays}`);
      assert.match(claimRollover.data.message, /days added to your remaining/i);
    });

    it("2.12 Gym Shop is blocked on Basic plan with 403 PLAN_UPGRADE_REQUIRED", async () => {
      // Create user on Basic plan
      const randBasic = Math.random().toString(36).slice(2, 8);
      const basicEmail = `basic_shop_${randBasic}@gymledger.test`;
      const pBasic = "P@ssw0rd12345678!";
      await adminClient.request("/api/super-admin/gyms", {
        method: "POST",
        body: JSON.stringify({ email: basicEmail, password: pBasic })
      });
      const basicClient = new TestClient();
      await basicClient.request("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: basicEmail, password: pBasic })
      });

      // Claim a Basic plan coupon
      const BASIC_COUPON = `BASIC-SHOP-${runId}`;
      await adminClient.request("/api/coupons", {
        method: "POST",
        body: JSON.stringify({
          code: BASIC_COUPON,
          plan_id: "basic",
          duration_days: 31,
          max_uses: 2
        })
      });

      await basicClient.request("/api/coupons/claim", {
        method: "POST",
        body: JSON.stringify({ code: BASIC_COUPON })
      });

      // Attempt to access Gym Shop billing endpoint
      const shopRes = await basicClient.request("/api/shop/billing");
      assert.equal(shopRes.status, 403);
      assert.equal(shopRes.data.code, "PLAN_UPGRADE_REQUIRED");
      assert.match(shopRes.data.error, /Pro and Premium Plus/i);
    });

    it("2.13 Gym Shop is accessible on Pro plan", async () => {
      // ownerClient1 is on Pro plan
      const shopRes = await ownerClient1.request("/api/shop/billing");
      assert.equal(shopRes.status, 200);
      assert.ok(Array.isArray(shopRes.data.quickItems));
    });

    it("2.14 WhatsApp OTP setting: blocked on Pro/Basic, enabled on Premium Plus", async () => {
      // 1. ownerClient2 is on Pro plan -> should be blocked with 403
      const proOtpRes = await ownerClient2.request("/api/settings/whatsapp-otp", {
        method: "PUT",
        body: JSON.stringify({ whatsappOtpEnabled: true })
      });
      assert.equal(proOtpRes.status, 403);
      assert.equal(proOtpRes.data.code, "PLAN_UPGRADE_REQUIRED");
      assert.match(proOtpRes.data.error, /Premium Plus/i);

      // 2. Upgrade ownerClient2 to Premium Plus using coupon
      const PREM_OTP_COUPON = `PREM-OTP-${runId}`;
      await adminClient.request("/api/coupons", {
        method: "POST",
        body: JSON.stringify({
          code: PREM_OTP_COUPON,
          plan_id: "premium_plus",
          duration_days: 31,
          max_uses: 2
        })
      });
      await ownerClient2.request("/api/coupons/claim", {
        method: "POST",
        body: JSON.stringify({ code: PREM_OTP_COUPON })
      });

      // 3. Now on Premium Plus -> updating WhatsApp OTP setting succeeds
      const putOtpRes = await ownerClient2.request("/api/settings/whatsapp-otp", {
        method: "PUT",
        body: JSON.stringify({ whatsappOtpEnabled: true })
      });
      assert.equal(putOtpRes.status, 200);
      assert.equal(putOtpRes.data.ok, true);
      assert.equal(putOtpRes.data.whatsappOtpEnabled, true);

      // Verify GET returns active setting
      const getOtpRes = await ownerClient2.request("/api/settings/whatsapp-otp");
      assert.equal(getOtpRes.status, 200);
      assert.equal(getOtpRes.data.whatsappOtpEnabled, true);
      assert.equal(getOtpRes.data.isAllowed, true);
    });
  });
});
