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

  async updateMember(id, member) {
    return this.request(`/api/members/${id}`, {
      method: "PUT",
      body: JSON.stringify(member)
    });
  }

  async getMember(id) {
    return this.request(`/api/members/${id}`, {
      method: "GET"
    });
  }

  async getMembers(params = "") {
    return this.request(`/api/members${params ? (params.startsWith("?") ? params : `?${params}`) : ""}`, {
      method: "GET"
    });
  }

  async updateMemberStatus(id, status) {
    return this.request(`/api/members/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status })
    });
  }

  async createPayment(payment) {
    return this.request("/api/payments", {
      method: "POST",
      body: JSON.stringify(payment)
    });
  }

  async checkInMember(identifier) {
    return this.request("/api/check-in/confirm", {
      method: "POST",
      body: JSON.stringify({ identifier })
    });
  }

  async createTrial(trial) {
    return this.request("/api/trials", {
      method: "POST",
      body: JSON.stringify(trial)
    });
  }

  async convertTrial(trialId, memberData) {
    return this.request(`/api/trials/${trialId}/convert`, {
      method: "POST",
      body: JSON.stringify(memberData)
    });
  }
}

describe("Feature 1: Member Residential Address & Feature 2: All Members Directory", () => {
  const ts = Date.now();
  const gym1 = new TestClient();
  const gym2 = new TestClient();
  let plan1Id = null;
  let memberWithAddressId = null;
  let memberWithAddressCode = null;
  let memberWithoutAddressId = null;
  let memberWithoutAddressCode = null;

  it("Step 0: Setup isolated test gyms", async () => {
    const res1 = await gym1.signup(`Titan Gym ${ts}`, "Vikram Malhotra", `titan_${ts}@example.com`);
    assert.equal(res1.status, 201, "Gym 1 signup should succeed");

    const res2 = await gym2.signup(`Apex Fitness ${ts}`, "Karan Singhania", `apex_${ts}@example.com`);
    assert.equal(res2.status, 201, "Gym 2 signup should succeed");

    const planRes = await gym1.createPlan({
      name: "Gold Annual 12M",
      duration_days: 365,
      price_paise: 1500000
    });
    assert.equal(planRes.status, 201, "Plan creation should succeed");
    plan1Id = planRes.data.id;
  });

  it("Test 1: Register a member with a complete residential address", async () => {
    const fullAddress = {
      full_name: "Aarav Sharma",
      phone: `98765${String(ts).slice(-5)}`,
      email: `aarav_${ts}@example.com`,
      plan_id: plan1Id,
      status: "active",
      start_date: "2026-01-01",
      end_date: "2027-01-01",
      address_line1: "Flat 502, Green Valley Apartments",
      address_line2: "Opposite Sector 15 Community Center",
      street_locality: "Golf Course Extension Road",
      city: "Gurugram",
      state: "Haryana",
      pincode: "122018",
      country: "India",
      notes: "Vegetarian athlete, prefers morning cardio"
    };

    const res = await gym1.createMember(fullAddress);
    assert.equal(res.status, 201, "Member creation with full residential address should succeed");
    assert.ok(res.data.id, "Member should have generated ID");
    assert.ok(res.data.member_code, "Member should have generated permanent Member ID");
    assert.match(res.data.member_code, /^(?:[A-Z0-9]{3,4}-\d{4,6}|\d{4})$/, "Member ID format should match ABC-123456 or 4-digit 0001");

    memberWithAddressId = res.data.id;
    memberWithAddressCode = res.data.member_code;

    // Verify retrieval of saved address
    const getRes = await gym1.getMember(memberWithAddressId);
    assert.equal(getRes.status, 200);
    const m = getRes.data;
    assert.equal(m.address_line1, fullAddress.address_line1);
    assert.equal(m.address_line2, fullAddress.address_line2);
    assert.equal(m.street_locality, fullAddress.street_locality);
    assert.equal(m.city, fullAddress.city);
    assert.equal(m.state, fullAddress.state);
    assert.equal(m.pincode, fullAddress.pincode);
    assert.equal(m.country, fullAddress.country);
  });

  it("Test 2: Register a member without an address (optional address fields)", async () => {
    const noAddressMember = {
      full_name: "Pooja Verma",
      phone: `91234${String(ts).slice(-5)}`,
      email: `pooja_${ts}@example.com`,
      plan_id: plan1Id,
      status: "active",
      start_date: "2026-02-01",
      end_date: "2027-08-01"
      // address fields intentionally omitted
    };

    const res = await gym1.createMember(noAddressMember);
    assert.equal(res.status, 201, "Member creation without address fields must succeed");
    assert.ok(res.data.id);
    assert.ok(res.data.member_code);

    memberWithoutAddressId = res.data.id;
    memberWithoutAddressCode = res.data.member_code;

    const getRes = await gym1.getMember(memberWithoutAddressId);
    assert.equal(getRes.status, 200);
    assert.equal(getRes.data.address_line1, null);
    assert.equal(getRes.data.city, null);
    assert.equal(getRes.data.pincode, null);
  });

  it("Test 3: Edit an address and verify it persists after update and refetch", async () => {
    const updatePayload = {
      full_name: "Aarav Sharma Updated",
      phone: `98765${String(ts).slice(-5)}`,
      address_line1: "Penthouse 1204, Sky Residency",
      address_line2: "Phase 2, Club Drive",
      street_locality: "Cyber City Ext",
      city: "Gurugram",
      state: "Haryana",
      pincode: "122002",
      country: "India"
    };

    const putRes = await gym1.updateMember(memberWithAddressId, updatePayload);
    assert.equal(putRes.status, 200, "Address update should succeed");

    const getRes = await gym1.getMember(memberWithAddressId);
    assert.equal(getRes.status, 200);
    assert.equal(getRes.data.address_line1, "Penthouse 1204, Sky Residency");
    assert.equal(getRes.data.address_line2, "Phase 2, Club Drive");
    assert.equal(getRes.data.pincode, "122002");
    assert.equal(getRes.data.full_name, "Aarav Sharma Updated");
  });

  it("Test 4: Open an older member record with no saved address gracefully", async () => {
    const getRes = await gym1.getMember(memberWithoutAddressId);
    assert.equal(getRes.status, 200);
    assert.equal(getRes.data.full_name, "Pooja Verma");
    assert.equal(getRes.data.address_line1, null);
    assert.equal(getRes.data.address_line2, null);
    assert.equal(getRes.data.city, null);
    assert.equal(getRes.data.state, null);
    assert.equal(getRes.data.pincode, null);
    // Should still return complete membership details
    assert.ok(getRes.data.member_code);
    assert.equal(getRes.data.status, "active");
  });

  it("Test 5: Confirm all gym members appear in the All Members directory with KPI counts", async () => {
    const dirRes = await gym1.getMembers();
    assert.equal(dirRes.status, 200);
    assert.ok(Array.isArray(dirRes.data.items), "Items must be an array");
    assert.ok(dirRes.data.total >= 2, "Total members should be at least 2");
    assert.ok(dirRes.data.stats, "Response must include stats breakdown");
    assert.equal(dirRes.data.stats.total, dirRes.data.total);
    assert.ok(dirRes.data.stats.active >= 2);

    const foundAarav = dirRes.data.items.find(m => m.id === memberWithAddressId);
    const foundPooja = dirRes.data.items.find(m => m.id === memberWithoutAddressId);
    assert.ok(foundAarav, "Member with address should appear in directory");
    assert.ok(foundPooja, "Member without address should appear in directory");

    // Privacy requirement: main table list should not include complete street address lines
    assert.equal(foundAarav.address_line1, undefined, "Main directory row should protect full address line 1");
    assert.equal(foundAarav.city, "Gurugram", "Main directory row should include city/locality");
  });

  it("Test 6: Verify backend search, filters, sorting, and pagination", async () => {
    // 6a. Search by Name
    const searchName = await gym1.getMembers("q=Aarav");
    assert.equal(searchName.status, 200);
    assert.ok(searchName.data.items.some(m => m.id === memberWithAddressId));
    assert.ok(!searchName.data.items.some(m => m.id === memberWithoutAddressId));

    // 6b. Search by Member Code
    const searchCode = await gym1.getMembers(`q=${memberWithoutAddressCode}`);
    assert.equal(searchCode.status, 200);
    assert.equal(searchCode.data.items.length, 1);
    assert.equal(searchCode.data.items[0].id, memberWithoutAddressId);

    // 6c. Filter by Status
    const filterActive = await gym1.getMembers("status=active");
    assert.equal(filterActive.status, 200);
    assert.ok(filterActive.data.items.length >= 2);

    const filterExpired = await gym1.getMembers("status=expired");
    assert.equal(filterExpired.status, 200);
    assert.equal(filterExpired.data.items.length, 0);

    // 6d. Sort by name
    const sortName = await gym1.getMembers("sortBy=full_name&sortOrder=asc");
    assert.equal(sortName.status, 200);
    assert.ok(sortName.data.items.length >= 2);
    assert.equal(sortName.data.items[0].full_name, "Aarav Sharma Updated");

    // 6e. Pagination
    const page1 = await gym1.getMembers("limit=1&page=1");
    assert.equal(page1.status, 200);
    assert.equal(page1.data.items.length, 1);
    assert.equal(page1.data.page, 1);
    assert.equal(page1.data.limit, 1);
    assert.ok(page1.data.totalPages >= 2);

    const page2 = await gym1.getMembers("limit=1&page=2");
    assert.equal(page2.status, 200);
    assert.equal(page2.data.items.length, 1);
    assert.notEqual(page1.data.items[0].id, page2.data.items[0].id, "Page 2 should return a different item");
  });

  it("Test 7: Complete member profile contains personal info, address, attendance, payments, and dues", async () => {
    // Record a payment for Aarav
    const payRes = await gym1.createPayment({
      member_id: memberWithAddressId,
      amount_paise: 1500000,
      method: "upi",
      paid_on: "2026-01-02",
      note: "Annual fee via Google Pay"
    });
    assert.equal(payRes.status, 201);

    // Record check-in attendance
    const checkinRes = await gym1.checkInMember(memberWithAddressCode);
    assert.ok([200, 201].includes(checkinRes.status), "Check-in should return 200 or 201");

    // Fetch full member profile
    const profileRes = await gym1.getMember(memberWithAddressId);
    assert.equal(profileRes.status, 200);
    const p = profileRes.data;

    // Check personal info & full residential address
    assert.equal(p.full_name, "Aarav Sharma Updated");
    assert.equal(p.member_code, memberWithAddressCode);
    assert.equal(p.address_line1, "Penthouse 1204, Sky Residency");
    assert.equal(p.address_line2, "Phase 2, Club Drive");
    assert.equal(p.street_locality, "Cyber City Ext");
    assert.equal(p.city, "Gurugram");
    assert.equal(p.pincode, "122002");

    // Check attendance history
    assert.ok(Array.isArray(p.recentAttendance));
    assert.ok(p.recentAttendance.length >= 1, "Profile must include recent attendance logs");

    // Check payment history
    assert.ok(Array.isArray(p.recentPayments));
    assert.ok(p.recentPayments.length >= 1, "Profile must include recent payment logs");
    assert.equal(p.recentPayments[0].amount_paise, 1500000);
  });

  it("Test 8: Partial updates and address updates do not overwrite other member fields", async () => {
    // Update only address without touching phone, notes, or plan
    const updateRes = await gym1.updateMember(memberWithAddressId, {
      address_line1: "Villa 18, Palm Meadows",
      city: "Bengaluru",
      state: "Karnataka",
      pincode: "560066"
    });
    assert.equal(updateRes.status, 200);

    const refetch = await gym1.getMember(memberWithAddressId);
    assert.equal(refetch.status, 200);
    // Address updated
    assert.equal(refetch.data.address_line1, "Villa 18, Palm Meadows");
    assert.equal(refetch.data.city, "Bengaluru");
    assert.equal(refetch.data.pincode, "560066");
    // Other fields strictly preserved
    assert.equal(refetch.data.full_name, "Aarav Sharma Updated");
    assert.equal(refetch.data.member_code, memberWithAddressCode);
    assert.equal(refetch.data.phone, `98765${String(ts).slice(-5)}`);
    assert.equal(refetch.data.notes, "Vegetarian athlete, prefers morning cardio");
  });

  it("Test 9: Cross-tenant isolation - Gym 2 cannot access Gym 1 member records or addresses", async () => {
    // Gym 2 tries to GET Gym 1's member
    const crossGet = await gym2.getMember(memberWithAddressId);
    assert.equal(crossGet.status, 404, "Gym 2 must not be able to read Gym 1 member details");

    // Gym 2 tries to PUT Gym 1's member
    const crossPut = await gym2.updateMember(memberWithAddressId, {
      full_name: "Hacked Member",
      address_line1: "Malicious Address"
    });
    assert.equal(crossPut.status, 404, "Gym 2 must not be able to update Gym 1 member details");

    // Gym 2's member directory must not list Gym 1's members
    const gym2Dir = await gym2.getMembers();
    assert.equal(gym2Dir.status, 200);
    assert.ok(!gym2Dir.data.items.some(m => m.id === memberWithAddressId));
    assert.ok(!gym2Dir.data.items.some(m => m.id === memberWithoutAddressId));
  });

  it("Test 10: Unauthorized users cannot access private member APIs", async () => {
    const unauthClient = new TestClient();

    const getRes = await unauthClient.getMember(memberWithAddressId);
    assert.equal(getRes.status, 401, "Unauthenticated access to member profile must return 401");

    const listRes = await unauthClient.getMembers();
    assert.equal(listRes.status, 401, "Unauthenticated access to member directory must return 401");

    const postRes = await unauthClient.createMember({ full_name: "Intruder" });
    assert.equal(postRes.status, 401, "Unauthenticated member creation must return 401");
  });

  it("Test 11: Member status toggle (Active <-> Paused) endpoint works", async () => {
    const pauseRes = await gym1.updateMemberStatus(memberWithAddressId, "paused");
    assert.equal(pauseRes.status, 200);
    assert.equal(pauseRes.data.status, "paused");

    const pausedCheck = await gym1.getMember(memberWithAddressId);
    assert.equal(pausedCheck.data.status, "paused");

    const resumeRes = await gym1.updateMemberStatus(memberWithAddressId, "active");
    assert.equal(resumeRes.status, 200);
    assert.equal(resumeRes.data.status, "active");

    const activeCheck = await gym1.getMember(memberWithAddressId);
    assert.equal(activeCheck.data.status, "active");
  });

  it("Test 12: Trial customer conversion creates member with complete isolation and relationship", async () => {
    const trialRes = await gym1.createTrial({
      customer_name: "Siddharth Roy",
      phone: `99887${String(ts).slice(-5)}`,
      trial_type: "multi_day",
      start_date: "2026-03-01",
      end_date: "2026-03-07",
      notes: "Interested in HIIT classes"
    });
    assert.equal(trialRes.status, 201);
    const trialId = trialRes.data.id;

    const convertRes = await gym1.convertTrial(trialId, {
      plan_id: plan1Id,
      start_date: "2026-03-08",
      end_date: "2027-03-08",
      address_line1: "Flat 204, Riverview Homes",
      city: "Kolkata",
      state: "West Bengal",
      pincode: "700001",
      country: "India"
    });
    assert.ok([200, 201].includes(convertRes.status), "Trial convert should return 200 or 201");
    const convertedMemberId = convertRes.data.memberId;
    assert.ok(convertedMemberId);

    // Profile of converted member should show trial customer origin
    const convProfile = await gym1.getMember(convertedMemberId);
    assert.equal(convProfile.status, 200);
    assert.equal(convProfile.data.city, "Kolkata");
    assert.equal(convProfile.data.pincode, "700001");
    assert.ok(convProfile.data.trial, "Converted member profile should include trial relationship");
    assert.equal(convProfile.data.trial.id, trialId);
  });
});
