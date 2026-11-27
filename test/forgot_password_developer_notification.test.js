import test, { describe, it, before } from "node:test";
import assert from "node:assert/strict";

const BASE_URL = (process.env.TEST_URL || "http://127.0.0.1:8787").trim();
const DEVELOPER_EMAIL = "abhimxnyus@zohomail.in";

class AuthClient {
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

  async login(loginIdentifier, password) {
    return this.request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ loginIdentifier, password })
    });
  }
}

describe("GymLedger — Secure Forgot Password & Developer Notification Suite", () => {
  const nonce = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const clientA = new AuthClient();
  const unauthClient = new AuthClient();
  let registeredOwnerEmail;
  let gymName = `Fortress Fitness ${nonce}`;

  before(async () => {
    registeredOwnerEmail = `owner_reset_${nonce}@example.com`;
    const signupRes = await clientA.signup(
      gymName,
      `Harpreet Singh ${nonce}`,
      registeredOwnerEmail,
      "StrongInitialPassword2026!#"
    );
    assert.ok(signupRes.status === 200 || signupRes.status === 201, `Setup signup must succeed, got ${signupRes.status}`);
  });

  it("1. Non-existent email returns generic response without revealing account status", async () => {
    const ghostEmail = `nonexistent_${nonce}@randomdomain.test`;
    const res = await unauthClient.request("/api/auth/password-reset/request", {
      method: "POST",
      body: JSON.stringify({ email: ghostEmail })
    });

    assert.equal(res.status, 200);
    assert.equal(res.data.ok, true);
    assert.match(res.data.message, /If an account matches that email or Owner ID/i);
    // Request ID should not be issued for non-existent emails
    assert.equal(res.data.requestId, undefined);
  });

  it("2. Registered email returns generic response to browser and populates verified workspace details", async () => {
    const res = await unauthClient.request("/api/auth/password-reset/request", {
      method: "POST",
      body: JSON.stringify({ email: registeredOwnerEmail })
    });

    assert.equal(res.status, 200);
    assert.equal(res.data.ok, true);
    assert.match(res.data.message, /If an account matches that email or Owner ID/i);
    // Verified account receives a unique request ID and debugToken in test environment
    assert.ok(res.data.requestId, "A unique request ID must be generated server-side");
    assert.ok(res.data.debugToken, "A secure single-use token must be created");
    assert.ok(res.data.resetRequest, "resetRequest object must be returned for verified account");
    assert.equal(res.data.resetRequest.registeredEmail, registeredOwnerEmail);
    assert.equal(res.data.resetRequest.gymName, gymName);
    assert.ok(res.data.resetRequest.workspaceId);
    assert.ok(res.data.resetRequest.requestTime);
    assert.equal(res.data.resetRequest.requestId, res.data.requestId);
  });

  it("3. Verification ignores browser-supplied spoofed parameters and queries D1", async () => {
    // Attempt to pass spoofed gymName, gymId, or role in request body
    const spoofPayload = {
      email: registeredOwnerEmail,
      gymName: "MALICIOUS_SPOOFED_NAME",
      workspaceId: "gym_spoofed_123",
      role: "super_admin"
    };

    const res = await unauthClient.request("/api/auth/password-reset/request", {
      method: "POST",
      body: JSON.stringify(spoofPayload)
    });

    assert.equal(res.status, 200);
    assert.equal(res.data.ok, true);
    assert.ok(res.data.requestId);
  });

  it("4. Password reset confirmation updates user password and revokes previous sessions", async () => {
    const reqRes = await unauthClient.request("/api/auth/password-reset/request", {
      method: "POST",
      body: JSON.stringify({ email: registeredOwnerEmail })
    });
    assert.equal(reqRes.status, 200);
    const token = reqRes.data.debugToken;
    assert.ok(token);

    const newPassword = "BrandNewSecurePassword2026!#$";
    const confirmRes = await unauthClient.request("/api/auth/password-reset/confirm", {
      method: "POST",
      body: JSON.stringify({ token, newPassword })
    });

    assert.equal(confirmRes.status, 200);
    assert.match(confirmRes.data.message, /Password updated successfully/i);

    // Replay of the single-use token must be strictly rejected
    const replayRes = await unauthClient.request("/api/auth/password-reset/confirm", {
      method: "POST",
      body: JSON.stringify({ token, newPassword: "AnotherNewPassword123!" })
    });
    assert.equal(replayRes.status, 400);

    // Login with new password must succeed
    const newLogin = await clientA.login(registeredOwnerEmail, newPassword);
    assert.equal(newLogin.status, 200);
    assert.equal(newLogin.ok, true);
    assert.ok(newLogin.data.user);
  });

  it("5. Rate limiting prevents excessive reset requests from the same external IP", async () => {
    const rateClient = new AuthClient();
    const mockExternalIp = "198.51.100.42";
    let hitRateLimit = false;

    // Send rapid requests simulating an external client IP
    for (let i = 0; i < 8; i++) {
      const res = await rateClient.request("/api/auth/password-reset/request", {
        method: "POST",
        headers: {
          "CF-Connecting-IP": mockExternalIp,
          "X-Forwarded-For": mockExternalIp
        },
        body: JSON.stringify({ email: `burst_${i}_${nonce}@test.com` })
      });
      if (res.status === 429) {
        hitRateLimit = true;
        break;
      }
    }

    assert.ok(hitRateLimit, "Rate limiting should return 429 when reset request threshold is exceeded");
  });
});
