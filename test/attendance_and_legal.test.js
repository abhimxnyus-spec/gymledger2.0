import test, { describe, it } from "node:test";
import assert from "node:assert/strict";

const BASE_URL = (process.env.TEST_URL || "http://127.0.0.1:8787").trim();
const DEVELOPER_EMAIL = "abhimxnyus@zohomail.in";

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

  async checkinConfirm(payload) {
    return this.request("/api/check-in/confirm", {
      method: "POST",
      body: JSON.stringify(payload)
    });
  }
}

describe("GymLedger — Quick Attendance, Secure Check-In & Legal Pages Test Suite", () => {
  const nonce = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const clientA = new TestClient();
  const clientB = new TestClient();
  const unauthClient = new TestClient();

  let gymAUser = null;
  let gymBUser = null;
  let memberActive = null;
  let memberExpired = null;
  let memberPaused = null;
  let memberGymB = null;
  let planA = null;

  it("Setup: Registers Gym A (Spartan Fitness) and Gym B (Titan Gym)", async () => {
    const resA = await clientA.signup(`Spartan Fitness ${nonce}`, "Leonidas", `leo_${nonce}@spartan.com`);
    assert.equal(resA.status, 201, `Gym A signup failed: ${JSON.stringify(resA.data)}`);
    gymAUser = resA.data.user;

    const resB = await clientB.signup(`Titan Gym ${nonce}`, "Atlas", `atlas_${nonce}@titan.com`);
    assert.equal(resB.status, 201, `Gym B signup failed: ${JSON.stringify(resB.data)}`);
    gymBUser = resB.data.user;

    // Create plan in Gym A
    const planRes = await clientA.createPlan({
      name: "Quarterly Strength",
      duration_days: 90,
      price_paise: 450000
    });
    assert.equal(planRes.status, 201);
    planA = planRes.data;

    // Create active member in Gym A
    const todayStr = new Date().toISOString().slice(0, 10);
    const futureDate = new Date(Date.now() + 60 * 86400000).toISOString().slice(0, 10);
    const pastDate = new Date(Date.now() - 10 * 86400000).toISOString().slice(0, 10);
    const pastStart = new Date(Date.now() - 40 * 86400000).toISOString().slice(0, 10);

    const memRes1 = await clientA.createMember({
      full_name: "Active Member One",
      phone: "9876543210",
      plan_id: planA.id,
      start_date: todayStr,
      end_date: futureDate,
      status: "active"
    });
    assert.equal(memRes1.status, 201);
    memberActive = {
      id: memRes1.data.id,
      memberCode: memRes1.data.memberCode,
      full_name: "Active Member One"
    };
    assert.match(memberActive.memberCode, /^(\d{4}|[A-Z0-9]{3}-\d{6})$/);

    // Create expired member in Gym A
    const memRes2 = await clientA.createMember({
      full_name: "Expired Member Two",
      phone: "9876543211",
      plan_id: planA.id,
      start_date: pastStart,
      end_date: pastDate,
      status: "expired"
    });
    assert.equal(memRes2.status, 201);
    memberExpired = {
      id: memRes2.data.id,
      memberCode: memRes2.data.memberCode,
      full_name: "Expired Member Two"
    };

    // Create paused member in Gym A
    const memRes3 = await clientA.createMember({
      full_name: "Paused Member Three",
      phone: "9876543212",
      plan_id: planA.id,
      start_date: todayStr,
      end_date: futureDate,
      status: "paused"
    });
    assert.equal(memRes3.status, 201);
    memberPaused = {
      id: memRes3.data.id,
      memberCode: memRes3.data.memberCode,
      full_name: "Paused Member Three"
    };

    // Create member in Gym B
    const memResB = await clientB.createMember({
      full_name: "Gym B Member",
      phone: "9876543299",
      start_date: todayStr,
      end_date: futureDate,
      status: "active"
    });
    assert.equal(memResB.status, 201);
    memberGymB = {
      id: memResB.data.id,
      memberCode: memResB.data.memberCode,
      phone: "9876543299",
      full_name: "Gym B Member"
    };
  });

  it("1. Enter submits a valid Member ID with case/whitespace normalization", async () => {
    // Receptionist types member code with lowercase and whitespace: "  spa-123456  "
    const rawInput = `  ${memberActive.memberCode.toLowerCase()}  `;
    const res = await clientA.checkinConfirm({ identifier: rawInput });
    assert.equal(res.status, 201, `Check-in failed: ${JSON.stringify(res.data)}`);
    assert.equal(res.data.ok, true);
    assert.equal(res.data.memberId, memberActive.id);
    assert.equal(res.data.memberCode, memberActive.memberCode);
    assert.equal(res.data.fullName, memberActive.full_name);
    assert.ok(res.data.timeFormatted, "Must return formatted server time");
    assert.ok(res.data.recordedAt, "Must return trusted server ISO timestamp");
    assert.equal(res.data.checkInsToday, 1);
  });

  it("2. The Check In button performs the exact same action (payload via memberId / memberCode)", async () => {
    // A second active member to test button workflow
    const futureDate = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);
    const mRes = await clientA.createMember({
      full_name: "Button Checkin Member",
      phone: "9876543215",
      plan_id: planA.id,
      start_date: new Date().toISOString().slice(0, 10),
      end_date: futureDate,
      status: "active"
    });
    assert.equal(mRes.status, 201);

    const buttonRes = await clientA.checkinConfirm({ memberId: mRes.data.id });
    assert.equal(buttonRes.status, 201);
    assert.equal(buttonRes.data.memberCode, mRes.data.memberCode);
    assert.equal(buttonRes.data.checkInsToday, 2);
  });

  it("3. Successful check-ins clear and refocus the input contract", async () => {
    // Verify server returns all metadata needed for the frontend to clear input & display banner
    const res = await clientA.request("/api/attendance");
    assert.equal(res.status, 200);
    assert.ok(Array.isArray(res.data.items));
    assert.equal(res.data.checkInsToday, 2);
    const found = res.data.items.find(i => i.member_id === memberActive.id);
    assert.ok(found);
    assert.equal(found.member_code, memberActive.memberCode);
  });

  it("4. Repeated Enter presses / button clicks do not create unintended duplicates (409 Conflict)", async () => {
    // Attempt duplicate check-in for memberActive on the same day
    const dupRes = await clientA.checkinConfirm({ identifier: memberActive.memberCode });
    assert.equal(dupRes.status, 409, "Must reject duplicate check-in with HTTP 409");
    assert.equal(dupRes.data.duplicate, true);
    assert.match(dupRes.data.error, /already checked in/i);

    // Verify count did not increment
    const attRes = await clientA.request("/api/attendance");
    assert.equal(attRes.data.checkInsToday, 2, "Duplicate must not increase attendance count");
  });

  it("5. Expired, suspended, frozen, and unknown members are handled correctly", async () => {
    // 5a: Expired member
    const expRes = await clientA.checkinConfirm({ identifier: memberExpired.memberCode });
    assert.equal(expRes.status, 400);
    assert.equal(expRes.data.expired, true);
    assert.equal(expRes.data.memberId, memberExpired.id);
    assert.match(expRes.data.error, /expired/i);

    // 5b: Paused / suspended member
    const pauseRes = await clientA.checkinConfirm({ identifier: memberPaused.memberCode });
    assert.equal(pauseRes.status, 400);
    assert.equal(pauseRes.data.paused, true);
    assert.match(pauseRes.data.error, /paused|suspended/i);

    // 5c: Unknown member
    const unkRes = await clientA.checkinConfirm({ identifier: "XYZ-999999" });
    assert.equal(unkRes.status, 404);
    assert.equal(unkRes.data.notFound, true);
    assert.match(unkRes.data.error, /No member found/i);
  });

  it("6. Cross-gym searches and check-ins are denied (Multi-tenant isolation)", async () => {
    // Gym A tries to check in Gym B's member by memberId
    const crossCheckin = await clientA.checkinConfirm({ memberId: memberGymB.id });
    assert.equal(crossCheckin.status, 404, "Cross-gym check-in must return 404 Not Found");

    // Gym A tries to search Gym B's member by phone
    const crossSearch = await clientA.request(`/api/check-in/search?q=${encodeURIComponent(memberGymB.phone)}`);
    assert.equal(crossSearch.status, 200);
    assert.equal(crossSearch.data.items.length, 0, "Cross-gym member must not appear in search results");
  });

  it("7. Today's attendance count reflects actual database records", async () => {
    const att = await clientA.request("/api/attendance");
    assert.equal(att.status, 200);
    assert.equal(att.data.checkInsToday, 2);

    const dash = await clientA.request("/api/dashboard");
    assert.equal(dash.status, 200);
    assert.equal(dash.data.checkInsToday, 2);
  });

  it("8. Attendance history is preserved, filtered, and manual deletion is audited", async () => {
    const todayStr = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
    // Date range filter
    const filtered = await clientA.request(`/api/attendance?from=${todayStr}&to=${todayStr}&q=Active`);
    assert.equal(filtered.status, 200);
    assert.ok(filtered.data.items.length >= 1);
    assert.equal(filtered.data.items[0].member_name, memberActive.full_name);

    // Delete one attendance record (authorized correction)
    const recordId = filtered.data.items[0].id;
    const delRes = await clientA.request(`/api/attendance/${recordId}`, { method: "DELETE" });
    assert.equal(delRes.status, 200);
    assert.equal(delRes.data.deleted, true);

    // Verify deletion was logged in attendance audit logs
    const auditRes = await clientA.request("/api/attendance/audit");
    assert.equal(auditRes.status, 200);
    assert.ok(Array.isArray(auditRes.data.items));
    const deleteAudit = auditRes.data.items.find(l => l.action === "attendance_deleted" && l.attendance_id === recordId);
    assert.ok(deleteAudit, "Deletion must be logged in attendance_audit_logs");
    assert.match(deleteAudit.details, /Manual correction/);
  });

  it("9. Public legal pages work when logged out (HTTP 200 & no private leak)", async () => {
    const publicLegalRoutes = [
      "/about",
      "/contact",
      "/privacy",
      "/terms",
      "/data-deletion",
      "/cookies"
    ];

    for (const route of publicLegalRoutes) {
      const res = await unauthClient.request(route);
      assert.equal(res.status, 200, `${route} must return 200 OK for logged-out visitors`);
      assert.match(res.data, /<!doctype html>/i, `${route} must return the HTML document`);
    }

    // robots.txt verification
    const robotsRes = await unauthClient.request("/robots.txt");
    assert.equal(robotsRes.status, 200);
    assert.match(robotsRes.data, /Allow: \/about/);
    assert.match(robotsRes.data, /Allow: \/privacy/);
    assert.match(robotsRes.data, /Disallow: \/api\//);
    assert.match(robotsRes.data, /Sitemap:/);

    // sitemap.xml verification
    const sitemapRes = await unauthClient.request("/sitemap.xml");
    assert.equal(sitemapRes.status, 200);
    assert.match(sitemapRes.data, /<urlset/);
    assert.match(sitemapRes.data, /(https:\/\/gymledger\.abhimxnyus\.workers\.dev|https:\/\/gymledger\.online)\/privacy/);
  });

  it("10. Private dashboards and APIs remain protected against unauthenticated access", async () => {
    const protectedRoutes = [
      "/api/dashboard",
      "/api/members",
      "/api/plans",
      "/api/payments",
      "/api/attendance",
      "/api/owner/export"
    ];

    for (const route of protectedRoutes) {
      const res = await unauthClient.request(route);
      assert.equal(res.status, 401, `Unauthenticated request to ${route} must be denied with 401`);
    }
  });

  it("11. Developer contact and branding strictly matches abhimxnyus@zohomail.in", async () => {
    const contactRes = await unauthClient.request("/contact");
    assert.equal(contactRes.status, 200);
    assert.match(contactRes.data, new RegExp(DEVELOPER_EMAIL), "Contact page must contain developer email");
  });

  it("12. Data export and deletion remain correctly authorized", async () => {
    // 12a: Unauthenticated export is denied
    const unauthExport = await unauthClient.request("/api/owner/export");
    assert.equal(unauthExport.status, 401);

    // 12b: Authenticated export returns full gym data
    const authExport = await clientA.request("/api/owner/export");
    assert.equal(authExport.status, 200);
    assert.ok(authExport.data.gym);
    assert.ok(Array.isArray(authExport.data.members));
    assert.ok(Array.isArray(authExport.data.plans));
    assert.ok(Array.isArray(authExport.data.attendance));

    // 12c: Delete without correct password or confirmation is denied
    const badDelete = await clientA.request("/api/owner/delete", {
      method: "DELETE",
      body: JSON.stringify({ confirmation: "WRONG", password: "wrong" })
    });
    assert.equal(badDelete.status, 400);

    const badPassDelete = await clientA.request("/api/owner/delete", {
      method: "DELETE",
      body: JSON.stringify({ confirmation: "DELETE GYM", password: "wrongpassword123" })
    });
    assert.equal(badPassDelete.status, 403);
  });

  it("13. Existing payments, memberships, QR receipts, and ownership controls still work", async () => {
    // Record payment
    const payRes = await clientA.createPayment({
      member_id: memberActive.id,
      amount_paise: 450000,
      paid_on: new Date().toISOString().slice(0, 10),
      method: "upi",
      note: "Quarterly fee"
    });
    assert.equal(payRes.status, 201);
    const paymentId = payRes.data.id;

    // Generate QR receipt link
    const receiptLinkRes = await clientA.request(`/api/payments/${paymentId}/receipt-link`, {
      method: "POST",
      body: "{}"
    });
    assert.equal(receiptLinkRes.status, 200);
    assert.ok(receiptLinkRes.data.url);
    const receiptTokenMatch = receiptLinkRes.data.url.match(/\/r\/([a-zA-Z0-9_-]+)/);
    assert.ok(receiptTokenMatch, "Must generate valid receipt URL format");

    // Fetch public receipt endpoint
    const publicReceiptRes = await unauthClient.request(`/r/${receiptTokenMatch[1]}`);
    assert.equal(publicReceiptRes.status, 200);
    assert.match(publicReceiptRes.data, /PAYMENT RECEIPT|Spartan Fitness/i);
  });
});
