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

  async createMember(member) {
    return this.request("/api/members", {
      method: "POST",
      body: JSON.stringify(member)
    });
  }
}

describe("GymLedger — Check-Out & Live Members Inside Gym Suite", () => {
  const gymA = new TestClient();
  const gymB = new TestClient();
  let memberA1 = null;
  let memberA2 = null;
  let memberB1 = null;

  it("Setup: Registers Gym A and Gym B workspaces", async () => {
    const randA = Math.floor(Math.random() * 900000 + 100000);
    const resA = await gymA.signup(`Titan Gym ${randA}`, "Owner Titan", `titan_${randA}@example.com`);
    assert.equal(resA.status, 201, "Gym A signup should succeed");

    const randB = Math.floor(Math.random() * 900000 + 100000);
    const resB = await gymB.signup(`Apex Gym ${randB}`, "Owner Apex", `apex_${randB}@example.com`);
    assert.equal(resB.status, 201, "Gym B signup should succeed");

    // Add members to Gym A
    const m1Res = await gymA.createMember({
      full_name: "Rahul Sharma",
      phone: `98765${randA.toString().slice(0, 5)}`,
      start_date: "2026-01-01",
      end_date: "2026-12-31"
    });
    assert.equal(m1Res.status, 201);
    memberA1 = m1Res.data;

    const m2Res = await gymA.createMember({
      full_name: "Vikram Malhotra",
      phone: `98766${randA.toString().slice(0, 5)}`,
      start_date: "2026-01-01",
      end_date: "2026-12-31"
    });
    assert.equal(m2Res.status, 201);
    memberA2 = m2Res.data;

    // Add member to Gym B
    const mBRes = await gymB.createMember({
      full_name: "Ananya Roy",
      phone: `98767${randB.toString().slice(0, 5)}`,
      start_date: "2026-01-01",
      end_date: "2026-12-31"
    });
    assert.equal(mBRes.status, 201);
    memberB1 = mBRes.data;
  });

  it("1. Initially, live count is 0 for both gyms", async () => {
    const resA = await gymA.request("/api/live-count");
    assert.equal(resA.status, 200);
    assert.equal(resA.data.count, 0);
    assert.deepEqual(resA.data.members, []);

    const resB = await gymB.request("/api/live-count");
    assert.equal(resB.status, 200);
    assert.equal(resB.data.count, 0);
  });

  it("2. Check-in records open visit and increases live count to 1", async () => {
    const checkinRes = await gymA.request("/api/check-in/confirm", {
      method: "POST",
      body: JSON.stringify({ memberId: memberA1.id })
    });
    assert.equal(checkinRes.status, 201, "Check-in should succeed");
    assert.equal(checkinRes.data.ok, true);
    assert.equal(checkinRes.data.fullName, "Rahul Sharma");

    // Verify GET /api/live-count
    const liveRes = await gymA.request("/api/live-count");
    assert.equal(liveRes.status, 200);
    assert.equal(liveRes.data.count, 1, "Live count should now be 1");
    assert.equal(liveRes.data.members.length, 1);
    assert.equal(liveRes.data.members[0].memberId, memberA1.id);
    assert.equal(liveRes.data.members[0].fullName, "Rahul Sharma");

    // Verify GET /live-count alias
    const aliasRes = await gymA.request("/live-count");
    assert.equal(aliasRes.status, 200);
    assert.equal(aliasRes.data.count, 1);

    // Verify Gym B live count is still 0 (tenant isolation)
    const liveB = await gymB.request("/api/live-count");
    assert.equal(liveB.data.count, 0, "Gym B should see 0 live members");
  });

  it("3. Duplicate check-in is blocked while member has an open visit", async () => {
    const dupRes = await gymA.request("/api/check-in/confirm", {
      method: "POST",
      body: JSON.stringify({ memberId: memberA1.id })
    });
    assert.equal(dupRes.status, 409, "Duplicate checkin must return 409");
    assert.equal(dupRes.data.duplicate, true);
    assert.equal(dupRes.data.hasOpenVisit, true);
    assert.ok(dupRes.data.error.includes("already checked in"));
  });

  it("4. Second member checks in -> Live count becomes 2", async () => {
    const checkin2 = await gymA.request("/api/check-in/confirm", {
      method: "POST",
      body: JSON.stringify({ memberId: memberA2.id })
    });
    assert.equal(checkin2.status, 201);

    const liveRes = await gymA.request("/api/live-count");
    assert.equal(liveRes.status, 200);
    assert.equal(liveRes.data.count, 2, "Live count should now be 2");
  });

  it("5. Check-Out endpoint records checkout and decrements live count", async () => {
    // Check out Rahul Sharma via POST /api/checkout
    const checkoutRes = await gymA.request("/api/checkout", {
      method: "POST",
      body: JSON.stringify({ memberId: memberA1.id })
    });
    assert.equal(checkoutRes.status, 200);
    assert.equal(checkoutRes.data.ok, true);
    assert.ok(checkoutRes.data.checkOutTime, "Check-out time must be populated");
    assert.equal(checkoutRes.data.liveCount, 1, "Remaining inside should be 1");

    // Verify GET /api/live-count now returns 1 (Vikram Malhotra remaining)
    const liveRes = await gymA.request("/api/live-count");
    assert.equal(liveRes.data.count, 1);
    assert.equal(liveRes.data.members[0].memberId, memberA2.id);
  });

  it("6. Checking out a member who is already checked out returns friendly 404 error", async () => {
    const checkoutAgain = await gymA.request("/api/checkout", {
      method: "POST",
      body: JSON.stringify({ memberId: memberA1.id })
    });
    assert.equal(checkoutAgain.status, 404);
    assert.equal(checkoutAgain.data.noOpenVisit, true);
    assert.ok(checkoutAgain.data.error.includes("No active check-in visit found"));
  });

  it("7. Owner manual checkout via attendanceId from live list", async () => {
    // Get Vikram's attendanceId from live-count
    const liveRes = await gymA.request("/api/live-count");
    const vikram = liveRes.data.members[0];
    assert.ok(vikram.attendanceId);

    // Owner checks out via attendanceId
    const ownerCheckout = await gymA.request("/checkout", {
      method: "POST",
      body: JSON.stringify({ attendanceId: vikram.attendanceId })
    });
    assert.equal(ownerCheckout.status, 200);
    assert.equal(ownerCheckout.data.ok, true);
    assert.equal(ownerCheckout.data.liveCount, 0);

    // Live count is now 0
    const finalLive = await gymA.request("/api/live-count");
    assert.equal(finalLive.data.count, 0);
  });

  it("8. Strict Multi-Tenant Isolation: Gym B cannot check out Gym A's visits", async () => {
    // Check in member A1 again for fresh test if possible or check member B
    const checkinB = await gymB.request("/api/check-in/confirm", {
      method: "POST",
      body: JSON.stringify({ memberId: memberB1.id })
    });
    assert.equal(checkinB.status, 201);

    // Gym A attempts to checkout Gym B's member
    const crossRes = await gymA.request("/api/checkout", {
      method: "POST",
      body: JSON.stringify({ memberId: memberB1.id })
    });
    assert.equal(crossRes.status, 404, "Gym A must not be able to checkout Gym B member");

    // Gym B's live count remains intact
    const liveB = await gymB.request("/api/live-count");
    assert.equal(liveB.data.count, 1);
  });
});
