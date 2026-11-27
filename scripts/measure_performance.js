import { performance } from "node:perf_hooks";

const BASE_URL = process.env.TEST_BASE_URL || "http://127.0.0.1:8787";

class PerformanceBenchmark {
  constructor(baseUrl = BASE_URL) {
    this.baseUrl = baseUrl;
    this.cookie = null;
    this.gymId = null;
  }

  async request(path, options = {}) {
    const tStart = performance.now();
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
    const duration = Math.round((performance.now() - tStart) * 10) / 10;
    const setCookie = res.headers.get("set-cookie");
    if (setCookie) {
      const match = setCookie.match(/fl_session=[^;]+/);
      if (match) this.cookie = match[0];
    }
    const serverTiming = res.headers.get("server-timing") || "";
    let data = null;
    const contentType = res.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      data = await res.json().catch(() => null);
    } else {
      data = await res.text().catch(() => null);
    }
    return {
      status: res.status,
      duration,
      serverTiming,
      path,
      data
    };
  }

  async setup() {
    const suffix = Math.floor(1000 + Math.random() * 9000);
    const email = `perf_owner_${suffix}@gymledger.online`;
    const signupRes = await this.request("/api/auth/signup", {
      method: "POST",
      headers: { "x-test-harness": "fixture" },
      body: JSON.stringify({
        gymName: `Perf Gym ${suffix}`,
        ownerName: "Performance Auditor",
        email,
        password: "Password123456!"
      })
    });
    if (signupRes.data && signupRes.data.user) {
      this.gymId = signupRes.data.user.gym_id || signupRes.data.user.gymId;
    }
    // Load sample data so the database has realistic data
    await this.request("/api/sample-data/load", { method: "POST" });
  }

  // Simulate client-side withSaveToggle as currently implemented in public/app.js:
  async simulateWithSaveToggle(asyncFn, loadingDuration = 550, successDuration = 750) {
    const tStart = performance.now();
    const res = await asyncFn();
    const elapsed = performance.now() - tStart;
    if (elapsed < loadingDuration) {
      await new Promise(r => setTimeout(r, loadingDuration - elapsed));
    }
    await new Promise(r => setTimeout(r, successDuration));
    return res;
  }
}

