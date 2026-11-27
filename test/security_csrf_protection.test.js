import test, { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const srcPath = path.resolve(__dirname, "..", "src", "index.js");
const src = fs.readFileSync(srcPath, "utf-8");

import {
  sameOrigin,
  routeApi
} from "../src/index.js";

describe("GymLedger — Security Audit Fix: CSRF Protection & Cookie Flags (SEC-05)", () => {
  it("1. Session cookies enforce HttpOnly, Secure, and SameSite=Lax (or Strict for super_admin)", () => {
    // Inspect sessionCookie definition
    const cookieIdx = src.indexOf("function sessionCookie(");
    assert.ok(cookieIdx !== -1, "sessionCookie function must be defined");
    const cookieBody = src.slice(cookieIdx, cookieIdx + 600);

    assert.ok(cookieBody.includes("HttpOnly"), "Session cookie must include HttpOnly");
    assert.ok(cookieBody.includes("Secure"), "Session cookie must include Secure");
    assert.ok(cookieBody.includes("SameSite="), "Session cookie must include SameSite attribute");
    assert.ok(cookieBody.includes("Domain=.gymledger.online"), "Production session cookie must be scoped to .gymledger.online");
    assert.ok(cookieBody.includes("Path=/"), "Session cookie must have Path=/");
  });

  it("2. sameOrigin approves same-origin and verified GymLedger production and preview domains", () => {
    const makeReq = (headers, url = "https://gymledger.online/api/members") => {
      return new Request(url, { headers });
    };

    // Exact production domain
    assert.equal(sameOrigin(makeReq({ "Origin": "https://gymledger.online" })), true);

    // www subdomain
    assert.equal(sameOrigin(makeReq({ "Origin": "https://www.gymledger.online" })), true);

    // Cloudflare Pages authorized preview deployment
    assert.equal(sameOrigin(makeReq({ "Origin": "https://preview-123.gymledger-web.pages.dev" })), true);
    assert.equal(sameOrigin(makeReq({ "Origin": "https://gymledger-web.pages.dev" })), true);

    // Sec-Fetch-Site same-origin header (browser verified)
    assert.equal(sameOrigin(makeReq({ "sec-fetch-site": "same-origin" })), true);

    // Localhost development
    assert.equal(sameOrigin(makeReq({ "Origin": "http://localhost:8787" }, "http://localhost:8787/api/members")), true);
    assert.equal(sameOrigin(makeReq({ "Origin": "http://127.0.0.1:8787" }, "http://127.0.0.1:8787/api/members")), true);
  });

  it("3. sameOrigin strictly rejects untrusted third-party and attacker origins", () => {
    const makeReq = (headers, url = "https://gymledger.online/api/members") => {
      return new Request(url, { headers });
    };

    // Malicious external site
    assert.equal(sameOrigin(makeReq({ "Origin": "https://evil.com" })), false);

    // Attacker on Cloudflare Pages (not gymledger-web)
    assert.equal(sameOrigin(makeReq({ "Origin": "https://attacker.pages.dev" })), false);
    assert.equal(sameOrigin(makeReq({ "Origin": "https://fake-gymledger.pages.dev" })), false);

    // Phishing / spoofed domain
    assert.equal(sameOrigin(makeReq({ "Origin": "https://notgymledger.online" })), false);
    assert.equal(sameOrigin(makeReq({ "Origin": "https://gymledger.online.evil.com" })), false);

    // Malicious Referer header
    assert.equal(sameOrigin(makeReq({ "Referer": "https://attacker.com/csrf-poc" })), false);
  });

  it("4. Global CSRF check guards all mutation methods (POST, PUT, PATCH, DELETE) at top of routeApi", () => {
    assert.ok(
      src.includes('const isStateChanging = method === "POST" || method === "PUT" || method === "PATCH" || method === "DELETE";'),
      "Must check all state-changing HTTP methods"
    );
    assert.ok(
      src.includes('if (!isExempt && !sameOrigin(request)) {'),
      "Must enforce sameOrigin for all non-exempt mutation requests"
    );
    assert.ok(
      src.includes('return fail("Cross-site request forgery blocked.", 403);'),
      "Cross-origin mutation must return 403 Forbidden"
    );
  });

  it("5. Non-cookie routes (Cashfree Webhook & Developer API keys) are exempt from browser Origin requirement", () => {
    // Check that Cashfree webhook is exempted from Origin check
    assert.ok(
      src.includes('const isCashfreeWebhook = path === "/api/webhooks/cashfree";'),
      "Cashfree webhook must be exempted from browser Origin requirement"
    );

    // Check that Developer API key requests are exempted
    assert.ok(
      src.includes('const isDeveloperApiKey = path.startsWith("/api/v1/") && (authHeader.startsWith("Bearer gl_") || Boolean(apiKeyHeader));'),
      "Developer API key requests must be exempted from browser Origin requirement"
    );
  });

  it("6. Live invocation test: untrusted Origin on mutation returns HTTP 403", async () => {
    // Create mock request to /api/members with attacker origin
    const req = new Request("https://gymledger.online/api/members", {
      method: "POST",
      headers: {
        "Origin": "https://evil-attacker.com",
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ name: "Malicious Member" })
    });

    const mockEnv = {
      DB: { prepare: () => ({ bind: () => ({ first: async () => null, run: async () => ({}) }) }) }
    };

    const res = await routeApi(req, mockEnv);
    assert.equal(res.status, 403, "Must return HTTP 403 Forbidden for cross-origin mutation");
    const json = await res.json();
    assert.equal(json.error, "Cross-site request forgery blocked.");
  });

  it("7. Live invocation test: Cashfree webhook is not blocked by CSRF Origin check", async () => {
    // Create mock Cashfree webhook request without Origin header
    const req = new Request("https://gymledger.online/api/webhooks/cashfree", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
        // No Origin header, like real server-to-server webhook
      },
      body: JSON.stringify({ event: "PAYMENT_SUCCESS_WEBHOOK" })
    });

    const mockEnv = {
      // Missing CASHFREE_SECRET_KEY triggers SEC-01 safe 503 check, proving it passed CSRF check!
      CASHFREE_SECRET_KEY: null
    };

    const res = await routeApi(req, mockEnv);
    // It should reach the webhook handler and return 503 (missing secret) or 401 (missing signature), NOT 403 CSRF blocked!
    assert.notEqual(res.status, 403, "Cashfree webhook must NOT be blocked with 403 CSRF");
    assert.equal(res.status, 503, "Cashfree webhook safely reached handler and evaluated secret configuration");
  });
});
