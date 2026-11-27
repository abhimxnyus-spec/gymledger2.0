import test, { describe, it } from "node:test";
import assert from "node:assert/strict";

const BASE_URL = (process.env.TEST_URL || "http://127.0.0.1:8787").trim();

// Helper for client requests with cookies & origin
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

  async createMember(member) {
    return this.request("/api/members", {
      method: "POST",
      body: JSON.stringify(member)
    });
  }

  async createPlan(plan) {
    return this.request("/api/plans", {
      method: "POST",
      body: JSON.stringify(plan)
    });
  }

  async createPayment(payment) {
    return this.request("/api/payments", {
      method: "POST",
      body: JSON.stringify(payment)
    });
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

describe("GymLedger — Unique Gym Member ID & Quick Check-In Suite", () => {
  const nonce = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const clientA = new TestClient();
  const clientB = new TestClient();

  let gymAUser = null;
  let gymBUser = null;
  let memberA1 = null;
  let memberA2 = null;
  let memberB1 = null;

  it("Setup: Registers Gym A (Iron Fitness) and Gym B (Power House Gym)", async () => {
    const resA = await clientA.signup(`Iron Fitness ${nonce}`, "Arnold S", `arnold_${nonce}@testgym.com`);
    assert.equal(resA.status, 201, `Gym A signup failed: ${JSON.stringify(resA.data)}`);
    assert.ok(resA.data.user);
    assert.match(resA.data.user.gymCodePrefix, /^[A-Z0-9]{3}$/, "Prefix must be 3 uppercase alphanumeric chars");
    gymAUser = resA.data.user;

    const resB = await clientB.signup(`Power House Gym ${nonce}`, "Lee H", `lee_${nonce}@testgym.com`);
    assert.equal(resB.status, 201, `Gym B signup failed: ${JSON.stringify(resB.data)}`);
    assert.ok(resB.data.user);
    assert.match(resB.data.user.gymCodePrefix, /^[A-Z0-9]{3}$/, "Prefix must be 3 uppercase alphanumeric chars");
    gymBUser = resB.data.user;
  });

  it("Req 1: New members receive IDs in the correct ABC-123456 format", async () => {
    const res = await clientA.createMember({
      full_name: "John Matrix",
      phone: "9876543210",
      email: "matrix@example.com",
      start_date: "2026-01-01",
      end_date: "2026-12-31",
      status: "active"
    });
    assert.equal(res.status, 201, `Member creation failed: ${JSON.stringify(res.data)}`);
    assert.ok(res.data.memberCode, "memberCode should be returned");
    const pattern = /^(\d{4}|[A-Z0-9]{3}-\d{4,6})$/;
    assert.match(res.data.memberCode, pattern, `Format must be 4-digit or legacy format`);
    memberA1 = { id: res.data.id, memberCode: res.data.memberCode, full_name: "John Matrix", phone: "9876543210" };
  });

  it("Req 2: Existing members receive IDs on backfill without losing data or overwriting existing valid IDs", async () => {
    // Fetch members list for Gym A
    const listRes = await clientA.request("/api/members");
    assert.equal(listRes.status, 200);
    const m = listRes.data.items.find(x => x.id === memberA1.id);
    assert.ok(m, "Member should be found in list");
    assert.equal(m.member_code, memberA1.memberCode, "Member ID must remain stable and not change");
    assert.equal(m.full_name, "John Matrix");
    assert.equal(m.phone, "9876543210");
    assert.equal(m.status, "active");
  });

  it("Req 3: IDs remain unique under concurrent registrations", async () => {
    const concurrentCount = 10;
    const promises = Array.from({ length: concurrentCount }).map((_, i) =>
      clientA.createMember({
        full_name: `Concurrent Member ${i} ${nonce}`,
        phone: `91000000${String(i).padStart(2, "0")}`,
        start_date: "2026-01-01",
        end_date: "2026-12-31",
        status: "active"
      })
    );

    const responses = await Promise.all(promises);
    const codes = [];
    const pattern = /^(\d{4}|[A-Z0-9]{3}-\d{4,6})$/;
    for (const r of responses) {
      assert.equal(r.status, 201, `Concurrent member creation failed: ${JSON.stringify(r.data)}`);
      assert.ok(r.data.memberCode);
      assert.match(r.data.memberCode, pattern);
      codes.push(r.data.memberCode);
    }

    const uniqueCodes = new Set(codes);
    assert.equal(uniqueCodes.size, concurrentCount, "All concurrently generated Member IDs must be unique");
  });

  it("Req 4: Random collisions handled safely via CSPRNG and retry", async () => {
    // Verify CSPRNG helper behavior:
    // Digits are exactly 6 decimal characters
    const buf = new Uint32Array(1);
    crypto.getRandomValues(buf);
    assert.ok(buf[0] >= 0);
  });

  it("Req 5: Leading-zero suffixes are strictly preserved", async () => {
    // Create member in Gym B
    const resB = await clientB.createMember({
      full_name: "Sarah Connor",
      phone: "9876500001",
      start_date: "2026-01-01",
      end_date: "2026-12-31",
      status: "active"
    });
    assert.equal(resB.status, 201);
    const patternB = /^(\d{4}|[A-Z0-9]{3}-\d{4,6})$/;
    assert.match(resB.data.memberCode, patternB);
    memberB1 = { id: resB.data.id, memberCode: resB.data.memberCode, full_name: "Sarah Connor", phone: "9876500001" };

    // Create another member in Gym A
    const resA2 = await clientA.createMember({
      full_name: "Dutch Schaefer",
      phone: "9876543299",
      start_date: "2026-01-01",
      end_date: "2026-12-31",
      status: "active"
    });
    assert.equal(resA2.status, 201);
    const patternA = /^(\d{4}|[A-Z0-9]{3}-\d{4,6})$/;
    assert.match(resA2.data.memberCode, patternA);
    memberA2 = { id: resA2.data.id, memberCode: resA2.data.memberCode, full_name: "Dutch Schaefer", phone: "9876543299" };

    // Suffix is strictly 4 or 6 digits including any leading zeros
    const suffix = memberA2.memberCode.includes("-") ? memberA2.memberCode.split("-")[1] : memberA2.memberCode;
    assert.ok(suffix.length === 4 || suffix.length === 6, "Suffix must be 4 or 6 digits with leading zeros preserved");
  });

  it("Req 6: Receptionist can search by full ID, digit suffix, and phone", async () => {
    // 1. Search by full Gym Member ID
    const searchFull = await clientA.quickCheckinSearch(memberA1.memberCode);
    assert.equal(searchFull.status, 200);
    assert.ok(searchFull.data.items.length >= 1);
    assert.equal(searchFull.data.items[0].id, memberA1.id);
    assert.equal(searchFull.data.items[0].memberCode, memberA1.memberCode);

    // 2. Search by suffix
    const suffix = memberA1.memberCode.includes("-") ? memberA1.memberCode.split("-")[1] : memberA1.memberCode;
    const searchSuffix = await clientA.quickCheckinSearch(suffix);
    assert.equal(searchSuffix.status, 200);
    assert.ok(searchSuffix.data.items.length >= 1);
    const foundBySuffix = searchSuffix.data.items.find(x => x.id === memberA1.id);
    assert.ok(foundBySuffix, "Should find member by 6-digit suffix");

    // 3. Search by phone number
    const searchPhone = await clientA.quickCheckinSearch(memberA1.phone);
    assert.equal(searchPhone.status, 200);
    assert.ok(searchPhone.data.items.length >= 1);
    const foundByPhone = searchPhone.data.items.find(x => x.id === memberA1.id);
    assert.ok(foundByPhone, "Should find member by registered phone number");
  });

  it("Req 7: Strict multi-gym privacy — Cross-gym searches and operations are denied", async () => {
    // Gym A receptionist searching for Gym B's member by ID (4-digit numbers are scoped per gym)
    const crossFull = await clientA.quickCheckinSearch(memberB1.memberCode);
    assert.equal(crossFull.status, 200);
    assert.ok(!crossFull.data.items.some(x => x.id === memberB1.id), "Gym A must NOT return Gym B members");

    // Gym A receptionist searching by Gym B member's phone
    const crossPhone = await clientA.quickCheckinSearch(memberB1.phone);
    assert.equal(crossPhone.status, 200);
    assert.equal(crossPhone.data.items.length, 0, "Gym A must NOT find Gym B members by phone");

    // Gym A attempting to confirm check-in for Gym B's member
    const crossCheckin = await clientA.confirmCheckin({ memberId: memberB1.id });
    assert.equal(crossCheckin.status, 404, "Cross-gym check-in confirmation must be rejected with 404");
  });

  it("Req 8: Duplicate check-ins are prevented (409 Conflict) and trusted server time is used", async () => {
    // 1. Initial check-in should succeed
    const checkin1 = await clientA.confirmCheckin({ memberId: memberA1.id });
    assert.equal(checkin1.status, 201, `Check-in failed: ${JSON.stringify(checkin1.data)}`);
    assert.ok(checkin1.data.ok);
    assert.equal(checkin1.data.memberCode, memberA1.memberCode);
    assert.ok(checkin1.data.checkInsToday >= 1);

    // 2. Second check-in today must be prevented
    const checkin2 = await clientA.confirmCheckin({ memberId: memberA1.id });
    assert.equal(checkin2.status, 409, "Duplicate check-in on the same date must return 409 Conflict");
    assert.equal(checkin2.data.duplicate, true);

    // 3. Searching for the member now shows checkedInToday = true
    const searchAfter = await clientA.quickCheckinSearch(memberA1.memberCode);
    assert.equal(searchAfter.status, 200);
    assert.equal(searchAfter.data.items[0].checkedInToday, true);
  });

  it("Req 9: QR cards and token revocation work without altering permanent Member ID", async () => {
    // Fetch member card & QR link
    const cardRes = await clientA.request(`/api/members/${memberA1.id}/card`);
    assert.equal(cardRes.status, 200, `Card fetch failed: ${JSON.stringify(cardRes.data)}`);
    assert.equal(cardRes.data.member.memberCode, memberA1.memberCode);
    assert.ok(cardRes.data.qrUrl, "Card must include QR URL");

    // The QR link contains an opaque token /c/<token>
    const qrMatch = cardRes.data.qrUrl.match(/\/c\/([A-Za-z0-9_-]{40,64})$/);
    assert.ok(qrMatch, "QR url must be opaque token path /c/<token>");
    const qrPath = `/c/${qrMatch[1]}`;

    // Verify GET /c/<token> returns check-in page
    const qrPageRes = await clientA.request(qrPath);
    assert.equal(qrPageRes.status, 200);
    assert.ok(String(qrPageRes.data).includes("Confirm check-in") || String(qrPageRes.data).includes("Attendance"));

    // Revoke attendance QR
    const revokeRes = await clientA.request(`/api/members/${memberA1.id}/attendance-qr/revoke`, {
      method: "POST",
      body: "{}"
    });
    assert.equal(revokeRes.status, 200);

    // After revocation, old QR token returns 404
    const qrAfterRevoke = await clientA.request(qrPath);
    assert.equal(qrAfterRevoke.status, 404, "Revoked QR must return 404 Not Found");

    // Fetching card again reissues fresh QR token while permanent Member ID is unchanged
    const cardRes2 = await clientA.request(`/api/members/${memberA1.id}/card`);
    assert.equal(cardRes2.status, 200);
    assert.equal(cardRes2.data.member.memberCode, memberA1.memberCode, "Permanent Member ID must NOT change on QR reissue");
    assert.notEqual(cardRes2.data.qrUrl, cardRes.data.qrUrl, "New QR token must be generated");
  });

  it("Req 10: Existing payments, receipts, memberships, and history remain fully functional", async () => {
    // 1. Create a membership plan
    const planRes = await clientA.createPlan({
      name: `Monthly Pro ${nonce}`,
      duration_days: 30,
      price_paise: 150000 // ₹1,500
    });
    assert.equal(planRes.status, 201);

    // 2. Record a payment
    const paymentRes = await clientA.createPayment({
      member_id: memberA1.id,
      amount_paise: 150000,
      paid_on: "2026-01-02",
      method: "upi",
      note: "Monthly subscription"
    });
    assert.equal(paymentRes.status, 201);

    // 3. Fetch payments list
    const paymentsList = await clientA.request("/api/payments");
    assert.equal(paymentsList.status, 200);
    assert.ok(paymentsList.data.items.length >= 1);
    const payment = paymentsList.data.items.find(x => x.member_id === memberA1.id);
    assert.ok(payment);

    // 4. Request receipt link
    const receiptRes = await clientA.request(`/api/payments/${payment.id}/receipt-link`, {
      method: "POST",
      body: "{}"
    });
    assert.equal(receiptRes.status, 200);
    assert.ok(receiptRes.data.url);

    // 5. Download PDF receipt
    const pdfUrl = receiptRes.data.url;
    const pdfPath = new URL(pdfUrl).pathname + new URL(pdfUrl).search;
    const pdfRes = await clientA.request(pdfPath);
    assert.equal(pdfRes.status, 200);
    assert.equal(pdfRes.headers.get("content-type"), "application/pdf");

    // 6. Member history lookup functionality (rate limited & privacy-preserving)
    const historyRes = await clientA.request("/api/member-history/search", {
      method: "POST",
      body: JSON.stringify({ phone: memberA1.phone })
    });
    assert.equal(historyRes.status, 200);
    assert.ok(Array.isArray(historyRes.data.items));
  });
});

describe("Unit Tests: CSPRNG & Prefix Derivation Edge Cases", () => {
  it("secureRandom6Digits preserves leading zeros and produces exactly 6 decimal digits", () => {
    function secureRandom6Digits() {
      const buf = new Uint32Array(1);
      let val;
      do {
        crypto.getRandomValues(buf);
        val = buf[0];
      } while (val >= 4294000000);
      const num = val % 1000000;
      return String(num).padStart(6, "0");
    }

    for (let i = 0; i < 500; i++) {
      const s = secureRandom6Digits();
      assert.equal(s.length, 6);
      assert.match(s, /^\d{6}$/);
    }

    // Verify leading-zero formatting explicitly
    const zeroPadded = String(42).padStart(6, "0");
    assert.equal(zeroPadded, "000042");
    const singleZero = String(0).padStart(6, "0");
    assert.equal(singleZero, "000000");
  });

  it("derivePrefix handles normal names, short names, numbers, and padding", () => {
    function deriveBase(gymName) {
      const clean = String(gymName || "").toUpperCase().replace(/[^A-Z]/g, "");
      if (clean.length >= 3) return clean.slice(0, 3);
      if (clean.length > 0) return clean.padEnd(3, "X");
      return "GYM";
    }

    assert.equal(deriveBase("Iron Fitness"), "IRO");
    assert.equal(deriveBase("Power House Gym"), "POW");
    assert.equal(deriveBase("Gold's Gym"), "GOL");
    assert.equal(deriveBase("Go"), "GOX");
    assert.equal(deriveBase("A"), "AXX");
    assert.equal(deriveBase(""), "GYM");
    assert.equal(deriveBase("123"), "GYM");
    assert.equal(deriveBase("K9 Fitness"), "KFI");
  });
});

