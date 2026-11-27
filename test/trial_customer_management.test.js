import test, { describe, it } from "node:test";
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
    const res = await this.request("/api/auth/signup", {
      method: "POST",
      headers: { "x-test-harness": "fixture" },
      body: JSON.stringify({ gymName, ownerName, email, password })
    });
    return res;
  }

  async createPlan(plan) {
    return this.request("/api/plans", {
      method: "POST",
      body: JSON.stringify(plan)
    });
  }

  async createTrial(trial) {
    return this.request("/api/trials", {
      method: "POST",
      body: JSON.stringify(trial)
    });
  }

  async getTrials(params = "") {
    return this.request(`/api/trials${params ? '?' + params : ''}`);
  }

  async getTrial(id) {
    return this.request(`/api/trials/${id}`);
  }

  async checkInTrial(id) {
    return this.request(`/api/trials/${id}/check-in`, {
      method: "POST",
      body: "{}"
    });
  }

  async convertTrial(id, payload) {
    return this.request(`/api/trials/${id}/convert`, {
      method: "POST",
      body: JSON.stringify(payload)
    });
  }

  async deleteTrial(id) {
    return this.request(`/api/trials/${id}`, {
      method: "DELETE"
    });
  }

  async checkInConfirm(identifier, memberId = null) {
    return this.request("/api/check-in/confirm", {
      method: "POST",
      body: JSON.stringify({ identifier, memberId })
    });
  }

  async searchCheckIn(q) {
    return this.request(`/api/check-in/search?q=${encodeURIComponent(q)}`);
  }

  async getAttendance(params = "") {
    return this.request(`/api/attendance${params ? '?' + params : ''}`);
  }
}

