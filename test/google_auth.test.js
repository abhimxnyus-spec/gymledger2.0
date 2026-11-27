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
}

describe("GymLedger — Google Login Removal & Disabled OAuth Verification Suite", () => {
  const client = new TestClient();

  it("1. GET /api/auth/google/config explicitly reports Google auth as disabled", async () => {
    const res = await client.request("/api/auth/google/config");
    assert.equal(res.status, 200, "Must return HTTP 200 OK");
    assert.equal(res.data.enabled, false, "Google auth enabled must be false");
    assert.match(res.data.message, /disabled/i, "Must provide clear message that Google auth is disabled");
  });

  it("2. POST /api/auth/google is rejected with 403 Forbidden and GOOGLE_AUTH_DISABLED", async () => {
    const res = await client.request("/api/auth/google", {
      method: "POST",
      body: JSON.stringify({
        credential: "mock-google-token"
      })
    });
    assert.equal(res.status, 403, "Direct POST to /api/auth/google must return 403 Forbidden");
    assert.equal(res.data.code, "GOOGLE_AUTH_DISABLED", "Must return GOOGLE_AUTH_DISABLED error code");
    assert.match(res.data.error, /Google sign-in is disabled/i);
  });

  it("3. Google authentication cannot provision new gym-owner accounts or workspaces", async () => {
    const attemptedUser = {
      sub: `google_attempt_${Date.now()}`,
      email: `google.attempt.${Date.now()}@example.com`,
      name: "Attempted Owner"
    };

    const res = await client.request("/api/auth/google", {
      method: "POST",
      headers: {
        "x-mock-google-user": JSON.stringify(attemptedUser)
      },
      body: JSON.stringify({
        credential: "mock-google-token",
        gymName: "Unauthorized Google Gym"
      })
    });

    assert.equal(res.status, 403, "Must reject account creation via Google OAuth");
    assert.equal(res.data.code, "GOOGLE_AUTH_DISABLED");
    assert.equal(client.cookie, null, "No session cookie must be issued");
  });

  it("4. Google sign-in buttons and GSI script are removed from frontend landing and auth pages", async () => {
    const htmlRes = await client.request("/");
    assert.equal(htmlRes.status, 200);
    assert.doesNotMatch(
      htmlRes.data,
      /accounts\.google\.com\/gsi\/client/,
      "Google GSI client script must not be loaded in index.html"
    );

    const appRes = await client.request("/app.js");
    assert.equal(appRes.status, 200);
    assert.doesNotMatch(
      appRes.data,
      /<div id="google-auth-container"/,
      "Google auth container must be removed from auth page"
    );
  });

  it("5. Account recovery: Existing users can establish a password via password reset", async () => {
    const recoveryEmail = `recovered_google_user_${Date.now()}@example.com`;
    const setupClient = new TestClient();

    // Create a user fixture representing a previously existing account
    const fixtureRes = await setupClient.request("/api/auth/signup", {
      method: "POST",
      headers: { "x-test-harness": "fixture" },
      body: JSON.stringify({
        gymName: "Legacy Gym",
        ownerName: "Legacy Owner",
        email: recoveryEmail,
        password: "TempLegacyPassword123!"
      })
    });
    assert.equal(fixtureRes.status, 201);

    // Request password reset
    const resetReq = await client.request("/api/auth/password-reset/request", {
      method: "POST",
      body: JSON.stringify({ loginIdentifier: recoveryEmail })
    });
    assert.equal(resetReq.status, 200);
    assert.ok(resetReq.data.debugToken, "Local environment returns debug token for testing");

    // Complete password reset
    const newPassword = "BrandNewSecurePassword123!";
    const confirmRes = await client.request("/api/auth/password-reset/confirm", {
      method: "POST",
      body: JSON.stringify({
        token: resetReq.data.debugToken,
        newPassword
      })
    });
    assert.equal(confirmRes.status, 200);

    // Now log in with email and new password
    const loginClient = new TestClient();
    const loginRes = await loginClient.request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({
        loginIdentifier: recoveryEmail,
        password: newPassword
      })
    });
    assert.equal(loginRes.status, 200, "Owner can successfully log in using standard credentials");
    assert.equal(loginRes.data.user.email, recoveryEmail);
  });

  it("6. Unrelated Google integrations (Google Places API) remain functional and unaffected", async () => {
    const placesRes = await client.request("/api/public/gyms/nearby", {
      method: "POST",
      headers: { "x-test-places-key": "gymledger-mock-places-key" },
      body: JSON.stringify({
        latitude: 12.9716,
        longitude: 77.5946,
        radiusKm: 10
      })
    });
    assert.equal(placesRes.status, 200, "Public nearby gyms endpoint must return HTTP 200 OK");
    assert.equal(placesRes.data.ok, true);
    assert.ok(Array.isArray(placesRes.data.places), "Must return places array");
  });
});
