import test, { describe, it, before } from "node:test";
import assert from "node:assert/strict";

const BASE_URL = (process.env.TEST_URL || "http://127.0.0.1:8787").trim();

class TestApiClient {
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

  async login(loginIdentifier, password = "Password123456!") {
    return this.request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ loginIdentifier, password })
    });
  }
}

describe("GymLedger — Payment Idempotency, Duplicate Prevention & Multi-Tenant Isolation Suite", () => {
  const nonce = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const clientA = new TestApiClient();
  const clientB = new TestApiClient();
  const unauthClient = new TestApiClient();

  let userA, userB;
  let memberA, memberB;
  let planA, planB;

  before(async () => {
    // 1. Setup Gym A
    const gymAEmail = `iso_a_${nonce}@testgym.local`;
    const resA = await clientA.signup(`Apex Fitness ${nonce}`, "Alice Owner", gymAEmail);
    assert.ok([200, 201].includes(resA.status), `Gym A signup failed: ${JSON.stringify(resA.data)}`);
    userA = resA.data.user;

    // 2. Setup Gym B
    const gymBEmail = `iso_b_${nonce}@testgym.local`;
    const resB = await clientB.signup(`Bolt Iron ${nonce}`, "Bob Owner", gymBEmail);
    assert.ok([200, 201].includes(resB.status), `Gym B signup failed: ${JSON.stringify(resB.data)}`);
    userB = resB.data.user;

    // 3. Create Plan for Gym A
    const planResA = await clientA.request("/api/plans", {
      method: "POST",
      body: JSON.stringify({ name: "Gold Monthly", duration_days: 30, price_paise: 250000 })
    });
    assert.strictEqual(planResA.status, 201);
    planA = { id: planResA.data.id, name: "Gold Monthly", duration_days: 30, price_paise: 250000 };

    // 4. Create Plan for Gym B
    const planResB = await clientB.request("/api/plans", {
      method: "POST",
      body: JSON.stringify({ name: "Silver Basic", duration_days: 30, price_paise: 150000 })
    });
    assert.strictEqual(planResB.status, 201);
    planB = { id: planResB.data.id, name: "Silver Basic", duration_days: 30, price_paise: 150000 };

    // 5. Create Member in Gym A
    const memberResA = await clientA.request("/api/members", {
      method: "POST",
      body: JSON.stringify({
        full_name: "Alice Member Alpha",
        phone: "+919876543210",
        email: `alice_${nonce}@example.com`,
        plan_id: planA.id,
        start_date: "2026-10-01",
        end_date: "2026-10-31"
      })
    });
    assert.strictEqual(memberResA.status, 201);
    memberA = { id: memberResA.data.id, name: "Alice Member Alpha" };

    // 6. Create Member in Gym B
    const memberResB = await clientB.request("/api/members", {
      method: "POST",
      body: JSON.stringify({
        full_name: "Bob Member Beta",
        phone: "+919876543211",
        email: `bob_${nonce}@example.com`,
        plan_id: planB.id,
        start_date: "2026-10-01",
        end_date: "2026-10-31"
      })
    });
    assert.strictEqual(memberResB.status, 201);
    memberB = { id: memberResB.data.id, name: "Bob Member Beta" };
  });

  // =========================================================================
  // SECTION 1: PAYMENT IDEMPOTENCY & DUPLICATE PROTECTION
  // =========================================================================

  it("1.1 Successfully records first payment with unique idempotency key", async () => {
    const key = `pay_idem_${nonce}_1`;
    const res = await clientA.request("/api/payments", {
      method: "POST",
      body: JSON.stringify({
        member_id: memberA.id,
        amount_paise: 120000,
        paid_on: "2026-10-12",
        method: "upi",
        note: "First payment test",
        idempotency_key: key
      })
    });

    assert.strictEqual(res.status, 201, `Payment failed: ${JSON.stringify(res.data)}`);
    assert.ok(res.data.id);
  });

  it("1.2 Idempotent retry with same idempotency key returns existing payment (200 OK) without duplicates", async () => {
    const key = `pay_idem_${nonce}_2`;
    // First call
    const res1 = await clientA.request("/api/payments", {
      method: "POST",
      body: JSON.stringify({
        member_id: memberA.id,
        amount_paise: 150000,
        paid_on: "2026-10-12",
        method: "cash",
        note: "Idempotent payment test",
        idempotency_key: key
      })
    });
    assert.strictEqual(res1.status, 201);
    const firstPaymentId = res1.data.id;

    // Retry call with exact same idempotency_key
    const res2 = await clientA.request("/api/payments", {
      method: "POST",
      body: JSON.stringify({
        member_id: memberA.id,
        amount_paise: 150000,
        paid_on: "2026-10-12",
        method: "cash",
        note: "Idempotent payment test",
        idempotency_key: key
      })
    });
    assert.strictEqual(res2.status, 200, "Idempotent retry should return 200 OK");
    assert.strictEqual(res2.data.id, firstPaymentId, "Should return existing payment id");
    assert.strictEqual(res2.data.duplicate, true);
    assert.strictEqual(res2.data.idempotent, true);

    // Also test via Idempotency-Key HTTP header
    const headerKey = `pay_idem_hdr_${nonce}_3`;
    const resHdr1 = await clientA.request("/api/payments", {
      method: "POST",
      headers: { "Idempotency-Key": headerKey },
      body: JSON.stringify({
        member_id: memberA.id,
        amount_paise: 180000,
        paid_on: "2026-10-12",
        method: "card",
        note: "Header idempotency test"
      })
    });
    assert.strictEqual(resHdr1.status, 201);

    const resHdr2 = await clientA.request("/api/payments", {
      method: "POST",
      headers: { "Idempotency-Key": headerKey },
      body: JSON.stringify({
        member_id: memberA.id,
        amount_paise: 180000,
        paid_on: "2026-10-12",
        method: "card",
        note: "Header idempotency test"
      })
    });
    assert.strictEqual(resHdr2.status, 200);
    assert.strictEqual(resHdr2.data.id, resHdr1.data.id);
  });

  it("1.3 Rapid duplicate payment without idempotency key within 120s is rejected (409 Conflict)", async () => {
    const paymentAmount = 222200;
    // Call 1
    const res1 = await clientA.request("/api/payments", {
      method: "POST",
      body: JSON.stringify({
        member_id: memberA.id,
        amount_paise: paymentAmount,
        paid_on: "2026-10-12",
        method: "upi",
        note: "Duplicate cooldown test"
      })
    });
    assert.strictEqual(res1.status, 201);

    // Immediate Call 2 (identical member, amount, date)
    const res2 = await clientA.request("/api/payments", {
      method: "POST",
      body: JSON.stringify({
        member_id: memberA.id,
        amount_paise: paymentAmount,
        paid_on: "2026-10-12",
        method: "upi",
        note: "Duplicate cooldown test"
      })
    });
    assert.strictEqual(res2.status, 409, "Should reject immediate duplicate with 409 Conflict");
    assert.strictEqual(res2.data.duplicate, true);
    assert.ok(res2.data.existingPaymentId);
    assert.match(res2.data.error, /duplicate payment/i);
  });

  it("1.4 Duplicate payment with allow_duplicate=true override succeeds (201 Created)", async () => {
    const paymentAmount = 333300;
    // Initial payment
    const res1 = await clientA.request("/api/payments", {
      method: "POST",
      body: JSON.stringify({
        member_id: memberA.id,
        amount_paise: paymentAmount,
        paid_on: "2026-10-12",
        method: "cash",
        note: "Initial payment for override test"
      })
    });
    assert.strictEqual(res1.status, 201);

    // Second payment with allow_duplicate: true
    const res2 = await clientA.request("/api/payments", {
      method: "POST",
      body: JSON.stringify({
        member_id: memberA.id,
        amount_paise: paymentAmount,
        paid_on: "2026-10-12",
        method: "cash",
        note: "Confirmed second payment override",
        allow_duplicate: true
      })
    });
    assert.strictEqual(res2.status, 201, "Should allow intentional duplicate with allow_duplicate flag");
    assert.ok(res2.data.id);
    assert.notStrictEqual(res2.data.id, res1.data.id, "Second payment should be a distinct record");
  });

  it("1.5 Membership renewal duplicate payment within 120s is rejected (409 Conflict)", async () => {
    // Initial renewal
    const res1 = await clientA.request(`/api/members/${memberA.id}/renew`, {
      method: "POST",
      body: JSON.stringify({
        paid_on: "2026-10-12",
        amount_paise: 250000,
        method: "upi",
        note: "Renewal payment 1"
      })
    });
    assert.strictEqual(res1.status, 200);
    assert.strictEqual(res1.data.paymentRecorded, true);

    // Rapid duplicate renewal with payment
    const res2 = await clientA.request(`/api/members/${memberA.id}/renew`, {
      method: "POST",
      body: JSON.stringify({
        paid_on: "2026-10-12",
        amount_paise: 250000,
        method: "upi",
        note: "Accidental second click renewal"
      })
    });
    assert.strictEqual(res2.status, 409, "Should reject duplicate renewal payment within cooldown");
    assert.strictEqual(res2.data.duplicate, true);
  });

  // =========================================================================
  // SECTION 2: CROSS-GYM MULTI-TENANT ISOLATION (ZERO DATA LEAKAGE)
  // =========================================================================

  it("2.1 Gym A cannot access Gym B member by ID (404 Not Found)", async () => {
    const res = await clientA.request(`/api/members/${memberB.id}`);
    assert.strictEqual(res.status, 404);
    assert.match(res.data.error, /not found/i);
  });

  it("2.2 Gym B cannot access Gym A member by ID (404 Not Found)", async () => {
    const res = await clientB.request(`/api/members/${memberA.id}`);
    assert.strictEqual(res.status, 404);
    assert.match(res.data.error, /not found/i);
  });

  it("2.3 Gym A cannot update Gym B member (404 Not Found)", async () => {
    const res = await clientA.request(`/api/members/${memberB.id}`, {
      method: "PUT",
      body: JSON.stringify({ full_name: "Hacked by Gym A" })
    });
    assert.strictEqual(res.status, 404);

    // Verify member B was unchanged
    const verifyRes = await clientB.request(`/api/members/${memberB.id}`);
    assert.strictEqual(verifyRes.data.full_name, memberB.name);
  });

  it("2.4 Gym A cannot delete Gym B member (404 Not Found)", async () => {
    const res = await clientA.request(`/api/members/${memberB.id}`, {
      method: "DELETE"
    });
    assert.strictEqual(res.status, 404);

    // Verify member B still exists in Gym B
    const verifyRes = await clientB.request(`/api/members/${memberB.id}`);
    assert.strictEqual(verifyRes.status, 200);
  });

  it("2.5 Gym A cannot record payment for Gym B member (400 Bad Request)", async () => {
    const res = await clientA.request("/api/payments", {
      method: "POST",
      body: JSON.stringify({
        member_id: memberB.id,
        amount_paise: 99900,
        paid_on: "2026-10-12",
        method: "upi"
      })
    });
    assert.strictEqual(res.status, 400);
    assert.match(res.data.error, /choose a valid member in your gym/i);
  });

  it("2.6 Gym A cannot renew Gym B member (404 Not Found)", async () => {
    const res = await clientA.request(`/api/members/${memberB.id}/renew`, {
      method: "POST",
      body: JSON.stringify({
        paid_on: "2026-10-12",
        amount_paise: 100000,
        method: "cash"
      })
    });
    assert.strictEqual(res.status, 404);
    assert.match(res.data.error, /not found in your gym/i);
  });

  it("2.7 Gym A cannot access Gym B plans (404 Not Found)", async () => {
    const res = await clientA.request(`/api/plans/${planB.id}`);
    assert.strictEqual(res.status, 404);
  });

  it("2.8 Gym A cannot delete or modify Gym B plans (404 Not Found)", async () => {
    const delRes = await clientA.request(`/api/plans/${planB.id}`, { method: "DELETE" });
    assert.strictEqual(delRes.status, 404);

    const putRes = await clientA.request(`/api/plans/${planB.id}`, {
      method: "PUT",
      body: JSON.stringify({ name: "Tampered Plan", duration_days: 45, price_paise: 200000 })
    });
    assert.strictEqual(putRes.status, 404);
  });

  it("2.9 Gym A member listing only contains Gym A members", async () => {
    const resA = await clientA.request("/api/members");
    assert.strictEqual(resA.status, 200);
    const ids = resA.data.items.map(m => m.id);
    assert.ok(ids.includes(memberA.id), "Gym A member list should contain Gym A member");
    assert.strictEqual(ids.includes(memberB.id), false, "Gym A member list must NEVER contain Gym B member");
  });

  it("2.10 Gym A payment listing only contains Gym A payments", async () => {
    // Record payment for Gym B member
    const payResB = await clientB.request("/api/payments", {
      method: "POST",
      body: JSON.stringify({
        member_id: memberB.id,
        amount_paise: 77700,
        paid_on: "2026-10-12",
        method: "cash",
        note: "Gym B payment"
      })
    });
    assert.strictEqual(payResB.status, 201);
    const payIdB = payResB.data.id;

    // Gym A payments listing
    const resA = await clientA.request("/api/payments");
    assert.strictEqual(resA.status, 200);
    const idsA = resA.data.items.map(p => p.id);
    assert.strictEqual(idsA.includes(payIdB), false, "Gym A payments list must NEVER include Gym B payment");

    // Gym A cannot fetch Gym B payment by ID
    const directRes = await clientA.request(`/api/payments/${payIdB}`);
    assert.strictEqual(directRes.status, 404);
  });

  it("2.11 Gym A cannot create trial attendance for Gym B trial customer", async () => {
    // Create trial in Gym B
    const trialResB = await clientB.request("/api/trials", {
      method: "POST",
      body: JSON.stringify({
        full_name: "Trial Prospect B",
        phone: "+919876543299",
        trial_type: "3_day_pass",
        start_date: "2026-10-12",
        end_date: "2026-10-15"
      })
    });
    assert.strictEqual(trialResB.status, 201);
    const trialB = trialResB.data;

    // Gym A attempts checkin for Gym B trial
    const checkinResA = await clientA.request(`/api/trials/${trialB.id}/checkin`, {
      method: "POST",
      body: JSON.stringify({ attended_on: "2026-10-12" })
    });
    assert.strictEqual(checkinResA.status, 404, "Gym A checkin on Gym B trial must return 404");

    // Gym A attempts converting Gym B trial
    const convertResA = await clientA.request(`/api/trials/${trialB.id}/convert`, {
      method: "POST",
      body: JSON.stringify({
        plan_id: planA.id,
        start_date: "2026-10-12",
        amount_paise: 250000
      })
    });
    assert.strictEqual(convertResA.status, 404, "Gym A converting Gym B trial must return 404");
  });

  it("2.12 Gym export strictly isolates tenant data", async () => {
    const exportResA = await clientA.request("/api/owner/export");
    assert.strictEqual(exportResA.status, 200);
    const dataA = exportResA.data;

    assert.strictEqual(dataA.gym.id, userA.gymId);
    assert.strictEqual(dataA.owner.id, userA.id);

    // All members must belong to Gym A
    for (const m of dataA.members) {
      assert.notStrictEqual(m.id, memberB.id, "Gym A export must never contain Gym B member");
    }
  });

  // =========================================================================
  // SECTION 3: AUTHENTICATION & SECURITY HEADERS ENFORCEMENT
  // =========================================================================

  it("3.1 Unauthenticated requests to private endpoints return 401 Unauthorized", async () => {
    const privateEndpoints = [
      { path: "/api/members", method: "GET" },
      { path: "/api/payments", method: "GET" },
      { path: "/api/plans", method: "GET" },
      { path: "/api/attendance", method: "GET" },
      { path: "/api/trials", method: "GET" },
      { path: "/api/invoices", method: "GET" },
      { path: "/api/expenses", method: "GET" },
      { path: "/api/staff", method: "GET" },
      { path: "/api/owner/export", method: "GET" },
      { path: "/api/operations/dashboard", method: "GET" }
    ];

    for (const ep of privateEndpoints) {
      const res = await unauthClient.request(ep.path, { method: ep.method });
      assert.strictEqual(res.status, 401, `Expected 401 for ${ep.method} ${ep.path}, got ${res.status}`);
      assert.match(res.data.error, /log in/i);
    }
  });

  it("3.2 HTTP Security Headers are strictly enforced on all responses", async () => {
    const res = await clientA.request("/api/health");
    assert.strictEqual(res.status, 200);

    const csp = res.headers.get("content-security-policy");
    assert.ok(csp, "Missing Content-Security-Policy header");
    assert.ok(csp.includes("frame-ancestors 'none'"), "CSP must include frame-ancestors 'none'");

    assert.strictEqual(res.headers.get("x-frame-options"), "DENY");
    assert.strictEqual(res.headers.get("x-content-type-options"), "nosniff");
    assert.strictEqual(res.headers.get("referrer-policy"), "strict-origin-when-cross-origin");
  });
});
