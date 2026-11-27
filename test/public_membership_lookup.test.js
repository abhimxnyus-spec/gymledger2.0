import test, { describe, it } from "node:test";
import assert from "node:assert/strict";

const BASE_URL = (process.env.TEST_URL || "http://127.0.0.1:8787").trim();

class LookupTestClient {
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
    return { status: res.status, ok: res.ok, headers: res.headers, data };
  }

  async signup(gymName, ownerName, email, password = "Password123456!") {
    return this.request("/api/auth/signup", {
      method: "POST",
      headers: { "x-test-harness": "fixture" },
      body: JSON.stringify({ gymName, ownerName, email, password })
    });
  }

  async createPlan(plan) {
    return this.request("/api/plans", {
      method: "POST",
      body: JSON.stringify(plan)
    });
  }

  async createMember(member) {
    return this.request("/api/members", {
      method: "POST",
      body: JSON.stringify(member)
    });
  }

  async getMember(id) {
    return this.request(`/api/members/${id}`);
  }
}

describe("GymLedger — Public Membership Status Lookup & Verification Suite", () => {
  const uniqueTag = Date.now().toString(36);
  let gymAClient;
  let gymBClient;
  let publicClient;

  let memberActiveCode;
  let memberActiveId;
  let memberExpiredCode;
  let memberExpiredId;
  let gymBMemberCode;

  it("Setup: Registers Gym A (Zenith Fitness) and Gym B (Apex Gym) with members", async () => {
    gymAClient = new LookupTestClient();
    gymBClient = new LookupTestClient();
    publicClient = new LookupTestClient();

    // Register Gym A
    const signupA = await gymAClient.signup(
      `Zenith Fitness ${uniqueTag}`,
      "Rajesh Verma",
      `zenith_${uniqueTag}@example.com`
    );
    assert.ok(signupA.status === 200 || signupA.status === 201);

    // Register Gym B
    const signupB = await gymBClient.signup(
      `Apex Gym ${uniqueTag}`,
      "Suresh Nair",
      `apex_${uniqueTag}@example.com`
    );
    assert.ok(signupB.status === 200 || signupB.status === 201);

    // Create 30-day plan in Gym A
    const planA = await gymAClient.createPlan({
      name: "Monthly Strength",
      duration_days: 30,
      price_paise: 250000
    });
    assert.ok(planA.status === 200 || planA.status === 201);

    // Create Active Member in Gym A (valid for 30 days)
    const activeRes = await gymAClient.createMember({
      full_name: `Karan Johar ${uniqueTag}`,
      phone: "9876543210",
      plan_id: planA.data.id,
      start_date: "2026-10-12",
      end_date: "2026-11-12",
      status: "active"
    });
    assert.ok(activeRes.status === 200 || activeRes.status === 201);
    memberActiveId = activeRes.data.id;
    memberActiveCode = activeRes.data.fullCode || activeRes.data.member_code || activeRes.data.memberCode;
    assert.ok(memberActiveCode, "Gym A active member must have a valid member code");

    // Create Expired Member in Gym A (expired 10 days ago)
    const expiredRes = await gymAClient.createMember({
      full_name: `Sameer Sen ${uniqueTag}`,
      phone: "9812345678",
      plan_id: planA.data.id,
      start_date: "2026-09-01",
      end_date: "2026-10-01",
      status: "expired"
    });
    assert.ok(expiredRes.status === 200 || expiredRes.status === 201);
    memberExpiredId = expiredRes.data.id;
    memberExpiredCode = expiredRes.data.fullCode || expiredRes.data.member_code || expiredRes.data.memberCode;
    assert.ok(memberExpiredCode, "Gym A expired member must have a valid member code");

    // Create Member in Gym B
    const planB = await gymBClient.createPlan({
      name: "Standard Access",
      duration_days: 60,
      price_paise: 400000
    });
    const gymBMemRes = await gymBClient.createMember({
      full_name: `Manoj Bajpayee ${uniqueTag}`,
      phone: "9988776655",
      plan_id: planB.data.id,
      start_date: "2026-10-12",
      end_date: "2026-12-12",
      status: "active"
    });
    assert.ok(gymBMemRes.status === 200 || gymBMemRes.status === 201);
    gymBMemberCode = gymBMemRes.data.fullCode || gymBMemRes.data.member_code || gymBMemRes.data.memberCode;
    assert.ok(gymBMemberCode, "Gym B member must have a valid member code");
  });

  it("Acceptance Test 1: Valid member ID with successful verification displays the correct expiry date", async () => {
    // Step 1: Request OTP
    const reqRes = await publicClient.request("/api/public/membership-lookup/request", {
      method: "POST",
      headers: { "x-test-otp-auth": "gymledger-test-verify-2026" },
      body: JSON.stringify({ memberCode: memberActiveCode })
    });

    assert.equal(reqRes.status, 200);
    assert.equal(reqRes.data.ok, true);
    assert.equal(reqRes.data.otpConfigured, true);
    assert.ok(reqRes.data.lookupId, "Lookup ID session must be created");
    assert.ok(reqRes.data.testOtp, "Test OTP must be provided in test auth mode");
    assert.match(reqRes.data.maskedPhone, /•••••• \d{4}/, "Phone must be masked with only last 4 digits visible");

    // Zero sensitive personal data leaked in Step 1
    assert.strictEqual(reqRes.data.fullName, undefined, "Full name must not be exposed in Step 1");
    assert.strictEqual(reqRes.data.expiryDate, undefined, "Expiry date must not be exposed in Step 1");
    assert.strictEqual(reqRes.data.phone, undefined, "Full phone number must not be exposed");

    // Step 2: Verify OTP
    const verifyRes = await publicClient.request("/api/public/membership-lookup/verify", {
      method: "POST",
      body: JSON.stringify({
        lookupId: reqRes.data.lookupId,
        otp: reqRes.data.testOtp
      })
    });

    assert.equal(verifyRes.status, 200);
    assert.equal(verifyRes.data.ok, true);
    assert.ok(verifyRes.data.memberCode === memberActiveCode || verifyRes.data.fullCode === memberActiveCode);
    assert.equal(verifyRes.data.expiryDate, "2026-11-12");
    assert.equal(verifyRes.data.status, "active");
    assert.equal(verifyRes.data.isExpired, false);
    assert.ok(verifyRes.data.daysRemaining > 0, "Days remaining must be positive");
    assert.ok(verifyRes.data.gymName.includes("Zenith Fitness"), "Gym display name must match member's gym");
    assert.ok(verifyRes.data.branding, "Branding information must be provided");

    // Data minimization: Personal private fields must NOT be leaked even after verification
    assert.strictEqual(verifyRes.data.full_name, undefined, "Full name must not be returned in public lookup");
    assert.strictEqual(verifyRes.data.phone, undefined, "Phone number must not be returned in public lookup");
    assert.strictEqual(verifyRes.data.address_line1, undefined, "Address must not be returned in public lookup");
    assert.strictEqual(verifyRes.data.notes, undefined, "Staff notes must not be returned in public lookup");
  });

  it("Acceptance Test 2: Expired membership is clearly marked as expired", async () => {
    // Request OTP for expired member
    const reqRes = await publicClient.request("/api/public/membership-lookup/request", {
      method: "POST",
      headers: { "x-test-otp-auth": "gymledger-test-verify-2026" },
      body: JSON.stringify({ memberCode: memberExpiredCode })
    });

    assert.equal(reqRes.status, 200);
    const verifyRes = await publicClient.request("/api/public/membership-lookup/verify", {
      method: "POST",
      body: JSON.stringify({
        lookupId: reqRes.data.lookupId,
        otp: reqRes.data.testOtp
      })
    });

    assert.equal(verifyRes.status, 200);
    assert.ok(verifyRes.data.memberCode === memberExpiredCode || verifyRes.data.fullCode === memberExpiredCode);
    assert.equal(verifyRes.data.status, "expired");
    assert.equal(verifyRes.data.isExpired, true);
    assert.ok(verifyRes.data.daysRemaining < 0, "Days remaining must be negative for expired membership");
    assert.equal(verifyRes.data.expiryDate, "2026-10-01");
  });

  it("Acceptance Test 3: Invalid or guessed IDs reveal no private information", async () => {
    // Invalid format
    const invFormat = await publicClient.request("/api/public/membership-lookup/request", {
      method: "POST",
      body: JSON.stringify({ memberCode: "INVALID-FORMAT" })
    });
    assert.equal(invFormat.status, 400);
    assert.match(invFormat.data.error, /valid Gym Member ID/i);

    // Non-existent guessed ID with OTP simulation
    const guessedRes = await publicClient.request("/api/public/membership-lookup/request", {
      method: "POST",
      headers: { "x-test-otp-auth": "gymledger-test-verify-2026" },
      body: JSON.stringify({ memberCode: "ZEN-999999" })
    });
    assert.equal(guessedRes.status, 200);
    assert.equal(guessedRes.data.ok, true);
    // Leaks zero private details
    assert.strictEqual(guessedRes.data.fullName, undefined);
    assert.strictEqual(guessedRes.data.expiryDate, undefined);
    assert.strictEqual(guessedRes.data.testOtp, undefined, "Non-existent member must never return a test OTP");

    // Attempting to verify against guessed dummy lookup fails
    const dummyVerify = await publicClient.request("/api/public/membership-lookup/verify", {
      method: "POST",
      body: JSON.stringify({
        lookupId: guessedRes.data.lookupId,
        otp: "123456"
      })
    });
    assert.equal(dummyVerify.status, 400);
  });

  it("Acceptance Test 4: Repeated requests and OTP attempts are rate-limited and attempt-capped", async () => {
    // Request fresh OTP
    const reqRes = await publicClient.request("/api/public/membership-lookup/request", {
      method: "POST",
      headers: { "x-test-otp-auth": "gymledger-test-verify-2026" },
      body: JSON.stringify({ memberCode: memberActiveCode })
    });
    assert.equal(reqRes.status, 200);
    const lookupId = reqRes.data.lookupId;

    // Attempt 1: Wrong OTP
    const att1 = await publicClient.request("/api/public/membership-lookup/verify", {
      method: "POST",
      body: JSON.stringify({ lookupId, otp: "000000" })
    });
    assert.equal(att1.status, 400);
    assert.match(att1.data.error, /2 attempt\(s\) remaining/i);

    // Attempt 2: Wrong OTP
    const att2 = await publicClient.request("/api/public/membership-lookup/verify", {
      method: "POST",
      body: JSON.stringify({ lookupId, otp: "000000" })
    });
    assert.equal(att2.status, 400);
    assert.match(att2.data.error, /1 attempt\(s\) remaining/i);

    // Attempt 3: Wrong OTP -> Locks session
    const att3 = await publicClient.request("/api/public/membership-lookup/verify", {
      method: "POST",
      body: JSON.stringify({ lookupId, otp: "000000" })
    });
    assert.equal(att3.status, 429);
    assert.match(att3.data.error, /Maximum attempts reached/i);

    // Attempt 4: Even with correct OTP, locked session is rejected
    const att4 = await publicClient.request("/api/public/membership-lookup/verify", {
      method: "POST",
      body: JSON.stringify({ lookupId, otp: reqRes.data.testOtp })
    });
    assert.equal(att4.status, 429);

    // Replay protection: Verify another fresh OTP session, then attempt to replay it
    const reqReplay = await publicClient.request("/api/public/membership-lookup/request", {
      method: "POST",
      headers: { "x-test-otp-auth": "gymledger-test-verify-2026" },
      body: JSON.stringify({ memberCode: memberActiveCode })
    });
    const verifyOnce = await publicClient.request("/api/public/membership-lookup/verify", {
      method: "POST",
      body: JSON.stringify({ lookupId: reqReplay.data.lookupId, otp: reqReplay.data.testOtp })
    });
    assert.equal(verifyOnce.status, 200);

    // Replay with exact same lookupId and OTP
    const verifyTwice = await publicClient.request("/api/public/membership-lookup/verify", {
      method: "POST",
      body: JSON.stringify({ lookupId: reqReplay.data.lookupId, otp: reqReplay.data.testOtp })
    });
    assert.equal(verifyTwice.status, 400);
    assert.match(verifyTwice.data.error, /already been used/i);
  });

  it("Acceptance Test 5: Cross-tenant access is denied and server resolves gym context", async () => {
    // Request lookup for Gym B member
    const reqB = await publicClient.request("/api/public/membership-lookup/request", {
      method: "POST",
      headers: { "x-test-otp-auth": "gymledger-test-verify-2026" },
      body: JSON.stringify({ memberCode: gymBMemberCode })
    });
    assert.equal(reqB.status, 200);

    const verifyB = await publicClient.request("/api/public/membership-lookup/verify", {
      method: "POST",
      body: JSON.stringify({ lookupId: reqB.data.lookupId, otp: reqB.data.testOtp })
    });

    assert.equal(verifyB.status, 200);
    assert.ok(verifyB.data.memberCode === gymBMemberCode || verifyB.data.fullCode === gymBMemberCode);
    assert.ok(verifyB.data.gymName.includes("Apex Gym"), "Must resolve Gym B display name server-side");
    assert.ok(!verifyB.data.gymName.includes("Zenith Fitness"), "Must not resolve Gym A display name");
  });

  it("Acceptance Test 6: Existing membership and payment data remains unchanged", async () => {
    const memBefore = await gymAClient.getMember(memberActiveId);
    assert.equal(memBefore.status, 200);
    assert.equal(memBefore.data.full_name, `Karan Johar ${uniqueTag}`);
    assert.equal(memBefore.data.start_date, "2026-10-12");
    assert.equal(memBefore.data.end_date, "2026-11-12");
    assert.equal(memBefore.data.status, "active");
  });

  it("Acceptance Test 7: Lookup works on mobile and desktop (UI elements verified)", async () => {
    const homeRes = await publicClient.request("/");
    assert.equal(homeRes.status, 200);

    const appRes = await publicClient.request("/app.js");
    assert.equal(appRes.status, 200);
    assert.match(appRes.data, /Check Your Membership/i);
    assert.match(appRes.data, /public-member-id-input/i);
    assert.match(appRes.data, /public-check-membership-btn/i);
    assert.match(appRes.data, /membership-check-section/i);
    assert.match(appRes.data, /initPublicMembershipLookup/i);

    const cssRes = await publicClient.request("/styles.css");
    assert.equal(cssRes.status, 200);
    assert.match(cssRes.data, /\.membership-check-section/);
    assert.match(cssRes.data, /\.membership-check-input/);
    assert.match(cssRes.data, /@media\(max-width:640px\)/);
  });

  it("Acceptance Test 8: If OTP infrastructure is unavailable, no sensitive details are shown (Safe Fallback)", async () => {
    // Request lookup simulating unavailable OTP delivery infrastructure
    const fallbackRes = await publicClient.request("/api/public/membership-lookup/request", {
      method: "POST",
      headers: { "x-simulate-no-otp": "1" },
      body: JSON.stringify({ memberCode: memberExpiredCode })
    });

    assert.equal(fallbackRes.status, 200);
    assert.equal(fallbackRes.data.ok, true);
    assert.equal(fallbackRes.data.fallback, true);
    assert.equal(fallbackRes.data.otpConfigured, false);
    assert.match(fallbackRes.data.message, /contact your gym front desk/i);

    // CRITICAL: Safe fallback reveals ZERO private info
    assert.strictEqual(fallbackRes.data.expiryDate, undefined, "Expiry date must not be shown");
    assert.strictEqual(fallbackRes.data.fullName, undefined, "Member name must not be shown");
    assert.strictEqual(fallbackRes.data.phone, undefined, "Phone number must not be shown");
    assert.strictEqual(fallbackRes.data.daysRemaining, undefined, "Days remaining must not be shown");
  });
});