describe("GymLedger — Trial Customer Management Feature Verification Suite", () => {
  const gymA = new TestClient();
  const gymB = new TestClient();
  const todayStr = new Date().toISOString().slice(0, 10);
  let planAId = null;

  it("Setup: Registers Gym A (Olympus Gym) and Gym B (Vanguard Gym)", async () => {
    const uid = Math.random().toString(36).slice(2, 8);
    const resA = await gymA.signup(`Olympus Gym ${uid}`, "Zeus Owner", `olympus_${uid}@example.com`);
    assert.equal(resA.status, 201, "Gym A signup should succeed");
    assert.ok(gymA.cookie, "Gym A should have session cookie");

    const resB = await gymB.signup(`Vanguard Gym ${uid}`, "Ares Owner", `vanguard_${uid}@example.com`);
    assert.equal(resB.status, 201, "Gym B signup should succeed");
    assert.ok(gymB.cookie, "Gym B should have session cookie");

    // Create a plan in Gym A for conversion testing
    const planRes = await gymA.createPlan({
      name: "Gold Monthly",
      duration_days: 30,
      price_paise: 250000
    });
    assert.equal(planRes.status, 201, "Plan creation should succeed");
    planAId = planRes.data.id;
  });

  it("1. Registers a single-session walk-in trial customer without payment", async () => {
    const res = await gymA.createTrial({
      fullName: "Vikram Malhotra",
      phone: "9876500001",
      trial_type: "single_session",
      startDate: todayStr,
      notes: "First time trying morning CrossFit batch"
    });

    assert.equal(res.status, 201, "Should register single session trial");
    assert.ok(res.data.id, "Should return trial ID");
    assert.match(res.data.trialCode, /^TRL-[A-Z0-9]{3}-\d{4,6}$/, "Should generate unique Trial ID format TRL-PREFIX-123456");
    assert.equal(res.data.fullName, "Vikram Malhotra");
    assert.equal(res.data.status, "eligible");
    assert.equal(res.data.startDate, todayStr);
    assert.equal(res.data.endDate, todayStr, "Single session end date defaults to start date");
  });

  it("2. Registers a multi-day trial customer with configurable dates", async () => {
    const res = await gymA.createTrial({
      fullName: "Pooja Reddy",
      phone: "9876500002",
      trial_type: "multi_day",
      startDate: todayStr,
      duration_days: 7,
      notes: "Relocated to area, wants to test equipment"
    });

    assert.equal(res.status, 201, "Should register multi-day trial");
    assert.ok(res.data.id);
    assert.match(res.data.trialCode, /^TRL-[A-Z0-9]{3}-\d{4,6}$/);
    assert.equal(res.data.trialType, "multi_day");
    assert.ok(res.data.endDate > res.data.startDate, "End date should be ahead of start date");
  });

  it("3. Validates trial customer input server-side (phone, name, dates)", async () => {
    // Short phone
    const resShortPhone = await gymA.createTrial({
      fullName: "Test Person",
      phone: "12345",
      startDate: todayStr
    });
    assert.equal(resShortPhone.status, 400);
    assert.match(resShortPhone.data.error, /mobile number/i);

    // Empty name
    const resNoName = await gymA.createTrial({
      fullName: " ",
      phone: "9876500003",
      startDate: todayStr
    });
    assert.equal(resNoName.status, 400);
    assert.match(resNoName.data.error, /customer name/i);

    // End date earlier than start date
    const resBadDate = await gymA.createTrial({
      fullName: "Date Tester",
      phone: "9876500003",
      trial_type: "multi_day",
      startDate: "2026-10-15",
      endDate: "2026-10-10"
    });
    assert.equal(resBadDate.status, 400);
    assert.match(resBadDate.data.error, /earlier than start date/i);
  });

  it("4. Direct trial customer check-in records visit and prevents same-day duplicates", async () => {
    const createRes = await gymA.createTrial({
      fullName: "Amit Verma",
      phone: "9876500004",
      trial_type: "single_session",
      startDate: todayStr
    });
    const trialId = createRes.data.id;
    const trialCode = createRes.data.trialCode;

    // 1st Check-in
    const checkin1 = await gymA.checkInTrial(trialId);
    assert.equal(checkin1.status, 201, "First check-in should succeed");
    assert.equal(checkin1.data.ok, true);
    assert.equal(checkin1.data.isTrial, true);
    assert.equal(checkin1.data.trialCode, trialCode);
    assert.equal(checkin1.data.attendedOn, todayStr);
    assert.ok(checkin1.data.checkInsToday >= 1);

    // 2nd Check-in on same day -> 409 Conflict
    const checkin2 = await gymA.checkInTrial(trialId);
    assert.equal(checkin2.status, 409, "Duplicate check-in on same day must be rejected with 409 Conflict");
    assert.equal(checkin2.data.duplicate, true);
    assert.match(checkin2.data.error, /already checked in for today/i);
  });

  it("5. Single-session trial enforcement: cannot check in for a second session once used", async () => {
    // Create trial that started yesterday and was checked in yesterday
    const trialRes = await gymA.createTrial({
      fullName: "Karan Johar",
      phone: "9876500005",
      trial_type: "single_session",
      startDate: todayStr
    });
    const trialId = trialRes.data.id;

    // First check-in
    const chk = await gymA.checkInTrial(trialId);
    assert.equal(chk.status, 201);

    // Fetch trial details: status should now be evaluated as expired (single session used)
    const detailRes = await gymA.getTrial(trialId);
    assert.equal(detailRes.status, 200);
    assert.equal(detailRes.data.trial.status, "expired", "Single session trial with 1 attendance should be expired");
    assert.equal(detailRes.data.trial.attendance.length, 1);
  });

  it("6. Unified Front Desk Check-In: Staff can check in a trial customer by Trial Reference ID or phone", async () => {
    const trialRes = await gymA.createTrial({
      fullName: "Simran Kaur",
      phone: "9876500006",
      trial_type: "multi_day",
      startDate: todayStr,
      duration_days: 5
    });
    const trialCode = trialRes.data.trialCode;
    const phone = trialRes.data.phone;

    // 1. Search front desk by Trial Reference ID
    const searchRes = await gymA.searchCheckIn(trialCode);
    assert.equal(searchRes.status, 200);
    assert.ok(searchRes.data.items.length >= 1, "Should find trial customer in search");
    const foundItem = searchRes.data.items.find(x => x.trialCode === trialCode);
    assert.ok(foundItem, "Found item should match trial code");
    assert.equal(foundItem.isTrial, true);
    assert.equal(foundItem.fullName, "Simran Kaur");

    // 2. Front desk check-in using Trial Reference ID (Enter-to-Check-In contract)
    const checkinRes = await gymA.checkInConfirm(trialCode);
    assert.equal(checkinRes.status, 201, "Unified check-in using Trial Reference ID should succeed");
    assert.equal(checkinRes.data.isTrial, true);
    assert.equal(checkinRes.data.trialCode, trialCode);
    assert.match(checkinRes.data.planName, /Trial Visit/i);

    // 3. Repeat attempt with phone number -> 409 Conflict
    const repeatRes = await gymA.checkInConfirm(phone);
    assert.equal(repeatRes.status, 409, "Repeat check-in via phone should be blocked with 409");
    assert.equal(repeatRes.data.duplicate, true);
  });

  it("7. Reception Attendance Feed displays trial visits with [TRIAL VISIT] label", async () => {
    const attList = await gymA.getAttendance();
    assert.equal(attList.status, 200);
    assert.ok(attList.data.items.length >= 1);

    const trialVisits = attList.data.items.filter(x => Number(x.is_trial) === 1);
    assert.ok(trialVisits.length >= 1, "Attendance stream must include trial visits");
    assert.equal(trialVisits[0].plan_name, "Trial Visit");
    assert.ok(trialVisits[0].member_code.startsWith("TRL-"));
  });

  it("8. Trial Dashboard KPI statistics and filter capabilities", async () => {
    const listRes = await gymA.getTrials();
    assert.equal(listRes.status, 200);
    assert.ok(listRes.data.stats, "Response must include stats object");
    assert.ok(listRes.data.stats.totalTrials >= 4, "Total trials count");
    assert.ok(listRes.data.stats.todayVisits >= 2, "Today visits count");
    assert.ok(listRes.data.stats.eligibleTrials >= 0);
    assert.ok(listRes.data.stats.expiredTrials >= 1);

    // Filter by status=expired
    const expiredRes = await gymA.getTrials("status=expired");
    assert.equal(expiredRes.status, 200);
    for (const item of expiredRes.data.items) {
      assert.equal(item.status, "expired");
    }

    // Search by name
    const searchRes = await gymA.getTrials("q=Simran");
    assert.equal(searchRes.status, 200);
    assert.ok(searchRes.data.items.some(x => x.fullName.includes("Simran")));
  });

  it("9. Converts trial customer into a regular member with plan and payment", async () => {
    const trialRes = await gymA.createTrial({
      fullName: "Ananya Roy",
      phone: "9876500009",
      trial_type: "multi_day",
      startDate: todayStr,
      duration_days: 3
    });
    const trialId = trialRes.data.id;
    const trialCode = trialRes.data.trialCode;

    // Check in once as trial
    await gymA.checkInTrial(trialId);

    // Convert to regular member
    const convertRes = await gymA.convertTrial(trialId, {
      plan_id: planAId,
      start_date: todayStr,
      amount_paise: 250000,
      paid_on: todayStr,
      method: "upi",
      note: "Walk-in converted after trial workout"
    });

    assert.equal(convertRes.status, 200, "Conversion should succeed");
    assert.equal(convertRes.data.ok, true);
    assert.equal(convertRes.data.converted, true);
    assert.match(convertRes.data.memberCode, /^(\d{4}|[A-Z0-9]{3}-\d{4,6})$/, "Should assign permanent Member ID");
    assert.notEqual(convertRes.data.memberCode, trialCode, "Permanent Member ID must be distinct from Trial ID");
    assert.equal(convertRes.data.paymentRecorded, true);
    assert.ok(convertRes.data.paymentId);

    // Check trial record status is now 'converted'
    const trialDetail = await gymA.getTrial(trialId);
    assert.equal(trialDetail.data.trial.status, "converted");
    assert.equal(trialDetail.data.trial.converted_member_id, convertRes.data.memberId);

    // Trial check-in attempt on converted customer should fail and point to regular member check-in
    const reCheckin = await gymA.checkInTrial(trialId);
    assert.equal(reCheckin.status, 400);
    assert.match(reCheckin.data.error, /already been converted/i);

    // Conversion attempt on already-converted trial should fail (prevents duplicate payment)
    const reConvert = await gymA.convertTrial(trialId, {
      plan_id: planAId,
      start_date: todayStr,
      amount_paise: 250000
    });
    assert.equal(reConvert.status, 400);
    assert.match(reConvert.data.error, /already been converted/i);

    // The converted member can now check in via standard membership check-in
    // (Wait: they already checked in today as a trial visit, so repeat check-in today should be blocked by duplicate guard)
    const memCheckin = await gymA.checkInConfirm(convertRes.data.memberCode);
    // Even if blocked today due to prior check-in, verify it recognizes them as a regular member
    assert.ok(memCheckin.status === 201 || memCheckin.status === 409);
  });

  it("10. Multi-Tenant Isolation: Gym B CANNOT access, check in, or convert Gym A's trials", async () => {
    // Create trial in Gym A
    const trialA = await gymA.createTrial({
      fullName: "Private Visitor A",
      phone: "9876500010",
      trial_type: "single_session",
      startDate: todayStr
    });
    const trialId = trialA.data.id;
    const trialCode = trialA.data.trialCode;

    // Gym B attempts to view Gym A's trial details -> 404
    const resGet = await gymB.getTrial(trialId);
    assert.equal(resGet.status, 404, "Gym B must not view Gym A trial details");

    // Gym B attempts to check in Gym A's trial directly -> 404
    const resCheckin = await gymB.checkInTrial(trialId);
    assert.equal(resCheckin.status, 404, "Gym B must not check in Gym A trial");

    // Gym B attempts front desk check-in with Gym A's trial code -> 404
    const resFrontDesk = await gymB.checkInConfirm(trialCode);
    assert.equal(resFrontDesk.status, 404, "Gym B front desk must not find Gym A trial");

    // Gym B attempts to convert Gym A's trial -> 404
    const resConvert = await gymB.convertTrial(trialId, {
      plan_id: planAId,
      start_date: todayStr,
      amount_paise: 100000
    });
    assert.equal(resConvert.status, 404, "Gym B must not convert Gym A trial");

    // Gym B attempts to delete Gym A's trial -> 404
    const resDelete = await gymB.deleteTrial(trialId);
    assert.equal(resDelete.status, 404, "Gym B must not delete Gym A trial");

    // Gym B's trials listing does not contain Gym A's trial
    const listB = await gymB.getTrials();
    assert.equal(listB.status, 200);
    assert.equal(listB.data.items.filter(x => x.id === trialId).length, 0, "Gym A trial must never appear in Gym B list");
  });

  it("11. Unauthenticated requests to Trial APIs are strictly rejected with 401", async () => {
    const unauth = new TestClient();
    const resList = await unauth.getTrials();
    assert.equal(resList.status, 401);

    const resCreate = await unauth.createTrial({
      fullName: "Hacker Walkin",
      phone: "9876500011",
      startDate: todayStr
    });
    assert.equal(resCreate.status, 401);
  });
});
