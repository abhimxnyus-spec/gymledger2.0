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

  async deleteMember(memberId) {
    return this.request(`/api/members/${memberId}`, {
      method: "DELETE"
    });
  }

  async getNextNumber() {
    return this.request("/api/members/next-number");
  }

  async quickCheckinSearch(query) {
    return this.request(`/api/check-in/search?q=${encodeURIComponent(query)}`);
  }

  async confirmCheckin(payload) {
    return this.request("/api/check-in/confirm", {
      method: "POST",
      body: JSON.stringify(payload)
    });
  }
}

describe("GymLedger — 4-Digit Gym Member ID (0001-9999) Test Suite", () => {
  const nonce = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const clientA = new TestClient();
  const clientB = new TestClient();

  let gymAUser = null;
  let gymBUser = null;

  it("Setup: Registers Gym A and Gym B", async () => {
    const resA = await clientA.signup(`Alpha Gym ${nonce}`, "Alice Owner", `alice_${nonce}@alphagym.com`);
    assert.equal(resA.status, 201, `Gym A signup failed: ${JSON.stringify(resA.data)}`);
    gymAUser = resA.data.user;

    const resB = await clientB.signup(`Beta Gym ${nonce}`, "Bob Owner", `bob_${nonce}@betagym.com`);
    assert.equal(resB.status, 201, `Gym B signup failed: ${JSON.stringify(resB.data)}`);
    gymBUser = resB.data.user;
  });

  it("Rule 2: GET /api/members/next-number previews the next sequential 4-digit number", async () => {
    const nextRes = await clientA.getNextNumber();
    assert.equal(nextRes.status, 200);
    assert.ok(nextRes.data.ok);
    assert.match(nextRes.data.nextNumber, /^\d{4}$/, "Previewed number must be 4 digits with leading zeros");
    assert.equal(nextRes.data.nextNumber, "0001", "Initial next number for fresh gym should be 0001");
  });

  it("Rule 2: Auto-assign allocates 0001 on first member creation with leading zeros", async () => {
    const res = await clientA.createMember({
      full_name: "Member One",
      phone: "9811111101",
      start_date: "2026-01-01",
      end_date: "2026-12-31",
      status: "active"
    });
    assert.equal(res.status, 201, `Member 1 creation failed: ${JSON.stringify(res.data)}`);
    assert.equal(res.data.member_number, "0001");
    assert.equal(res.data.memberCode, "0001");

    // Check next number advances to 0002
    const nextRes = await clientA.getNextNumber();
    assert.equal(nextRes.status, 200);
    assert.equal(nextRes.data.nextNumber, "0002");
  });

  it("Rule 1: Uniqueness is per gym workspace — Gym B can also allocate 0001", async () => {
    const resB = await clientB.createMember({
      full_name: "Member B One",
      phone: "9822222201",
      start_date: "2026-01-01",
      end_date: "2026-12-31",
      status: "active"
    });
    assert.equal(resB.status, 201, `Gym B member creation failed: ${JSON.stringify(resB.data)}`);
    assert.equal(resB.data.member_number, "0001", "Gym B must be able to have 0001 independently of Gym A");
  });

  it("Rule 4: Owner can type a custom 4-digit number (e.g. 0042)", async () => {
    const res = await clientA.createMember({
      full_name: "Custom Number Member",
      phone: "9811111142",
      custom_gym_number: "0042",
      start_date: "2026-01-01",
      end_date: "2026-12-31",
      status: "active"
    });
    assert.equal(res.status, 201, `Custom member creation failed: ${JSON.stringify(res.data)}`);
    assert.equal(res.data.member_number, "0042");
    assert.equal(res.data.memberCode, "0042");
  });

  it("Rule 4: Invalid custom numbers (not exactly 4 digits) return a clear error", async () => {
    // 3 digits
    const res1 = await clientA.createMember({
      full_name: "Invalid Member 1",
      phone: "9811111102",
      start_date: "2026-01-01",
      end_date: "2026-12-31",
      custom_gym_number: "123"
    });
    assert.equal(res1.status, 400);
    assert.match(res1.data.error, /4 digits/i);

    // 5 digits
    const res2 = await clientA.createMember({
      full_name: "Invalid Member 2",
      phone: "9811111103",
      start_date: "2026-01-01",
      end_date: "2026-12-31",
      custom_gym_number: "12345"
    });
    assert.equal(res2.status, 400);
    assert.match(res2.data.error, /4 digits/i);

    // Alpha chars
    const res3 = await clientA.createMember({
      full_name: "Invalid Member 3",
      phone: "9811111104",
      start_date: "2026-01-01",
      end_date: "2026-12-31",
      custom_gym_number: "00A1"
    });
    assert.equal(res3.status, 400);
    assert.match(res3.data.error, /4 digits/i);
  });

  it("Rule 4: Custom number collision returns a clear error", async () => {
    // Attempting to claim 0042 which is already assigned
    const res = await clientA.createMember({
      full_name: "Collision Member",
      phone: "9811111105",
      start_date: "2026-01-01",
      end_date: "2026-12-31",
      custom_gym_number: "0042"
    });
    assert.equal(res.status, 409, `Should reject collision with 409 Conflict: ${JSON.stringify(res.data)}`);
    assert.match(res.data.error, /already taken|reserved/i);
  });

  it("Rule 3: Numbers are NEVER reused even after a member is deleted", async () => {
    // Create member who gets auto-assigned 0002
    const memRes = await clientA.createMember({
      full_name: "Doomed Member",
      phone: "9811111199",
      start_date: "2026-01-01",
      end_date: "2026-12-31",
      status: "active"
    });
    assert.equal(memRes.status, 201);
    const assignedNumber = memRes.data.member_number;
    assert.equal(assignedNumber, "0002");

    // Delete this member
    const delRes = await clientA.deleteMember(memRes.data.id);
    assert.equal(delRes.status, 200, `Delete failed: ${JSON.stringify(delRes.data)}`);

    // Next auto-assign must NOT be 0002; it must be 0003
    const nextRes = await clientA.getNextNumber();
    assert.equal(nextRes.status, 200);
    assert.equal(nextRes.data.nextNumber, "0003", "Deleted number 0002 must remain reserved; next is 0003");

    // Creating next auto-assigned member gets 0003
    const nextMem = await clientA.createMember({
      full_name: "Subsequent Member",
      phone: "9811111106",
      start_date: "2026-01-01",
      end_date: "2026-12-31",
      status: "active"
    });
    assert.equal(nextMem.status, 201);
    assert.equal(nextMem.data.member_number, "0003");

    // Attempting to manually reclaim deleted 0002 is also rejected
    const reclaimRes = await clientA.createMember({
      full_name: "Reclaim Attempt",
      phone: "9811111107",
      start_date: "2026-01-01",
      end_date: "2026-12-31",
      custom_gym_number: "0002"
    });
    assert.equal(reclaimRes.status, 409);
    assert.match(reclaimRes.data.error, /already taken|reserved/i);
  });

  it("Rule 2: Concurrent member additions never receive the same number", async () => {
    const concurrentCount = 6;
    const promises = Array.from({ length: concurrentCount }).map((_, i) =>
      clientA.createMember({
        full_name: `Concurrent User ${i}`,
        phone: `981999990${i}`,
        start_date: "2026-01-01",
        end_date: "2026-12-31",
        status: "active"
      })
    );

    const responses = await Promise.all(promises);
    const numbers = [];
    for (const r of responses) {
      assert.equal(r.status, 201, `Concurrent creation failed: ${JSON.stringify(r.data)}`);
      assert.ok(r.data.member_number);
      assert.match(r.data.member_number, /^\d{4}$/);
      numbers.push(r.data.member_number);
    }

    const uniqueSet = new Set(numbers);
    assert.equal(uniqueSet.size, concurrentCount, "All concurrently generated 4-digit numbers must be unique");
  });

  it("Rule 6: Quick check-in search works with 4-digit ID and single-digit shorthand", async () => {
    // Search for 0001
    const search1 = await clientA.quickCheckinSearch("0001");
    assert.equal(search1.status, 200);
    assert.ok(search1.data.items.length >= 1);
    assert.equal(search1.data.items[0].memberCode, "0001");

    // Search with single digit "1" should also resolve to 0001
    const searchShort = await clientA.quickCheckinSearch("1");
    assert.equal(searchShort.status, 200);
    const found1 = searchShort.data.items.find(x => x.memberCode === "0001");
    assert.ok(found1, "Single digit 1 should find 0001");

    // Confirm check-in using 4-digit number
    const confirmRes = await clientA.confirmCheckin({
      identifier: "0001"
    });
    assert.equal(confirmRes.status, 201);
    assert.equal(confirmRes.data.memberCode, "0001");
  });

  it("Rule 6: Member card pass, profile, and exports include 4-digit number", async () => {
    const listRes = await clientA.request("/api/members");
    assert.equal(listRes.status, 200);
    const m = listRes.data.items.find(x => x.member_number === "0001");
    assert.ok(m, "Member 0001 should be present in members list");
    assert.equal(m.member_number, "0001");

    // Member card endpoint
    const cardRes = await clientA.request(`/api/members/${m.id}/card`);
    assert.equal(cardRes.status, 200);
    assert.equal(cardRes.data.member.member_number, "0001");
    assert.equal(cardRes.data.member.memberCode, "0001");

    // Owner export
    const exportRes = await clientA.request("/api/owner/export");
    assert.equal(exportRes.status, 200);
    const exportedM = exportRes.data.members.find(x => x.id === m.id);
    assert.ok(exportedM);
    assert.equal(exportedM.member_number, "0001");
    assert.equal(exportedM.member_code, "0001");
  });

  it("Rule 5 & 6: Public membership lookup works with 4-digit number", async () => {
    const listRes = await clientA.request("/api/members");
    const m = listRes.data.items.find(x => x.member_number === "0001");
    assert.ok(m);

    // Request OTP via public membership lookup
    const reqRes = await clientA.request("/api/public/membership-lookup/request", {
      method: "POST",
      headers: { "x-test-otp-auth": "gymledger-test-verify-2026" },
      body: JSON.stringify({ memberCode: "0001" })
    });
    assert.equal(reqRes.status, 200, `Lookup request failed: ${JSON.stringify(reqRes.data)}`);
    assert.ok(reqRes.data.lookupId);
    assert.ok(reqRes.data.testOtp);

    // Verify OTP
    const verifyRes = await clientA.request("/api/public/membership-lookup/verify", {
      method: "POST",
      body: JSON.stringify({
        lookupId: reqRes.data.lookupId,
        otp: reqRes.data.testOtp
      })
    });
    assert.equal(verifyRes.status, 200, `Lookup verify failed: ${JSON.stringify(verifyRes.data)}`);
    assert.equal(verifyRes.data.memberCode, "0001");
    assert.equal(verifyRes.data.member_number, "0001");
  });
});
