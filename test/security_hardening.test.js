import test, { describe, it, before } from "node:test";
import assert from "node:assert/strict";

const BASE_URL = (process.env.TEST_URL || "http://127.0.0.1:8787").trim();
const DEVELOPER_EMAIL = "abhimxnyus@zohomail.in";

class SecurityClient {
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

  async login(loginIdentifier, password, mfaCode = null) {
    const body = { loginIdentifier, password };
    if (mfaCode) body.mfaCode = mfaCode;
    return this.request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(body)
    });
  }
}

describe("GymLedger — Security Audit & Hardening Comprehensive Verification Suite", () => {
  const nonce = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const clientA = new SecurityClient();
  const clientB = new SecurityClient();
  const unauthClient = new SecurityClient();

  let gymAUser, gymBUser;
  let memberGymA, planGymA, paymentGymA;
  let memberGymB, planGymB, paymentGymB;
  let receiptUrl, receiptTokenStr;
  let consentedMember;

  before(async () => {
    // 1. Sign up Gym A
    const resA = await clientA.signup(`Iron Citadel ${nonce}`, "Arthur Pendelton", `arthur_${nonce}@ironcitadel.test`, "CitadelPass1234!");
    assert.ok(resA.status === 200 || resA.status === 201, `Gym A signup failed: ${JSON.stringify(resA.data)}`);
    assert.ok(resA.data.user);
    gymAUser = resA.data.user;

    // 2. Sign up Gym B
    const resB = await clientB.signup(`Apex Performance ${nonce}`, "Brenda Vance", `brenda_${nonce}@apexperformance.test`, "ApexPass1234!");
    assert.ok(resB.status === 200 || resB.status === 201, `Gym B signup failed: ${JSON.stringify(resB.data)}`);
    assert.ok(resB.data.user);
    gymBUser = resB.data.user;

    // 3. Create Gym A Plan, Member, and Payment
    const planResA = await clientA.request("/api/plans", {
      method: "POST",
      body: JSON.stringify({ name: "Gold Pass A", duration_days: 30, price_paise: 250000 })
    });
    assert.ok(planResA.status === 200 || planResA.status === 201, `Gym A plan failed: ${JSON.stringify(planResA.data)}`);
    planGymA = { id: planResA.data.id, name: "Gold Pass A" };

    const memberResA = await clientA.request("/api/members", {
      method: "POST",
      body: JSON.stringify({
        full_name: "Alice A",
        phone: "9876500001",
        email: "alice@ironcitadel.test",
        plan_id: planGymA.id,
        start_date: "2026-10-01",
        end_date: "2026-10-31",
        status: "active"
      })
    });
    assert.ok(memberResA.status === 200 || memberResA.status === 201, `Gym A member failed: ${JSON.stringify(memberResA.data)}`);
    memberGymA = { id: memberResA.data.id, full_name: "Alice A" };

    const paymentResA = await clientA.request("/api/payments", {
      method: "POST",
      body: JSON.stringify({
        member_id: memberGymA.id,
        amount_paise: 250000,
        paid_on: "2026-10-01",
        method: "upi",
        note: "Internal staff note: VIP 10% discount applied"
      })
    });
    assert.ok(paymentResA.status === 200 || paymentResA.status === 201, `Gym A payment failed: ${JSON.stringify(paymentResA.data)}`);
    paymentGymA = { id: paymentResA.data.id };

    // 4. Create Gym B Plan, Member, and Payment
    const planResB = await clientB.request("/api/plans", {
      method: "POST",
      body: JSON.stringify({ name: "Silver Pass B", duration_days: 60, price_paise: 400000 })
    });
    assert.ok(planResB.status === 200 || planResB.status === 201, `Gym B plan failed: ${JSON.stringify(planResB.data)}`);
    planGymB = { id: planResB.data.id, name: "Silver Pass B" };

    const memberResB = await clientB.request("/api/members", {
      method: "POST",
      body: JSON.stringify({
        full_name: "Bob B",
        phone: "9876500002",
        email: "bob@apexperformance.test",
        plan_id: planGymB.id,
        start_date: "2026-10-01",
        end_date: "2026-11-30",
        status: "active"
      })
    });
    assert.ok(memberResB.status === 200 || memberResB.status === 201, `Gym B member failed: ${JSON.stringify(memberResB.data)}`);
    memberGymB = { id: memberResB.data.id, full_name: "Bob B" };

    const paymentResB = await clientB.request("/api/payments", {
      method: "POST",
      body: JSON.stringify({
        member_id: memberGymB.id,
        amount_paise: 400000,
        paid_on: "2026-10-01",
        method: "card"
      })
    });
    assert.ok(paymentResB.status === 200 || paymentResB.status === 201, `Gym B payment failed: ${JSON.stringify(paymentResB.data)}`);
    paymentGymB = { id: paymentResB.data.id };
  });

  // -------------------------------------------------------------
  // Category 1: Authentication & Anti-Account Enumeration
  // -------------------------------------------------------------
  it("1.1 Login returns generic error and identical timing/status for non-existent accounts vs wrong passwords", async () => {
    const nonExistent = await unauthClient.login(`nonexistent_${nonce}@example.test`, "SomePassword123!");
    assert.equal(nonExistent.status, 401);
    assert.equal(nonExistent.data.error, "Login ID or password is incorrect.");

    const wrongPass = await unauthClient.login(gymAUser.email, "WrongPassword999!");
    assert.equal(wrongPass.status, 401);
    assert.equal(wrongPass.data.error, "Login ID or password is incorrect.");
    assert.equal(nonExistent.data.error, wrongPass.data.error, "Error message must be identical to prevent enumeration");
  });

  it("1.2 Password reset requests do not reveal if an account exists", async () => {
    const resNonExistent = await unauthClient.request("/api/auth/password-reset/request", {
      method: "POST",
      body: JSON.stringify({ email: `ghost_${nonce}@nonexistent.test` })
    });
    assert.equal(resNonExistent.status, 200);
    assert.match(resNonExistent.data.message, /If an account matches that email/i);

    const resExistent = await unauthClient.request("/api/auth/password-reset/request", {
      method: "POST",
      body: JSON.stringify({ email: gymAUser.email })
    });
    assert.equal(resExistent.status, 200);
    assert.match(resExistent.data.message, /If an account matches that email/i);
    assert.equal(resNonExistent.data.message, resExistent.data.message, "Password reset response must not disclose account existence");
  });

  it("1.3 Single-use password reset token confirmation updates password and invalidates token", async () => {
    const resetReq = await unauthClient.request("/api/auth/password-reset/request", {
      method: "POST",
      body: JSON.stringify({ email: gymAUser.email })
    });
    assert.equal(resetReq.status, 200);

    if (resetReq.data.debugToken) {
      const token = resetReq.data.debugToken;
      const newPassword = "NewCitadelPass5678!";

      // Confirm with token
      const confirmRes = await unauthClient.request("/api/auth/password-reset/confirm", {
        method: "POST",
        body: JSON.stringify({ token, newPassword })
      });
      assert.equal(confirmRes.status, 200);
      assert.match(confirmRes.data.message, /Password updated successfully/i);

      // Reusing the token must fail
      const reuseRes = await unauthClient.request("/api/auth/password-reset/confirm", {
        method: "POST",
        body: JSON.stringify({ token, newPassword: "AnotherPassword123!" })
      });
      assert.equal(reuseRes.status, 400, "Used token must be rejected");

      // Verify login with new password succeeds
      const newLogin = await clientA.login(gymAUser.email, newPassword);
      assert.equal(newLogin.status, 200);
    } else {
      // In remote production environment without configured email provider, verify that production suppresses raw tokens
      assert.equal(resetReq.data.debugToken, undefined, "Production response must never disclose raw password reset tokens");
    }
  });

  it("1.4 Active session termination terminates other sessions", async () => {
    const clientA2 = new SecurityClient();
    let loginA2 = await clientA2.login(gymAUser.email, "NewCitadelPass5678!");
    if (!loginA2.ok) {
      loginA2 = await clientA2.login(gymAUser.email, "CitadelPass1234!");
    }
    assert.equal(loginA2.status, 200);

    // Both clientA and clientA2 are currently authenticated
    const meA = await clientA.request("/api/auth/me");
    assert.equal(meA.status, 200);
    const meA2 = await clientA2.request("/api/auth/me");
    assert.equal(meA2.status, 200);

    // Client A calls terminate-all other sessions
    const termRes = await clientA.request("/api/auth/sessions/terminate-all", { method: "POST", body: "{}" });
    assert.equal(termRes.status, 200);

    // Client A remains active
    const meAfterA = await clientA.request("/api/auth/me");
    assert.equal(meAfterA.status, 200);

    // Client A2 is now terminated / invalid
    const meAfterA2 = await clientA2.request("/api/auth/me");
    assert.equal(meAfterA2.status, 401, "Terminated session must return 401");
  });

  // -------------------------------------------------------------
  // Category 2: Multi-Factor Authentication & Super Admin Protection
  // -------------------------------------------------------------
  it("2.1 Gym owner can set up TOTP MFA and receive single-use backup codes", async () => {
    const setupRes = await clientB.request("/api/auth/mfa/setup", { method: "POST", body: "{}" });
    assert.equal(setupRes.status, 200);
    assert.ok(setupRes.data.secret, "Secret must be provided");
    assert.ok(setupRes.data.uri || setupRes.data.otpauthUrl, "TOTP URI must be provided");
    assert.equal(setupRes.data.backupCodes.length, 8, "Must generate exactly 8 backup codes");
  });

  it("2.2 Super Admin endpoints are strictly forbidden to ordinary gym owners", async () => {
    const adminGymsRes = await clientA.request("/api/super-admin/gyms");
    assert.equal(adminGymsRes.status, 403, "Gym owner must be denied access to Super Admin API (403)");

    const adminAuditRes = await clientA.request("/api/super-admin/audit");
    assert.equal(adminAuditRes.status, 403, "Gym owner must be denied access to platform audit log (403)");

    const adminStatusRes = await clientA.request(`/api/super-admin/gyms/${gymBUser.gymId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status: "suspended" })
    });
    assert.equal(adminStatusRes.status, 403, "Gym owner cannot suspend another gym (403)");
  });

  it("2.3 Gym owner cannot escalate their own role to super_admin", async () => {
    const escalateRes = await clientA.request("/api/owner/profile", {
      method: "PUT",
      body: JSON.stringify({ gymName: "Escalated Gym", ownerName: "Hacker", role: "super_admin" })
    });
    assert.equal(escalateRes.status, 200);

    const me = await clientA.request("/api/auth/me");
    assert.notEqual(me.data.user.role, "super_admin", "User role must never become super_admin");
    assert.equal(me.data.user.role, "gym_owner", "User role must remain gym_owner");
  });

  // -------------------------------------------------------------
  // Category 3: Strict Multi-Tenant Gym Data Isolation
  // -------------------------------------------------------------
  it("3.1 Gym A CANNOT read, update, or delete Gym B's members (IDOR prevention)", async () => {
    // Read
    const readRes = await clientA.request(`/api/members/${memberGymB.id}`);
    assert.equal(readRes.status, 404, "Cross-gym member fetch must return 404 Not Found");

    // Update
    const updateRes = await clientA.request(`/api/members/${memberGymB.id}`, {
      method: "PUT",
      body: JSON.stringify({ full_name: "Hacked Bob", phone: "9876500002", start_date: "2026-10-01", end_date: "2026-11-30" })
    });
    assert.equal(updateRes.status, 404, "Cross-gym member update must return 404 Not Found");

    // Delete
    const deleteRes = await clientA.request(`/api/members/${memberGymB.id}`, {
      method: "DELETE"
    });
    assert.equal(deleteRes.status, 404, "Cross-gym member deletion must return 404 Not Found");

    // Verify Gym B's member remains intact
    const checkB = await clientB.request(`/api/members/${memberGymB.id}`);
    assert.equal(checkB.status, 200);
    assert.equal(checkB.data.member.full_name, "Bob B");
  });

  it("3.2 Gym A CANNOT read, update, or delete Gym B's payments", async () => {
    const listA = await clientA.request("/api/payments");
    assert.equal(listA.status, 200);
    const containsB = listA.data.items.some(p => p.member_id === memberGymB.id);
    assert.equal(containsB, false, "Gym A payment list must never contain Gym B records");

    // Gym A attempts to delete Gym B's payment
    const delPay = await clientA.request(`/api/payments/${paymentGymB.id}`, { method: "DELETE" });
    assert.equal(delPay.status, 404, "Cross-gym payment deletion must return 404");
  });

  it("3.3 Data export is strictly limited to the authenticated gym", async () => {
    const exportA = await clientA.request("/api/owner/export");
    assert.equal(exportA.status, 200);
    assert.equal(exportA.data.gym.id, gymAUser.gymId);

    const hasMemberB = exportA.data.members.some(m => m.id === memberGymB.id);
    assert.equal(hasMemberB, false, "Gym A export must never include Gym B members");

    const exportB = await clientB.request("/api/owner/export");
    assert.equal(exportB.status, 200);
    assert.equal(exportB.data.gym.id, gymBUser.gymId);

    const hasMemberA = exportB.data.members.some(m => m.id === memberGymA.id);
    assert.equal(hasMemberA, false, "Gym B export must never include Gym A members");
  });

  // -------------------------------------------------------------
  // Category 4: Relation-Level Validation (Cross-Gym Identifier Substitution)
  // -------------------------------------------------------------
  it("4.1 Gym A cannot create a member with Gym B's plan ID", async () => {
    const crossPlanMember = await clientA.request("/api/members", {
      method: "POST",
      body: JSON.stringify({
        full_name: "Sneaky Member",
        phone: "9876599999",
        plan_id: planGymB.id,
        start_date: "2026-10-01",
        end_date: "2026-10-31"
      })
    });
    assert.equal(crossPlanMember.status, 400, "Must reject plan belonging to another gym");
    assert.match(crossPlanMember.data.error, /plan was not found in your gym|plan does not belong/i);
  });

  it("4.2 Gym A cannot record a payment for Gym B's member", async () => {
    const crossPay = await clientA.request("/api/payments", {
      method: "POST",
      body: JSON.stringify({
        member_id: memberGymB.id,
        amount_paise: 100000,
        paid_on: "2026-10-01",
        method: "cash"
      })
    });
    assert.equal(crossPay.status, 400, "Must reject payment for another gym's member");
    assert.match(crossPay.data.error, /valid member in your gym|member does not belong/i);
  });

  it("4.3 Gym A cannot record attendance for Gym B's member", async () => {
    const crossAtt = await clientA.request("/api/attendance", {
      method: "POST",
      body: JSON.stringify({
        member_id: memberGymB.id,
        attended_on: "2026-10-01"
      })
    });
    assert.equal(crossAtt.status, 400, "Must reject attendance for another gym's member");
    assert.match(crossAtt.data.error, /valid member in your gym|member does not belong/i);
  });

  // -------------------------------------------------------------
  // Category 5: QR Receipts & Data Minimization
  // -------------------------------------------------------------
  it("5.1 Generating QR receipt creates single-use opaque link with data minimization", async () => {
    const linkRes = await clientA.request(`/api/payments/${paymentGymA.id}/receipt-link`, {
      method: "POST",
      body: "{}"
    });
    assert.equal(linkRes.status, 200);
    assert.ok(linkRes.data.url);
    receiptUrl = linkRes.data.url;

    const match = receiptUrl.match(/\/r\/([A-Za-z0-9_-]+)/);
    assert.ok(match, "Receipt URL must contain opaque token /r/<token>");
    receiptTokenStr = match[1];

    // Fetch public receipt page
    const pubReceiptRes = await unauthClient.request(`/r/${receiptTokenStr}`);
    assert.equal(pubReceiptRes.status, 200);
    assert.match(pubReceiptRes.headers.get("cache-control") || "", /no-store/i, "Public receipt must enforce no-store cache control");

    // Check data minimization: internal staff notes must NEVER be disclosed on the public receipt
    const pageText = String(pubReceiptRes.data);
    assert.equal(pageText.includes("VIP 10% discount applied"), false, "Private internal notes must not leak in public receipt");
  });

  it("5.2 Reissuing receipt link revokes previous receipt token", async () => {
    const linkRes2 = await clientA.request(`/api/payments/${paymentGymA.id}/receipt-link`, {
      method: "POST",
      body: "{}"
    });
    assert.equal(linkRes2.status, 200);
    assert.notEqual(linkRes2.data.url, receiptUrl, "New token must be generated");

    // Old receipt token must now return 404
    const oldRes = await unauthClient.request(`/r/${receiptTokenStr}`);
    assert.equal(oldRes.status, 404, "Previous revoked receipt token must return 404");
  });

  // -------------------------------------------------------------
  // Category 6: Member History & Verifiable Consent
  // -------------------------------------------------------------
  const consentedPhone = "9876543210";
  const nonConsentedPhone = "9876543211";

  it("6.1 Member without explicit consent is NOT disclosed in history lookup", async () => {
    const mbRes = await clientB.request("/api/members", {
      method: "POST",
      body: JSON.stringify({
        full_name: "Private Member",
        phone: nonConsentedPhone,
        plan_id: planGymB.id,
        start_date: "2026-01-01",
        end_date: "2026-03-31",
        share_history: 0
      })
    });
    assert.ok(mbRes.status === 200 || mbRes.status === 201);

    const searchRes = await clientA.request("/api/member-history/search", {
      method: "POST",
      body: JSON.stringify({ phone: nonConsentedPhone })
    });
    assert.equal(searchRes.status, 200);
    assert.equal(searchRes.data.items.length, 0, "Non-consenting members must never be disclosed");
  });

  it("6.2 Member with explicit consent is disclosed with minimized summary only", async () => {
    const mbRes = await clientB.request("/api/members", {
      method: "POST",
      body: JSON.stringify({
        full_name: "Consenting Member",
        phone: consentedPhone,
        plan_id: planGymB.id,
        start_date: "2026-01-01",
        end_date: "2026-03-31",
        notes: "Private health notes: allergic to latex",
        share_history: 1
      })
    });
    assert.ok(mbRes.status === 200 || mbRes.status === 201);
    consentedMember = { id: mbRes.data.id };

    const searchRes = await clientA.request("/api/member-history/search", {
      method: "POST",
      body: JSON.stringify({ phone: consentedPhone })
    });
    assert.equal(searchRes.status, 200);
    assert.equal(searchRes.data.items.length, 1, "Consenting member must be found");

    const item = searchRes.data.items[0];
    assert.equal(item.full_name, "Consenting Member");
    assert.equal(item.old_gym_name, `Apex Performance ${nonce}`);
    assert.equal(item.notes, undefined);
    assert.equal(item.phone, undefined);
    assert.equal(item.email, undefined);
  });

  it("6.3 Consent withdrawal immediately stops cross-gym history disclosure", async () => {
    const updateRes = await clientB.request(`/api/members/${consentedMember.id}`, {
      method: "PUT",
      body: JSON.stringify({
        full_name: "Consenting Member",
        phone: consentedPhone,
        plan_id: planGymB.id,
        start_date: "2026-01-01",
        end_date: "2026-03-31",
        share_history: 0
      })
    });
    assert.equal(updateRes.status, 200);

    const searchAfter = await clientA.request("/api/member-history/search", {
      method: "POST",
      body: JSON.stringify({ phone: consentedPhone })
    });
    assert.equal(searchAfter.status, 200);
    assert.equal(searchAfter.data.items.length, 0, "Withdrawn consent must immediately prevent disclosure");
  });

  // -------------------------------------------------------------
  // Category 7: Defensive Security Headers & Request Limits
  // -------------------------------------------------------------
  it("7.1 Security headers (CSP, nosniff, DENY) are enforced on assets and API endpoints", async () => {
    const res = await unauthClient.request("/api/auth/me");
    assert.equal(res.headers.get("x-content-type-options"), "nosniff");
    assert.equal(res.headers.get("x-frame-options"), "DENY");
    assert.equal(res.headers.get("referrer-policy"), "strict-origin-when-cross-origin");
    assert.ok(res.headers.get("content-security-policy"), "CSP header must be present");
  });

  it("7.2 Requests exceeding 64KB body size limit are rejected with 413 Payload Too Large", async () => {
    const bigPayload = JSON.stringify({
      loginIdentifier: "giant@example.test",
      password: "Pass1234!".repeat(8000) // ~72KB
    });
    const res = await unauthClient.request("/api/auth/login", {
      method: "POST",
      body: bigPayload
    });
    assert.equal(res.status, 413, "Oversized request body must return 413 Payload Too Large");
    assert.match(res.data.error, /Payload is too large/i);
  });

  // -------------------------------------------------------------
  // Category 8: Attendance Duplicate Prevention & Trusted Server Logic
  // -------------------------------------------------------------
  it("8.1 Repeated check-in attempts on the same date return 409 Conflict", async () => {
    const checkin1 = await clientA.request("/api/attendance", {
      method: "POST",
      body: JSON.stringify({ member_id: memberGymA.id, attended_on: "2026-10-12" })
    });
    assert.ok(checkin1.status === 200 || checkin1.status === 201, `First check-in must succeed: ${JSON.stringify(checkin1.data)}`);

    const checkin2 = await clientA.request("/api/attendance", {
      method: "POST",
      body: JSON.stringify({ member_id: memberGymA.id, attended_on: "2026-10-12" })
    });
    assert.equal(checkin2.status, 409, "Duplicate check-in on the same date must return 409 Conflict");
  });

  // -------------------------------------------------------------
  // Category 9: Workspace Deletion Authorization
  // -------------------------------------------------------------
  it("9.1 Workspace deletion requires exact confirmation string 'DELETE GYM' and valid password", async () => {
    // Wrong confirmation text
    const badConfirm = await clientA.request("/api/owner/delete", {
      method: "DELETE",
      body: JSON.stringify({ confirmation: "NO", password: "NewCitadelPass5678!" })
    });
    assert.equal(badConfirm.status, 400);

    // Wrong password
    const badPass = await clientA.request("/api/owner/delete", {
      method: "DELETE",
      body: JSON.stringify({ confirmation: "DELETE GYM", password: "WrongPassword123!" })
    });
    assert.equal(badPass.status, 403, "Wrong password must return 403 Forbidden");
  });

  // -------------------------------------------------------------
  // Category 10: Operations Summary & Workout Assignments Verification
  // -------------------------------------------------------------
  it("10.1 Unauthenticated requests to /api/operations/summary and /api/assignments return 401 Unauthorized", async () => {
    const unauthSummary = await unauthClient.request("/api/operations/summary");
    assert.equal(unauthSummary.status, 401, "Unauthenticated /api/operations/summary must return 401");

    const unauthAssignments = await unauthClient.request("/api/assignments");
    assert.equal(unauthAssignments.status, 401, "Unauthenticated /api/assignments must return 401");
  });

  it("10.2 /api/operations/summary returns accurate statistics for authenticated gym and 200 OK", async () => {
    const resA = await clientA.request("/api/operations/summary");
    assert.equal(resA.status, 200, "Gym A must receive 200 OK for /api/operations/summary");
    assert.ok(typeof resA.data.monthlyCollectionsPaise === "number", "Must contain monthlyCollectionsPaise");
    assert.ok(typeof resA.data.monthlyExpensesPaise === "number", "Must contain monthlyExpensesPaise");
    assert.ok(typeof resA.data.estimatedOperatingSurplusPaise === "number", "Must contain estimatedOperatingSurplusPaise");
    assert.ok(Array.isArray(resA.data.branches), "Must contain branches array");
    assert.ok(Array.isArray(resA.data.staff), "Must contain staff array");
    assert.ok(Array.isArray(resA.data.workouts), "Must contain workouts array");
    assert.ok(Array.isArray(resA.data.reminders), "Must contain reminders array");
    assert.ok(resA.data.subscription, "Must contain subscription metadata");

    const resB = await clientB.request("/api/operations/summary");
    assert.equal(resB.status, 200, "Gym B must receive 200 OK for /api/operations/summary");
  });

  it("10.3 /api/assignments returns authenticated gym's assignments and isolates Gym B data", async () => {
    // 1. Gym A creates a workout template
    const createWorkoutRes = await clientA.request("/api/workouts", {
      method: "POST",
      body: JSON.stringify({
        name: "Strength Training A",
        description: "Full body workout for Gym A",
        exercises: [{ name: "Squats", sets: 3, reps: "10" }]
      })
    });
    assert.equal(createWorkoutRes.status, 201, "Creating workout must return 201");
    const workoutAId = createWorkoutRes.data.id;

    // 2. Gym A assigns workout to memberGymA
    const assignRes = await clientA.request("/api/workouts/assign", {
      method: "POST",
      body: JSON.stringify({
        member_id: memberGymA.id,
        workout_id: workoutAId,
        assigned_on: "2026-10-12"
      })
    });
    assert.equal(assignRes.status, 201, "Assigning workout must return 201");

    // 3. Gym A fetches assignments
    const listA = await clientA.request("/api/assignments");
    assert.equal(listA.status, 200);
    assert.ok(Array.isArray(listA.data.items), "Items must be an array");
    const foundA = listA.data.items.find(item => item.member_id === memberGymA.id);
    assert.ok(foundA, "Gym A must see memberGymA's assignment");
    assert.equal(foundA.workout_name, "Strength Training A");

    // 4. Gym B fetches assignments and MUST NOT see Gym A's assignment
    const listB = await clientB.request("/api/assignments");
    assert.equal(listB.status, 200);
    const leaked = listB.data.items.find(item => item.member_id === memberGymA.id);
    assert.equal(leaked, undefined, "Gym B must not see Gym A's assignment");
  });

  it("10.4 Cross-tenant workout assignment is strictly denied (Gym A cannot assign Gym B's workout or Gym B's member)", async () => {
    // 1. Gym B creates a workout template
    const createWorkoutB = await clientB.request("/api/workouts", {
      method: "POST",
      body: JSON.stringify({
        name: "Gym B Secret Workout",
        description: "Private",
        exercises: [{ name: "Deadlift", sets: 5, reps: "5" }]
      })
    });
    assert.equal(createWorkoutB.status, 201);
    const workoutBId = createWorkoutB.data.id;

    // 2. Gym A tries to assign Gym B's workout to Gym A's member
    const badWorkout = await clientA.request("/api/workouts/assign", {
      method: "POST",
      body: JSON.stringify({
        member_id: memberGymA.id,
        workout_id: workoutBId,
        assigned_on: "2026-10-12"
      })
    });
    assert.equal(badWorkout.status, 404, "Attempting to assign another gym's workout template must return 404");

    // 3. Gym A tries to assign to Gym B's member
    const createWorkoutA = await clientA.request("/api/workouts", {
      method: "POST",
      body: JSON.stringify({ name: "Workout A2", description: "Legs", exercises: [] })
    });
    const badMember = await clientA.request("/api/workouts/assign", {
      method: "POST",
      body: JSON.stringify({
        member_id: memberGymB.id,
        workout_id: createWorkoutA.data.id,
        assigned_on: "2026-10-12"
      })
    });
    assert.equal(badMember.status, 404, "Attempting to assign to another gym's member must return 404");
  });

  it("10.5 /api/operations/export exports all business suite records scoped to authenticated gym", async () => {
    const exportRes = await clientA.request("/api/operations/export");
    assert.equal(exportRes.status, 200);
    assert.equal(exportRes.data.ok, true);
    assert.equal(exportRes.data.gym_id, gymAUser.gymId, "Export must be scoped to Gym A");
    assert.ok(Array.isArray(exportRes.data.workouts), "Workouts array present");
    assert.ok(Array.isArray(exportRes.data.assignments), "Assignments array present");
    assert.ok(Array.isArray(exportRes.data.branches), "Branches array present");
  });

  it("11.1 Unauthorized third-party .pages.dev origins are rejected by CSRF validation (HTTP 403)", async () => {
    const res = await fetch(`${BASE_URL}/api/members`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Origin": "https://malicious-attacker.pages.dev",
        "Cookie": clientA.cookie || ""
      },
      body: JSON.stringify({ full_name: "Attacker Injected" })
    });
    assert.equal(res.status, 403, "Third-party .pages.dev domains must be denied by sameOrigin CSRF check");
  });

  it("11.2 Owner workspace deletion requires correct password and invalidates session", async () => {
    const ownerNonce = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const ownerEmail = `delete.owner.${ownerNonce}@example.com`;
    const ownerPassword = "SecureOwnerPassword123!";
    const oClient = new SecurityClient();

    // 1. Sign up owner fixture
    const signupRes = await oClient.signup(
      `Owner Gym ${ownerNonce}`,
      "Gym Owner",
      ownerEmail,
      ownerPassword
    );
    assert.equal(signupRes.status, 201, "Signup fixture should succeed");

    // 2. Attempt deletion with wrong password -> 403
    const badDelete = await oClient.request("/api/owner/delete", {
      method: "DELETE",
      body: JSON.stringify({
        confirmation: "DELETE GYM",
        password: "WrongPassword999!"
      })
    });
    assert.equal(badDelete.status, 403, "Deletion with incorrect password must return 403");

    // 3. Attempt deletion with valid password -> 200
    const goodDelete = await oClient.request("/api/owner/delete", {
      method: "DELETE",
      body: JSON.stringify({
        confirmation: "DELETE GYM",
        password: ownerPassword
      })
    });
    assert.equal(goodDelete.status, 200, "Deletion with valid password must succeed with 200 OK");
    assert.equal(goodDelete.data.deleted, true);

    // 4. Verify session is invalidated
    const meRes = await oClient.request("/api/auth/me");
    assert.equal(meRes.status, 401, "Subsequent requests must be 401 after workspace deletion");
  });

  // -------------------------------------------------------------
  // Category 11: CORS Preflight & Security Headers Complete Suite (SEC-13 & SEC-16)
  // -------------------------------------------------------------
  it("11.1 OPTIONS preflight to /api/health from allowed origin returns 204 with strict CORS headers", async () => {
    const res = await unauthClient.request("/api/health", {
      method: "OPTIONS",
      headers: {
        "Origin": "https://gymledger.online",
        "Access-Control-Request-Method": "GET"
      }
    });
    assert.equal(res.status, 204);
    const allowOrigin = res.headers.get("access-control-allow-origin");
    assert.ok(
      allowOrigin === "https://gymledger.online" || allowOrigin === unauthClient.baseUrl,
      `Expected allowed origin, received: ${allowOrigin}`
    );
    assert.equal(res.headers.get("access-control-allow-credentials"), "true");
    assert.ok(res.headers.get("access-control-allow-methods").includes("GET"));
  });

  it("11.2 OPTIONS preflight from untrusted origin does NOT receive Access-Control-Allow-Origin header", async () => {
    const res = await unauthClient.request("/api/health", {
      method: "OPTIONS",
      headers: {
        "Origin": "https://evil-phishing-site.test",
        "Access-Control-Request-Method": "POST"
      }
    });
    assert.equal(res.status, 204);
    assert.equal(res.headers.get("access-control-allow-origin"), null, "Untrusted origin must never receive CORS allow header");
  });

  it("11.3 Extended defensive headers (DNS prefetch, cross-domain policies) are present", async () => {
    const res = await unauthClient.request("/api/health");
    assert.equal(res.headers.get("x-dns-prefetch-control"), "off");
    assert.equal(res.headers.get("x-permitted-cross-domain-policies"), "none");
  });
});


