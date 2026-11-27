import test from "node:test";
import assert from "node:assert/strict";

const BASE_URL = (process.env.TEST_BASE_URL || "http://127.0.0.1:8787").trim();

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
}

test("Sample Data Management & Isolation Suite", async (t) => {
  const client = new TestClient();
  const gymSuffix = Math.floor(1000 + Math.random() * 9000);
  const email = `sample_owner_${gymSuffix}@gymledger.online`;

  await t.test("Register a test gym owner", async () => {
    const res = await client.signup(`Sample Test Gym ${gymSuffix}`, "Sample Tester", email);
    assert.ok(res.status === 200 || res.status === 201, "Registration should succeed");
    assert.ok(client.cookie, "Session cookie should be received");
  });

  await t.test("Load sample data for the new gym workspace", async () => {
    const res = await client.request("/api/sample-data/load", {
      method: "POST"
    });
    assert.ok(res.status === 200 || res.status === 201, "Loading sample data should return 200/201");
    assert.ok(res.data.ok, "Should return ok: true");
    assert.ok(res.data.message, "Should return confirmation message");
  });

  await t.test("Verify sample members, plan, and trainer exist and are labeled with (Sample)", async () => {
    const mRes = await client.request("/api/members");
    assert.equal(mRes.status, 200);
    const sampleMembers = (mRes.data.items || []).filter(m => m.full_name.includes("(Sample)"));
    assert.equal(sampleMembers.length, 3, "Exactly 3 sample members should be present");

    const pRes = await client.request("/api/plans");
    assert.equal(pRes.status, 200);
    const samplePlans = (pRes.data.items || []).filter(p => p.name.includes("(Sample)"));
    assert.ok(samplePlans.length >= 1, "Sample plan should be present");

    const tRes = await client.request("/api/trainers");
    assert.equal(tRes.status, 200);
    const sampleTrainers = (tRes.data.items || []).filter(tr => tr.name.includes("(Sample)"));
    assert.ok(sampleTrainers.length >= 1, "Sample trainer should be present");
  });

  await t.test("Clear sample data cleanly without affecting non-sample data", async () => {
    // Fetch an existing plan ID
    const plansRes = await client.request("/api/plans");
    const plan = plansRes.data.items?.[0];

    // Add one real member first
    const realRes = await client.request("/api/members", {
      method: "POST",
      body: JSON.stringify({
        full_name: "Permanent Real Member",
        phone: "9123456789",
        plan_id: plan ? plan.id : undefined,
        status: "active",
        start_date: "2026-10-01",
        end_date: "2026-10-31"
      })
    });
    assert.equal(realRes.status, 201, "Real member creation should succeed");

    // Now clear sample data
    const clearRes = await client.request("/api/sample-data/clear", {
      method: "POST"
    });
    assert.equal(clearRes.status, 200, "Clear sample data should succeed");
    assert.ok(clearRes.data.ok);

    // Verify sample members are deleted, but Real Member remains
    const mRes = await client.request("/api/members");
    const sampleMembers = (mRes.data.items || []).filter(m => m.full_name.includes("(Sample)"));
    assert.equal(sampleMembers.length, 0, "No sample members should remain");

    const realMembers = (mRes.data.items || []).filter(m => m.full_name === "Permanent Real Member");
    assert.equal(realMembers.length, 1, "Real member must be preserved");
  });
});
