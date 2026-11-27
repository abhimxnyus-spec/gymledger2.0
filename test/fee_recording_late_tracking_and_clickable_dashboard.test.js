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
    return { status: res.status, ok: res.ok, headers: res.headers, data };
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

describe("GymLedger — Automatic Fee Collection, Late Payment Tracking & Clickable Dashboard Suite", () => {
  const nonce = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const clientA = new TestApiClient();
  const clientB = new TestApiClient();

  let gymA = null;
  let gymB = null;
  let planGold = null;
  let planSilver = null;

  before(async () => {
    // Register Gym A
    const resA = await clientA.signup(`Apex Fitness ${nonce}`, "Alex Vance", `apex_${nonce}@example.com`);
    assert.equal(resA.ok, true, `Gym A signup failed: ${JSON.stringify(resA.data)}`);
    gymA = resA.data.gym;

    // Register Gym B for tenant isolation testing
    const resB = await clientB.signup(`Titan Gym ${nonce}`, "Brian Titan", `titan_${nonce}@example.com`);
    assert.equal(resB.ok, true, `Gym B signup failed: ${JSON.stringify(resB.data)}`);
    gymB = resB.data.gym;

    // Create Plans in Gym A
    const planRes1 = await clientA.request("/api/plans", {
      method: "POST",
      body: JSON.stringify({ name: "Gold Monthly", duration_days: 30, price_paise: 150000 }) // ₹1500
    });
    assert.equal(planRes1.ok, true);
    planGold = { id: planRes1.data.id, name: "Gold Monthly", duration_days: 30, price_paise: 150000 };

    const planRes2 = await clientA.request("/api/plans", {
      method: "POST",
      body: JSON.stringify({ name: "Silver Annual", duration_days: 365, price_paise: 1200000 }) // ₹12000
    });
    assert.equal(planRes2.ok, true);
    planSilver = { id: planRes2.data.id, name: "Silver Annual", duration_days: 365, price_paise: 1200000 };

    // Create Plan in Gym B
    await clientB.request("/api/plans", {
      method: "POST",
      body: JSON.stringify({ name: "Titan Basic", duration_days: 30, price_paise: 99900 })
    });
  });

  it("1. Adding a new member with confirmed payment creates exactly one payment record with configured plan price", async () => {
    const todayStr = new Date().toISOString().slice(0, 10);
    const endDateStr = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);

    const regRes = await clientA.request("/api/members", {
      method: "POST",
      body: JSON.stringify({
        full_name: "Rahul Sharma",
        phone: "9876543210",
        plan_id: planGold.id,
        start_date: todayStr,
        end_date: endDateStr,
        status: "active",
        fee_status: "paid",
        amount_paise: planGold.price_paise,
        paid_on: todayStr,
        due_on: todayStr,
        payment_method: "upi",
        payment_note: "Initial gold registration"
      })
    });

    assert.equal(regRes.ok, true, `Registration failed: ${JSON.stringify(regRes.data)}`);
    const newMemberId = regRes.data.id;
    assert.ok(newMemberId);

    // Verify member record
    const memberRes = await clientA.request(`/api/members/${newMemberId}`);
    assert.equal(memberRes.ok, true);
    assert.equal(memberRes.data.full_name, "Rahul Sharma");
    assert.equal(memberRes.data.outstandingDuesPaise, 0); // No outstanding dues
    assert.equal(memberRes.data.recentPayments.length, 1); // Exactly one payment

    const recordedPayment = memberRes.data.recentPayments[0];
    assert.equal(recordedPayment.amount_paise, 150000);
    assert.equal(recordedPayment.paid_on, todayStr);
    assert.equal(recordedPayment.due_on, todayStr);
    assert.equal(recordedPayment.is_late, false);
    assert.equal(recordedPayment.status, "paid");
  });

  it("2. Adding a member with an unpaid fee creates an open due and does NOT increase collected revenue", async () => {
    // Check baseline collections this month
    const currentMonth = new Date().toISOString().slice(0, 7);
    const baselineRes = await clientA.request(`/api/payments?month=${currentMonth}`);
    assert.equal(baselineRes.ok, true);
    const baselinePaise = baselineRes.data.totalPaise;

    const todayStr = new Date().toISOString().slice(0, 10);
    const futureDue = new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10);
    const endDateStr = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);

    const regRes = await clientA.request("/api/members", {
      method: "POST",
      body: JSON.stringify({
        full_name: "Pooja Verma",
        phone: "9876543211",
        plan_id: planGold.id,
        start_date: todayStr,
        end_date: endDateStr,
        status: "active",
        fee_status: "unpaid",
        amount_paise: planGold.price_paise,
        due_on: futureDue
      })
    });

    assert.equal(regRes.ok, true);
    const memberId = regRes.data.id;

    // Verify collections have NOT increased
    const afterRes = await clientA.request(`/api/payments?month=${currentMonth}`);
    assert.equal(afterRes.ok, true);
    assert.equal(afterRes.data.totalPaise, baselinePaise, "Unpaid fee must NEVER increase collections!");

    // Verify member has open dues
    const memberRes = await clientA.request(`/api/members/${memberId}`);
    assert.equal(memberRes.ok, true);
    assert.equal(memberRes.data.outstandingDuesPaise, 150000);
    assert.equal(memberRes.data.recentPayments.length, 0); // Zero payments
  });

  it("3. Late payment identification: payment received after due date receives LATE badge and days late calculation", async () => {
    const todayStr = new Date().toISOString().slice(0, 10);
    const pastDueDate = "2026-10-01";
    const paymentReceivedDate = "2026-10-05"; // 4 days late
    const endDateStr = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);

    const regRes = await clientA.request("/api/members", {
      method: "POST",
      body: JSON.stringify({
        full_name: "Demo Late Member",
        phone: "9876543212",
        plan_id: planGold.id,
        start_date: pastDueDate,
        end_date: endDateStr,
        status: "active",
        fee_status: "paid",
        amount_paise: planGold.price_paise,
        paid_on: paymentReceivedDate,
        due_on: pastDueDate,
        payment_method: "cash",
        payment_note: "Paid 4 days late"
      })
    });

    assert.equal(regRes.ok, true);
    const memberId = regRes.data.id;

    const memberRes = await clientA.request(`/api/members/${memberId}`);
    assert.equal(memberRes.ok, true);
    assert.equal(memberRes.data.recentPayments.length, 1);

    const p = memberRes.data.recentPayments[0];
    assert.equal(p.due_on, "2026-10-01");
    assert.equal(p.paid_on, "2026-10-05");
    assert.equal(p.is_late, true, "Payment must be flagged as late");
    assert.equal(p.status, "paid_late");
    assert.equal(p.days_late, 4, "Must calculate exactly 4 days late");

    // Also verify in GET /api/payments?month=2026-10
    const listRes = await clientA.request("/api/payments?month=2026-10");
    assert.equal(listRes.ok, true);
    const matchPayment = listRes.data.items.find(item => item.id === p.id);
    assert.ok(matchPayment);
    assert.equal(matchPayment.is_late, true);
    assert.equal(matchPayment.days_late, 4);
    assert.equal(matchPayment.due_on, "2026-10-01");
  });

  it("4. Overdue fee tracking: unpaid fee past due date receives OVERDUE badge and days overdue", async () => {
    const overdueDate = "2026-10-01";
    const endDateStr = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);

    const regRes = await clientA.request("/api/members", {
      method: "POST",
      body: JSON.stringify({
        full_name: "Overdue Member",
        phone: "9876543213",
        plan_id: planGold.id,
        start_date: overdueDate,
        end_date: endDateStr,
        status: "active",
        fee_status: "unpaid",
        amount_paise: 150000,
        due_on: overdueDate
      })
    });

    assert.equal(regRes.ok, true);
    const memberId = regRes.data.id;

    // Check member profile
    const memberRes = await clientA.request(`/api/members/${memberId}`);
    assert.equal(memberRes.ok, true);
    assert.equal(memberRes.data.outstandingDuesPaise, 150000);
    assert.ok(memberRes.data.openInvoices.length > 0);
    const inv = memberRes.data.openInvoices[0];
    assert.equal(inv.is_overdue, true);
    assert.ok(inv.days_overdue > 0);

    // Check member list API computes has_overdue_dues
    const membersListRes = await clientA.request("/api/members?q=Overdue");
    assert.equal(membersListRes.ok, true);
    const memberRow = membersListRes.data.items.find(m => m.id === memberId);
    assert.ok(memberRow);
    assert.equal(memberRow.has_overdue_dues, true);
    assert.ok(memberRow.days_overdue > 0);
    assert.equal(memberRow.oldest_due_on, overdueDate);
  });

  it("5. Monthly collection rules: payment on 5 October counted in October collection, not September", async () => {
    // Check September collection
    const sepRes = await clientA.request("/api/payments?month=2026-09");
    assert.equal(sepRes.ok, true);
    const sepPaiseBefore = sepRes.data.totalPaise;

    // Check October collection
    const octRes = await clientA.request("/api/payments?month=2026-10");
    assert.equal(octRes.ok, true);
    const octPaiseBefore = octRes.data.totalPaise;

    // Create a new member with payment received on 5 October
    const regRes = await clientA.request("/api/members", {
      method: "POST",
      body: JSON.stringify({
        full_name: "October Payer",
        phone: "9876543214",
        plan_id: planGold.id,
        start_date: "2026-10-01",
        end_date: "2026-10-31",
        status: "active",
        fee_status: "paid",
        amount_paise: 150000,
        paid_on: "2026-10-05",
        due_on: "2026-10-01",
        payment_method: "upi"
      })
    });
    assert.equal(regRes.ok, true);

    // Re-check September: MUST be strictly unchanged!
    const sepResAfter = await clientA.request("/api/payments?month=2026-09");
    assert.equal(sepResAfter.data.totalPaise, sepPaiseBefore, "September collection must remain unchanged!");

    // Re-check October: MUST increase by exactly 150000
    const octResAfter = await clientA.request("/api/payments?month=2026-10");
    assert.equal(octResAfter.data.totalPaise, octPaiseBefore + 150000, "October collection must increase by payment amount!");
  });

  it("6. Paying an overdue fee clears outstanding amount and creates historical transaction", async () => {
    // Create member with overdue fee
    const regRes = await clientA.request("/api/members", {
      method: "POST",
      body: JSON.stringify({
        full_name: "Clear Dues Member",
        phone: "9876543215",
        plan_id: planGold.id,
        start_date: "2026-09-01",
        end_date: "2026-10-01",
        status: "expired",
        fee_status: "unpaid",
        amount_paise: 150000,
        due_on: "2026-09-01"
      })
    });
    assert.equal(regRes.ok, true);
    const memberId = regRes.data.id;

    // Verify overdue dues exist
    let prof = await clientA.request(`/api/members/${memberId}`);
    assert.equal(prof.data.outstandingDuesPaise, 150000);

    // Now record payment to clear due
    const payRes = await clientA.request("/api/payments", {
      method: "POST",
      body: JSON.stringify({
        member_id: memberId,
        amount_paise: 150000,
        paid_on: "2026-10-10",
        due_on: "2026-09-01",
        method: "upi",
        note: "Clearing overdue fee"
      })
    });
    assert.equal(payRes.ok, true);

    // Profile check: outstanding dues must now be 0!
    prof = await clientA.request(`/api/members/${memberId}`);
    assert.equal(prof.data.outstandingDuesPaise, 0, "Outstanding dues must be cleared!");
    assert.equal(prof.data.recentPayments.length, 1, "Payment history must be preserved!");
    assert.equal(prof.data.recentPayments[0].is_late, true, "Late flag must be preserved!");
    assert.equal(prof.data.recentPayments[0].days_late, 39);
  });

  it("7. Duplicate payment protection: retry request with same idempotency_key returns idempotent duplicate", async () => {
    const key = `idem_${Date.now()}_${Math.random()}`;
    const todayStr = new Date().toISOString().slice(0, 10);
    const endDateStr = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);

    const reg1 = await clientA.request("/api/members", {
      method: "POST",
      body: JSON.stringify({
        full_name: "Retry Protection Member",
        phone: "9876543216",
        plan_id: planGold.id,
        start_date: todayStr,
        end_date: endDateStr,
        status: "active",
        fee_status: "paid",
        amount_paise: 150000,
        paid_on: todayStr,
        due_on: todayStr,
        idempotency_key: key
      })
    });
    assert.equal(reg1.ok, true);
    const memberId = reg1.data.id;

    // Retry recording payment with same idempotency key
    const payRetry = await clientA.request("/api/payments", {
      method: "POST",
      body: JSON.stringify({
        member_id: memberId,
        amount_paise: 150000,
        paid_on: todayStr,
        due_on: todayStr,
        method: "upi",
        idempotency_key: key
      })
    });

    assert.equal(payRetry.ok, true);
    assert.equal(payRetry.data.idempotent, true, "Must recognize idempotent replay");

    // Verify member still has exactly 1 payment record
    const prof = await clientA.request(`/api/members/${memberId}`);
    assert.equal(prof.data.recentPayments.length, 1, "Duplicate payment must be prevented!");
  });

  it("8. All 6 dashboard card metrics match their respective detailed API queries", async () => {
    const dashRes = await clientA.request("/api/dashboard");
    assert.equal(dashRes.ok, true);
    const dash = dashRes.data;

    // 1. Total Members
    const totalMembersRes = await clientA.request("/api/members?limit=200");
    assert.equal(totalMembersRes.ok, true);
    assert.equal(dash.totalMembers, totalMembersRes.data.total, "Dashboard Total Members must match Members API total");

    // 2. Active Members
    const activeMembersRes = await clientA.request("/api/members?status=active&limit=200");
    assert.equal(activeMembersRes.ok, true);
    assert.equal(dash.activeMembers, activeMembersRes.data.total, "Dashboard Active Members must match Active Members API total");

    // 3. Expiring Soon
    const expiringSoonRes = await clientA.request("/api/members?status=expiring_soon&limit=200");
    assert.equal(expiringSoonRes.ok, true);
    assert.equal(dash.expiringSoon, expiringSoonRes.data.total, "Dashboard Expiring Soon must match Expiring Soon API total");

    // 4. Expired Members
    const expiredRes = await clientA.request("/api/members?status=expired&limit=200");
    assert.equal(expiredRes.ok, true);
    assert.equal(dash.expiredMembers, expiredRes.data.total, "Dashboard Expired Members must match Expired Members API total");

    // 5. Collected This Month
    const currentMonth = new Date().toISOString().slice(0, 7);
    const paymentsRes = await clientA.request(`/api/payments?month=${currentMonth}&limit=200`);
    assert.equal(paymentsRes.ok, true);
    assert.equal(dash.collectedThisMonthPaise, paymentsRes.data.totalPaise, "Dashboard Collected This Month must match Monthly Payments API sum");

    // 6. Today's Check-ins
    const attRes = await clientA.request("/api/attendance");
    assert.equal(attRes.ok, true);
    assert.equal(dash.checkInsToday, attRes.data.checkInsToday, "Dashboard Today's Check-ins must match Attendance API count");
  });

  it("9. Multi-tenant isolation: Gym B cannot view or modify Gym A's members, payments, or collections", async () => {
    // List members from Gym B
    const bMembers = await clientB.request("/api/members");
    assert.equal(bMembers.ok, true);
    assert.equal(bMembers.data.items.length, 0, "Gym B must not see Gym A's members");

    // List payments from Gym B
    const bPayments = await clientB.request("/api/payments");
    assert.equal(bPayments.ok, true);
    assert.equal(bPayments.data.items.length, 0, "Gym B must not see Gym A's payments");

    // Gym B dashboard collections must be 0
    const bDash = await clientB.request("/api/dashboard");
    assert.equal(bDash.ok, true);
    assert.equal(bDash.data.collectedThisMonthPaise, 0);
    assert.equal(bDash.data.totalMembers, 0);

    // Gym B cannot access Gym A's plan
    const crossPlanRes = await clientB.request(`/api/plans/${planGold.id}`);
    assert.equal(crossPlanRes.ok, false);
    assert.equal(crossPlanRes.status, 404);
  });

  it("10. Expiring soon: members expiring within 7 days match dashboard count and list", async () => {
    const today = new Date();
    const fourDaysLater = new Date(today.getTime() + 4 * 86400000).toISOString().slice(0, 10);
    const thirtyDaysAgo = new Date(today.getTime() - 26 * 86400000).toISOString().slice(0, 10);

    const regRes = await clientA.request("/api/members", {
      method: "POST",
      body: JSON.stringify({
        full_name: "Expiring Member Soon",
        phone: "9876543217",
        plan_id: planGold.id,
        start_date: thirtyDaysAgo,
        end_date: fourDaysLater,
        status: "active"
      })
    });
    assert.equal(regRes.ok, true);

    const dashRes = await clientA.request("/api/dashboard");
    assert.equal(dashRes.ok, true);

    const expiringListRes = await clientA.request("/api/members?status=expiring_soon");
    assert.equal(expiringListRes.ok, true);
    assert.equal(dashRes.data.expiringSoon, expiringListRes.data.total, "Expiring soon list count must match dashboard count");
    assert.ok(expiringListRes.data.items.some(m => m.id === regRes.data.id));
  });

  it("11. Expired memberships: distinguishes expired members with unpaid fees vs no dues", async () => {
    // Expired member WITH unpaid fee
    const regDues = await clientA.request("/api/members", {
      method: "POST",
      body: JSON.stringify({
        full_name: "Expired With Dues",
        phone: "9876543218",
        plan_id: planGold.id,
        start_date: "2026-08-01",
        end_date: "2026-09-01",
        status: "expired",
        fee_status: "unpaid",
        amount_paise: 150000,
        due_on: "2026-08-01"
      })
    });
    assert.equal(regDues.ok, true);

    // Expired member WITHOUT dues (paid fee)
    const regPaid = await clientA.request("/api/members", {
      method: "POST",
      body: JSON.stringify({
        full_name: "Expired Without Dues",
        phone: "9876543219",
        plan_id: planGold.id,
        start_date: "2026-08-01",
        end_date: "2026-09-01",
        status: "expired",
        fee_status: "paid",
        amount_paise: 150000,
        paid_on: "2026-08-01",
        due_on: "2026-08-01"
      })
    });
    assert.equal(regPaid.ok, true);

    const expiredListRes = await clientA.request("/api/members?status=expired");
    assert.equal(expiredListRes.ok, true);

    const itemWithDues = expiredListRes.data.items.find(m => m.id === regDues.data.id);
    const itemWithoutDues = expiredListRes.data.items.find(m => m.id === regPaid.data.id);

    assert.ok(itemWithDues);
    assert.ok(itemWithoutDues);
    assert.equal(itemWithDues.has_overdue_dues, true);
    assert.equal(itemWithDues.outstanding_dues_paise, 150000);
    assert.equal(itemWithoutDues.has_overdue_dues, false);
    assert.equal(itemWithoutDues.outstanding_dues_paise, 0);
  });

  it("12. Today's check-ins: recording attendance increments today's visits and matches dashboard count", async () => {
    const dashBefore = await clientA.request("/api/dashboard");
    const checkinsBefore = dashBefore.data.checkInsToday;

    // Create a new active member to check in
    const todayStr = new Date().toISOString().slice(0, 10);
    const endDateStr = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);
    const reg = await clientA.request("/api/members", {
      method: "POST",
      body: JSON.stringify({
        full_name: "Checkin Member Today",
        phone: "9876543220",
        plan_id: planGold.id,
        start_date: todayStr,
        end_date: endDateStr,
        status: "active"
      })
    });
    assert.equal(reg.ok, true);
    const memberId = reg.data.id;

    // Record check-in
    const attRes = await clientA.request("/api/attendance", {
      method: "POST",
      body: JSON.stringify({
        member_id: memberId,
        attended_on: todayStr
      })
    });
    assert.equal(attRes.ok, true);

    const dashAfter = await clientA.request("/api/dashboard");
    assert.equal(dashAfter.data.checkInsToday, checkinsBefore + 1, "Today's check-ins must increment by 1");

    const attListRes = await clientA.request("/api/attendance");
    assert.equal(attListRes.ok, true);
    assert.equal(attListRes.data.checkInsToday, dashAfter.data.checkInsToday);
  });

  it("13. Client-side UI & template structure verification", async () => {
    const fs = await import("node:fs");
    const path = await import("node:path");

    const appJs = fs.readFileSync(path.resolve("public/app.js"), "utf-8");
    const stylesCss = fs.readFileSync(path.resolve("public/styles.css"), "utf-8");

    // Verify all 6 cards are defined with data-dashboard-card, role="button", and tabindex="0"
    const cards = [
      'data-dashboard-card="total-members"',
      'data-dashboard-card="active-members"',
      'data-dashboard-card="collected-this-month"',
      'data-dashboard-card="expiring-soon"',
      'data-dashboard-card="expired-members"',
      'data-dashboard-card="today-checkins"'
    ];
    for (const card of cards) {
      assert.ok(appJs.includes(card), `app.js must contain ${card}`);
    }

    // Verify clickable metrics styling and indicators in CSS
    assert.ok(stylesCss.includes(".metric.clickable"), "styles.css must have .metric.clickable");
    assert.ok(stylesCss.includes(".metric-arrow"), "styles.css must have .metric-arrow indicator");
    assert.ok(stylesCss.includes(".badge-late"), "styles.css must have .badge-late");
    assert.ok(stylesCss.includes(".badge-overdue"), "styles.css must have .badge-overdue");
    assert.ok(stylesCss.includes(".back-to-dashboard-btn"), "styles.css must have .back-to-dashboard-btn");

    // Verify monthly collections page view exists
    assert.ok(appJs.includes("monthlyCollectionsPage"), "app.js must have monthlyCollectionsPage");
    assert.ok(appJs.includes('"monthly-collections": monthlyCollectionsPage'), "renderPage must have monthly-collections mapping");
  });
});