async function runBenchmark(isBefore = true) {
  const bm = new PerformanceBenchmark();
  await bm.setup();

  const results = [];

  // Helper to record an action
  async function measureAction(name, actionFn) {
    const requests = [];
    const tStart = performance.now();
    await actionFn(requests);
    const totalTime = Math.round(performance.now() - tStart);
    const sorted = [...requests].sort((a, b) => b.duration - a.duration);
    const slowest = sorted[0] ? `${sorted[0].path} (${sorted[0].duration}ms)` : "none";
    results.push({
      action: name,
      requestsCount: requests.length,
      slowestRequest: slowest,
      totalTimeMs: totalTime,
      isSlow: totalTime > (name.includes("Opening") ? 1500 : 500)
    });
  }

  // Fetch plan for member tests
  const plansRes = await bm.request("/api/plans");
  const plan = plansRes.data?.items?.[0] || { id: "default_plan" };

  let testMemberId = null;
  let testMemberNumber = null;

  // 1. Add member
  await measureAction("Add member", async (reqs) => {
    const addFn = async () => {
      const r1 = await bm.request("/api/members", {
        method: "POST",
        body: JSON.stringify({
          full_name: "Benchmarking Member",
          phone: "9988776655",
          plan_id: plan.id,
          status: "active",
          start_date: "2026-10-01",
          end_date: "2027-10-01"
        })
      });
      reqs.push(r1);
      testMemberId = r1.data?.id;
      testMemberNumber = r1.data?.member_number || "0004";
      return r1;
    };
    if (isBefore) {
      await bm.simulateWithSaveToggle(addFn, 550, 750);
      // Client reloads members:
      const r2 = await bm.request("/api/members?page=1&limit=20");
      reqs.push(r2);
    } else {
      await addFn();
    }
  });

  // 2. Check-in (type a Member ID and press Enter)
  await measureAction("Check-in (enter Member ID)", async (reqs) => {
    const checkinFn = async () => {
      const r1 = await bm.request("/api/check-in/confirm", {
        method: "POST",
        body: JSON.stringify({ identifier: testMemberNumber || "0001" })
      });
      reqs.push(r1);
      return r1;
    };
    if (isBefore) {
      await bm.simulateWithSaveToggle(checkinFn, 400, 750);
      // Client reloads attendance table:
      const r2 = await bm.request("/api/attendance");
      reqs.push(r2);
    } else {
      await checkinFn();
    }
  });

  // 3. Edit member
  await measureAction("Edit member", async (reqs) => {
    const editFn = async () => {
      const r1 = await bm.request(`/api/members/${testMemberId}`, {
        method: "PUT",
        body: JSON.stringify({
          full_name: "Benchmarking Member Edited",
          phone: "9988776655",
          city: "Jammu"
        })
      });
      reqs.push(r1);
      return r1;
    };
    if (isBefore) {
      await bm.simulateWithSaveToggle(editFn, 550, 750);
      const r2 = await bm.request("/api/members?page=1&limit=20");
      reqs.push(r2);
    } else {
      await editFn();
    }
  });

  // 4. Record a payment
  await measureAction("Record a payment", async (reqs) => {
    const payFn = async () => {
      const r1 = await bm.request("/api/payments", {
        method: "POST",
        body: JSON.stringify({
          member_id: testMemberId,
          amount_paise: 250000,
          paid_on: "2026-10-29",
          method: "cash"
        })
      });
      reqs.push(r1);
      return r1;
    };
    if (isBefore) {
      await bm.simulateWithSaveToggle(payFn, 550, 750);
      // Client calls loadData on payments:
      const r2 = await bm.request("/api/payments");
      const r3 = await bm.request("/api/members");
      reqs.push(r2, r3);
    } else {
      await payFn();
    }
  });

  // 5. Renew member
  await measureAction("Renew", async (reqs) => {
    const renewFn = async () => {
      const r1 = await bm.request(`/api/members/${testMemberId}/renew`, {
        method: "POST",
        body: JSON.stringify({
          plan_id: plan.id,
          start_date: "2027-10-01",
          end_date: "2028-10-01",
          amount_paise: 300000,
          payment_method: "upi"
        })
      });
      reqs.push(r1);
      return r1;
    };
    if (isBefore) {
      await bm.simulateWithSaveToggle(renewFn, 550, 750);
      const r2 = await bm.request("/api/members?page=1&limit=20");
      reqs.push(r2);
    } else {
      await renewFn();
    }
  });

  // 6. Delete member
  await measureAction("Delete member", async (reqs) => {
    const r1 = await bm.request(`/api/members/${testMemberId}`, {
      method: "DELETE"
    });
    reqs.push(r1);
    if (isBefore) {
      const r2 = await bm.request("/api/members?page=1&limit=20");
      reqs.push(r2);
    }
  });

  // 7. Opening Overview
  await measureAction("Opening Overview", async (reqs) => {
    if (isBefore) {
      // Sequential calls currently in loadData() on dashboard
      const r1 = await bm.request("/api/dashboard");
      const r2 = await bm.request("/api/plans");
      const r3 = await bm.request("/api/trainers");
      reqs.push(r1, r2, r3);
    } else {
      // Parallel / cached
      const [r1, r2, r3] = await Promise.all([
        bm.request("/api/dashboard"),
        bm.request("/api/plans"),
        bm.request("/api/trainers")
      ]);
      reqs.push(r1, r2, r3);
    }
  });

  // 8. Opening All Members
  await measureAction("Opening All Members", async (reqs) => {
    const r1 = await bm.request("/api/members?page=1&limit=20");
    reqs.push(r1);
  });

  // 9. Opening Fees & Payments
  await measureAction("Opening Fees & Payments", async (reqs) => {
    if (isBefore) {
      // Sequential in loadData()
      const r1 = await bm.request("/api/payments");
      const r2 = await bm.request("/api/members");
      reqs.push(r1, r2);
    } else {
      const r1 = await bm.request("/api/payments");
      reqs.push(r1);
    }
  });

  // 10. Opening Monthly Collections
  await measureAction("Opening Monthly Collections", async (reqs) => {
    if (isBefore) {
      const r1 = await bm.request("/api/payments?month=2026-10&limit=200");
      const r2 = await bm.request("/api/members");
      reqs.push(r1, r2);
    } else {
      const r1 = await bm.request("/api/payments?month=2026-10&limit=200");
      reqs.push(r1);
    }
  });

  // 11. Search and Filter on All Members
  await measureAction("Search & Filter All Members", async (reqs) => {
    const r1 = await bm.request("/api/members?q=Sample&status=active&page=1&limit=20");
    reqs.push(r1);
  });

  console.log(JSON.stringify({ isBefore, results }, null, 2));
}

runBenchmark(process.argv.includes("--before"));
