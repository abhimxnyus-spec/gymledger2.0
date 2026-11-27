import test, { describe, it } from "node:test";
import assert from "node:assert/strict";

const BASE_URL = (process.env.TEST_URL || "http://127.0.0.1:8787").trim();

class TestClient {
  constructor() {
    this.cookie = null;
  }

  async request(path, options = {}) {
    const headers = { ...options.headers };
    if (!headers["origin"]) {
      headers["origin"] = BASE_URL;
    }
    if (this.cookie) {
      headers["cookie"] = this.cookie;
    }
    if (options.body && typeof options.body === "string" && !headers["content-type"]) {
      headers["content-type"] = "application/json";
    }

    const res = await fetch(`${BASE_URL}${path}`, {
      ...options,
      headers
    });

    const setCookie = res.headers.get("set-cookie");
    if (setCookie) {
      const match = setCookie.match(/fl_session=([^;]+)/);
      if (match) {
        this.cookie = `fl_session=${match[1]}`;
      }
    }

    const contentType = res.headers.get("content-type") || "";
    let data = null;
    if (contentType.includes("application/json")) {
      data = await res.json().catch(() => null);
    } else {
      data = await res.text().catch(() => "");
    }

    return {
      status: res.status,
      headers: res.headers,
      data
    };
  }
}

describe("GymLedger — Live Onboarding Wizard End-to-End Suite", () => {
  it("Requirement 8: new signup sees the wizard, finishing it opens the dashboard, and the next login goes straight to the dashboard", async () => {
    const unique = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const gymName = `New Gym ${unique}`;
    const ownerName = "Abhimanyu Sharma";
    const email = `newowner_${unique}@gymledger.test`;
    const password = "NewGymOwnerPassword1234!";

    const client = new TestClient();

    // 1. New user signs up
    const signupRes = await client.request("/api/auth/signup", {
      method: "POST",
      headers: { "x-test-harness": "fixture" },
      body: JSON.stringify({
        gymName,
        ownerName,
        email,
        password
      })
    });

    assert.equal(signupRes.status, 201, `Signup must succeed: ${JSON.stringify(signupRes.data)}`);
    assert.ok(signupRes.data.user, "Signup must return user object");
    // Requirement 1 & 8: New signup has onboardingComplete = false
    assert.equal(signupRes.data.user.onboardingComplete, false, "New signup must have onboardingComplete = false");

    // 2. Client checks auth state after signup
    const meRes1 = await client.request("/api/auth/me");
    assert.equal(meRes1.status, 200);
    assert.equal(meRes1.data.user.onboardingComplete, false, "Session check must confirm onboardingComplete = false (shows wizard)");

    // 3. User completes the 4-step wizard:
    // data = { gymName, country, dialCode, phone, city, state, pin }
    const onboardingData = {
      gymName: "LA GYM",
      country: "India",
      dialCode: "+91",
      phone: "9796373449",
      city: "Jammu",
      state: "Jammu and Kashmir",
      pin: "181102"
    };

    const completeRes = await client.request("/api/owner/onboarding", {
      method: "PUT",
      body: JSON.stringify(onboardingData)
    });

    assert.equal(completeRes.status, 200, `Completing onboarding must return 200 OK: ${JSON.stringify(completeRes.data)}`);
    assert.equal(completeRes.data.ok, true);
    assert.equal(completeRes.data.onboardingComplete, true);
    assert.equal(completeRes.data.gymName, "LA GYM");
    assert.equal(completeRes.data.phone, "9796373449");
    assert.equal(completeRes.data.city, "Jammu");
    assert.equal(completeRes.data.state, "Jammu and Kashmir");
    assert.equal(completeRes.data.pin, "181102");
    assert.equal(completeRes.data.address, "Jammu, Jammu and Kashmir, 181102, India");

    // 4. Client checks /api/auth/me immediately after completion
    const meRes2 = await client.request("/api/auth/me");
    assert.equal(meRes2.status, 200);
    assert.equal(meRes2.data.user.onboardingComplete, true, "Profile now has onboardingComplete = true (opens dashboard)");
    assert.equal(meRes2.data.user.gymName, "LA GYM");
    assert.equal(meRes2.data.user.gymPhone, "9796373449");
    assert.equal(meRes2.data.user.gymCity, "Jammu");

    // 5. User logs out
    const logoutRes = await client.request("/api/auth/logout", {
      method: "POST",
      body: "{}"
    });
    assert.equal(logoutRes.status, 200);

    // 6. Next login: goes straight to dashboard (onboardingComplete is true)
    const loginRes = await client.request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({
        loginIdentifier: email,
        password: password
      })
    });

    assert.equal(loginRes.status, 200, "Next login must succeed");
    assert.equal(loginRes.data.user.onboardingComplete, true, "Next login must have onboardingComplete = true (skips wizard)");
    assert.equal(loginRes.data.user.gymName, "LA GYM");
    assert.equal(loginRes.data.user.gymPhone, "9796373449");
    assert.equal(loginRes.data.user.gymCity, "Jammu");
    assert.equal(loginRes.data.user.gymState, "Jammu and Kashmir");
    assert.equal(loginRes.data.user.gymPin, "181102");

    // 7. Requirement 6: Verify all three (gymName, phone, location) can be edited later in Settings
    const updateProfileRes = await client.request("/api/owner/profile", {
      method: "PUT",
      body: JSON.stringify({
        gymName: "LA FITNESS CLUB",
        ownerName: "Abhimanyu Sharma",
        phone: "9876543210",
        city: "Srinagar",
        state: "Jammu and Kashmir",
        pin: "190001",
        country: "India"
      })
    });

    assert.equal(updateProfileRes.status, 200, "Profile settings update must return 200 OK");
    assert.equal(updateProfileRes.data.gymName, "LA FITNESS CLUB");
    assert.equal(updateProfileRes.data.phone, "9876543210");
    assert.equal(updateProfileRes.data.city, "Srinagar");
    assert.equal(updateProfileRes.data.state, "Jammu and Kashmir");
    assert.equal(updateProfileRes.data.pin, "190001");
    assert.equal(updateProfileRes.data.address, "Srinagar, Jammu and Kashmir, 190001, India");
  });
});
