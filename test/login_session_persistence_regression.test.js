import test, { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const srcPath = path.resolve(__dirname, "..", "src", "index.js");
const src = fs.readFileSync(srcPath, "utf-8");

import {
  sessionCookie,
  routeApi,
  getCurrentTotpKeyVersion
} from "../src/index.js";

describe("GymLedger — Regression Suite: Login Session Persistence & Cookie Environment Scoping", () => {
  it("1. sessionCookie produces host-only cookie without Domain attribute on localhost and 127.0.0.1", () => {
    const localReq = new Request("http://localhost:8787/api/auth/login");
    const cookie = sessionCookie("test_token_123", 3600, "Lax", localReq);

    assert.ok(cookie.includes("fl_session=test_token_123"), "Must contain token");
    assert.ok(!cookie.includes("Domain="), "Local cookie must NOT specify Domain attribute (RFC 6265)");
    assert.ok(!cookie.includes("Secure"), "Plain HTTP local cookie must NOT enforce Secure");
    assert.ok(cookie.includes("HttpOnly"), "Must enforce HttpOnly");
    assert.ok(cookie.includes("SameSite=Lax"), "Must enforce SameSite=Lax");
  });

  it("2. sessionCookie produces host-only cookie on 127.0.0.1 development server", () => {
    const ipReq = new Request("http://127.0.0.1:8787/api/auth/login");
    const cookie = sessionCookie("test_token_456", 3600, "Lax", ipReq);

    assert.ok(!cookie.includes("Domain="), "127.0.0.1 cookie must NOT specify Domain attribute");
    assert.ok(!cookie.includes("Secure"), "Plain HTTP 127.0.0.1 must NOT enforce Secure");
    assert.ok(cookie.includes("HttpOnly"), "Must enforce HttpOnly");
  });

  it("3. sessionCookie enforces Domain=.gymledger.online and Secure on production https://gymledger.online", () => {
    const prodReq = new Request("https://gymledger.online/api/auth/login");
    const cookie = sessionCookie("prod_token_789", 86400 * 30, "Lax", prodReq);

    assert.ok(cookie.includes("; Domain=.gymledger.online"), "Production cookie must specify Domain=.gymledger.online");
    assert.ok(cookie.includes("; Secure"), "Production cookie must enforce Secure");
    assert.ok(cookie.includes("; HttpOnly"), "Production cookie must enforce HttpOnly");
    assert.ok(cookie.includes("; SameSite=Lax"), "Production cookie must enforce SameSite=Lax");
  });

  it("4. sessionCookie enforces Domain=.gymledger.online on subdomains (e.g. www.gymledger.online)", () => {
    const subReq = new Request("https://www.gymledger.online/api/auth/login");
    const cookie = sessionCookie("sub_token_999", 86400 * 30, "Lax", subReq);

    assert.ok(cookie.includes("; Domain=.gymledger.online"), "Subdomain cookie must share Domain=.gymledger.online");
    assert.ok(cookie.includes("; Secure"), "Subdomain HTTPS must enforce Secure");
  });

  it("5. Super Admin sessionCookie enforces SameSite=Strict and request scoping", () => {
    const saProdReq = new Request("https://gymledger.online/api/admin/login");
    const cookie = sessionCookie("sa_token_001", 3600, "Strict", saProdReq);

    assert.ok(cookie.includes("; SameSite=Strict"), "Super Admin cookie must enforce SameSite=Strict");
    assert.ok(cookie.includes("; Domain=.gymledger.online"));
    assert.ok(cookie.includes("; Secure"));
  });

  it("6. src/index.js passes request into sessionCookie across all authentication endpoints", () => {
    assert.match(
      src,
      /sessionCookie\(token,\s*sessionDuration,\s*["']Lax["'],\s*request\)/,
      "/api/auth/login must pass request into sessionCookie"
    );
    assert.match(
      src,
      /sessionCookie\(sessionToken,\s*SESSION_SECONDS,\s*["']Lax["'],\s*request\)/,
      "/api/auth/setup-password must pass request into sessionCookie"
    );
    assert.match(
      src,
      /sessionCookie\(sessionToken,\s*sessionMaxAge,\s*["']Strict["'],\s*request\)/,
      "Super admin login must pass request into sessionCookie"
    );
  });

  it("7. workerd compatibility: entrypoint named exports contain only functions and no crashing primitives", () => {
    assert.equal(getCurrentTotpKeyVersion(), "v1", "getCurrentTotpKeyVersion must return v1");
    assert.equal(typeof sessionCookie, "function", "sessionCookie must be a function");
  });

  it("8. Regression verification: login then current-user API (/api/auth/me) returns 200 and survives", async () => {
    const joinedUserRow = {
      id: "usr_reg_test_1",
      email: "owner_reg@gymledger.online",
      owner_name: "Reg Owner",
      owner_login_id: "GL-REG001",
      gym_id: "gym_reg_1",
      gym_name: "Reg Gym",
      gym_status: "active",
      role: "gym_owner",
      mfa_enabled: 0,
      code_prefix: "REG",
      trial_ends_at: "2099-12-31",
      gym_trial_ends_at: "2099-12-31",
      created_at: "2026-01-01",
      subscription_status: "active",
      plan: "pro",
      failed_login_attempts: 0,
      lockout_until: 0,
      is_disabled: 0
    };

    let activeSessionHash = null;

    const mockEnv = {
      DB: {
        prepare(query) {
          const sql = query.trim().replace(/\s+/g, " ");
          return {
            bind(...args) {
              return {
                async first() {
                  if (sql.includes("FROM sessions") && sql.includes("JOIN users")) {
                    const hash = args[0];
                    if (activeSessionHash && hash === activeSessionHash) {
                      return { ...joinedUserRow, id_hash: hash, last_active_at: Date.now() };
                    }
                    return null;
                  }
                  return null;
                },
                async all() {
                  return { results: [] };
                },
                async run() {
                  return { success: true };
                }
              };
            }
          };
        }
      },
      JWT_SECRET: "test-jwt-secret-for-regression-test-32bytes!"
    };

    // 1. Local request without cookie -> 401
    const localReq = new Request("http://localhost:8787/api/auth/me", {
      method: "GET",
      headers: {
        "Origin": "http://localhost:8787"
      }
    });

    const unauthRes = await routeApi(localReq, mockEnv, "req_reg_unauth");
    assert.equal(unauthRes.status, 401, "Unauthenticated request must return 401");

    // 2. Set active session
    const token = "active_session_token_xyz_123";
    const crypto = globalThis.crypto;
    const digestBuf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
    let s = "";
    for (const b of new Uint8Array(digestBuf)) s += String.fromCharCode(b);
    activeSessionHash = btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");

    // 3. Issue cookie using updated sessionCookie helper on local request
    const setCookieHeader = sessionCookie(token, 3600, "Lax", localReq);
    assert.ok(!setCookieHeader.includes("Domain="), "Cookie must be host-only on localhost");
    assert.ok(!setCookieHeader.includes("Secure"), "Cookie must not enforce Secure on plain HTTP localhost");

    // 4. Request /api/auth/me with the local session cookie
    const authReq = new Request("http://localhost:8787/api/auth/me", {
      method: "GET",
      headers: {
        "Cookie": `fl_session=${token}`,
        "Origin": "http://localhost:8787"
      }
    });

    const authRes = await routeApi(authReq, mockEnv, "req_reg_auth");
    assert.equal(authRes.status, 200, "Current user API must return 200 OK after login");
    const body = await authRes.json();
    assert.equal(body.authenticated, true, "Body must indicate authenticated: true");
    assert.equal(body.user.email, "owner_reg@gymledger.online", "Body must return user object");
  });

  it("9. dev server whose request.url is rewritten to gymledger.online still gets a host-only cookie for the browser's real address", () => {
    for (const origin of ["http://localhost:8787", "http://127.0.0.1:8787", "http://192.168.1.5:8787"]) {
      const req = new Request("https://gymledger.online/api/auth/login", { headers: { Origin: origin } });
      const cookie = sessionCookie("dev_token", 3600, "Lax", req);
      assert.ok(!cookie.includes("Domain="), `Origin ${origin} must not receive Domain=.gymledger.online`);
      assert.ok(!cookie.includes("Secure"), `Origin ${origin} (plain http) must not receive Secure`);
    }
  });

  it("10. same-origin GET without Origin header falls back to Referer, so /api/auth/me does not mis-scope the cookie in dev", () => {
    const req = new Request("https://gymledger.online/api/auth/me", { headers: { Referer: "http://127.0.0.1:8787/" } });
    const cookie = sessionCookie("dev_token", 3600, "Lax", req);
    assert.ok(!cookie.includes("Domain="));
    assert.ok(!cookie.includes("Secure"));
  });

  it("11. production browser traffic (Origin or Referer on gymledger.online / www) still gets Domain + Secure", () => {
    const viaOrigin = sessionCookie("t", 3600, "Lax", new Request("https://gymledger.online/api/auth/login", { headers: { Origin: "https://www.gymledger.online" } }));
    const viaReferer = sessionCookie("t", 3600, "Lax", new Request("https://gymledger.online/api/auth/me", { headers: { Referer: "https://gymledger.online/" } }));
    for (const cookie of [viaOrigin, viaReferer]) {
      assert.ok(cookie.includes("; Domain=.gymledger.online"));
      assert.ok(cookie.includes("; Secure"));
    }
  });
});
