import test, { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const srcPath = path.resolve(__dirname, "..", "src", "index.js");
const appJsPath = path.resolve(__dirname, "..", "public", "app.js");
const stylesCssPath = path.resolve(__dirname, "..", "public", "styles.css");

const src = fs.readFileSync(srcPath, "utf-8");
const appJs = fs.readFileSync(appJsPath, "utf-8");
const stylesCss = fs.readFileSync(stylesCssPath, "utf-8");

import { routeApi } from "../src/index.js";

describe("GymLedger — Absent & Dormant Members Tracking Suite (Dashboard & Owner App)", () => {
  const gymOwner = {
    id: "usr_owner_absent",
    email: "owner@spartanfitness.in",
    owner_name: "Vikram Singh",
    owner_login_id: "GL-SPAR01",
    gym_id: "gym_spartan_1",
    gym_name: "Spartan Fitness",
    gym_status: "active",
    role: "gym_owner",
    mfa_enabled: 0,
    code_prefix: "SPF",
    trial_ends_at: "2099-12-31",
    gym_trial_ends_at: "2099-12-31",
    created_at: "2026-01-01",
    subscription_status: "active",
    plan: "pro",
    failed_login_attempts: 0,
    lockout_until: 0,
    is_disabled: 0
  };

  const superAdmin = {
    ...gymOwner,
    id: "usr_sa_absent",
    role: "super_admin",
    gym_id: null
  };

  // Helper to construct mock D1 database environment
  function createMockEnv(activeUser = gymOwner, sampleMembers = [], sampleAttendance = []) {
    let sessionHash = null;

    return {
      setSessionToken: async (token) => {
        const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
        let s = "";
        for (const b of new Uint8Array(digest)) s += String.fromCharCode(b);
        sessionHash = btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
      },
      env: {
        DB: {
          prepare(query) {
            const sql = query.trim().replace(/\s+/g, " ");
            return {
              bind(...args) {
                return {
                  async first() {
                    // Session check
                    if (sql.includes("FROM sessions") && sql.includes("JOIN users")) {
                      const hash = args[0];
                      if (sessionHash && hash === sessionHash) {
                        return { ...activeUser, id_hash: hash, last_active_at: Date.now() };
                      }
                      return null;
                    }
                    // Gym lookup
                    if (sql.includes("SELECT name FROM gyms WHERE id = ?")) {
                      return { name: activeUser.gym_name || "Spartan Fitness" };
                    }
                    // Dashboard queries
                    if (sql.includes("SELECT COUNT(*) AS n FROM members WHERE gym_id = ? AND status = 'active'")) {
                      return { n: sampleMembers.filter(m => m.status === "active").length };
                    }
                    if (sql.includes("SELECT COUNT(*) AS n FROM members WHERE gym_id = ?")) {
                      return { n: sampleMembers.length };
                    }
                    if (sql.includes("SELECT COUNT(*) AS total FROM members m WHERE m.gym_id = ?")) {
                      return { total: sampleMembers.length };
                    }
                    if (sql.includes("absentMembers") || sql.includes("COALESCE((SELECT MAX(a.attended_on)")) {
                      return { n: sampleMembers.length };
                    }
                    return { n: 0, total: 0 };
                  },
                  async all() {
                    if (sql.includes("SELECT m.id, m.member_code") && sql.includes("last_attended_on")) {
                      return { results: sampleMembers };
                    }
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
        JWT_SECRET: "test-jwt-secret-for-absent-members-suite!"
      }
    };
  }

  it("1. Unauthenticated request to /api/attendance/absent returns HTTP 401", async () => {
    const { env } = createMockEnv(gymOwner);
    const req = new Request("http://localhost:8787/api/attendance/absent", {
      headers: { "Origin": "http://localhost:8787" }
    });
    const res = await routeApi(req, env, "test_absent_unauth");
    assert.equal(res.status, 401, "Must reject unauthenticated request");
  });

  it("2. Super Admin receives HTTP 403 with OWNER_ONLY_RESOURCE (role restriction)", async () => {
    const { env, setSessionToken } = createMockEnv(superAdmin);
    const token = "sa_session_token_xyz";
    await setSessionToken(token);

    const req = new Request("http://localhost:8787/api/attendance/absent", {
      headers: {
        "Origin": "http://localhost:8787",
        "Cookie": `fl_session=${token}`
      }
    });
    const res = await routeApi(req, env, "test_absent_sa");
    assert.equal(res.status, 403, "Super Admin must be forbidden from accessing tenant operations");
    const body = await res.json();
    assert.equal(body.code, "OWNER_ONLY_RESOURCE");
  });

  it("3. GET /api/attendance/absent returns absent members with daysAbsent and personalized WhatsApp links", async () => {
    const sampleMembers = [
      {
        id: "mem_1",
        member_code: "SPF-1001",
        member_number: "1001",
        full_name: "Rahul Sharma",
        phone: "9876543210",
        photo_url: null,
        plan_name: "Gold Annual",
        start_date: "2026-01-01",
        end_date: "2026-12-31",
        last_attended_on: "2026-11-01" // 9 days ago
      },
      {
        id: "mem_2",
        member_code: "SPF-1002",
        member_number: "1002",
        full_name: "Pooja Verma",
        phone: "09812345678", // with leading zero
        photo_url: null,
        plan_name: "Silver Monthly",
        start_date: "2026-10-15",
        end_date: "2026-12-15",
        last_attended_on: null // never attended since joining 26 days ago
      },
      {
        id: "mem_3",
        member_code: "SPF-1003",
        member_number: "1003",
        full_name: "Amit Patel",
        phone: "+919876500000",
        photo_url: null,
        plan_name: "Platinum Half-Yearly",
        start_date: "2026-06-01",
        end_date: "2026-12-01",
        last_attended_on: "2026-10-25" // 16 days ago (>= 14 days)
      }
    ];

    const { env, setSessionToken } = createMockEnv(gymOwner, sampleMembers);
    const token = "owner_session_token_absent_1";
    await setSessionToken(token);

    const req = new Request("http://localhost:8787/api/attendance/absent?days=7", {
      headers: {
        "Origin": "http://localhost:8787",
        "Cookie": `fl_session=${token}`
      }
    });
    const res = await routeApi(req, env, "test_absent_list");
    assert.equal(res.status, 200);
    const data = await res.json();

    assert.equal(data.ok, true);
    assert.equal(data.thresholdDays, 7);
    assert.equal(data.items.length, 3);

    // Verify Member 1: Rahul Sharma (attended 9 days ago)
    const m1 = data.items[0];
    assert.equal(m1.fullName, "Rahul Sharma");
    assert.equal(m1.memberCode, "1001");
    assert.ok(m1.daysAbsent >= 7, "Rahul Sharma must be flagged as absent >= 7 days");
    assert.equal(m1.neverAttended, false);
    assert.match(m1.whatsappMessage, /Hey Rahul, we missed you at Spartan Fitness this week!/);
    assert.ok(m1.whatsappUrl.startsWith("https://wa.me/919876543210"));

    // Verify Member 2: Pooja Verma (never attended)
    const m2 = data.items[1];
    assert.equal(m2.fullName, "Pooja Verma");
    assert.equal(m2.neverAttended, true);
    assert.match(m2.whatsappMessage, /Hey Pooja, welcome to Spartan Fitness! We noticed you haven't started your workout sessions yet/);
    assert.ok(m2.whatsappUrl.startsWith("https://wa.me/919812345678"), "Leading 0 in Indian phone must normalize to 91");

    // Verify Member 3: Amit Patel (absent >= 14 days)
    const m3 = data.items[2];
    assert.equal(m3.fullName, "Amit Patel");
    assert.ok(m3.daysAbsent >= 14);
    assert.match(m3.whatsappMessage, /we noticed you haven't visited Spartan Fitness in \d+ days/);
    assert.ok(m3.whatsappUrl.startsWith("https://wa.me/919876500000"));
  });

  it("4. Threshold parameter days=14 is respected and reflected in API response", async () => {
    const { env, setSessionToken } = createMockEnv(gymOwner);
    const token = "owner_session_token_absent_2";
    await setSessionToken(token);

    const req = new Request("http://localhost:8787/api/attendance/absent?days=14", {
      headers: {
        "Origin": "http://localhost:8787",
        "Cookie": `fl_session=${token}`
      }
    });
    const res = await routeApi(req, env, "test_absent_14");
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.thresholdDays, 14);
  });

  it("5. Multi-tenant isolation: /api/attendance/absent scopes query strictly to user.gym_id", () => {
    assert.match(
      src,
      /WHERE m\.gym_id = \?[\s\S]*?AND m\.status = 'active'[\s\S]*?AND m\.end_date >= \?/,
      "Absent members SQL must filter strictly by gym_id and active status"
    );
    assert.match(
      src,
      /SELECT MAX\(a\.attended_on\) FROM attendance a WHERE a\.member_id = m\.id AND a\.gym_id = m\.gym_id/,
      "Attendance subquery must enforce tenant gym_id isolation"
    );
  });

  it("6. Dashboard overview endpoint (/api/dashboard) returns absentMembers count", async () => {
    const { env, setSessionToken } = createMockEnv(gymOwner, [{ id: "m1", status: "active" }]);
    const token = "owner_session_token_dash";
    await setSessionToken(token);

    const req = new Request("http://localhost:8787/api/dashboard", {
      headers: {
        "Origin": "http://localhost:8787",
        "Cookie": `fl_session=${token}`
      }
    });
    const res = await routeApi(req, env, "test_dash_absent");
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.ok("absentMembers" in data, "Dashboard response must include absentMembers");
  });

  it("7. public/app.js contains absentMembersSection and renders #absent-members-panel", () => {
    assert.ok(appJs.includes("function absentMembersSection()"), "app.js must declare absentMembersSection()");
    assert.ok(appJs.includes('id="absent-members-panel"'), "app.js must render #absent-members-panel container");
    assert.ok(appJs.includes("Absent & Dormant Members"), "app.js must display Absent & Dormant Members heading");
    assert.ok(appJs.includes('data-action="export-absent-csv"'), "app.js must provide CSV export for absent members");
  });

  it("8. public/app.js metrics section contains clickable absent-members card", () => {
    assert.match(
      appJs,
      /data-dashboard-card=["']absent-members["']/,
      "Metrics row must include clickable card for absent-members"
    );
    assert.match(
      appJs,
      /id=["']metric-absent-members["']/,
      "Metric card must include #metric-absent-members value container"
    );
    assert.ok(
      appJs.includes('cardType === "absent-members"'),
      "Dashboard card click handler must handle cardType === 'absent-members'"
    );
  });

  it("9. public/app.js provides 7+, 14+, and 30+ days filter buttons and WhatsApp re-engagement", () => {
    assert.ok(appJs.includes('data-absent-days="7"'), "Must include 7+ Days filter pill");
    assert.ok(appJs.includes('data-absent-days="14"'), "Must include 14+ Days filter pill");
    assert.ok(appJs.includes('data-absent-days="30"'), "Must include 30+ Days filter pill");
    assert.ok(appJs.includes('class="btn btn-sm btn-whatsapp"'), "Must include WhatsApp button");
    assert.ok(appJs.includes('id="absent-filter-q"'), "Must include search input for absent members");
  });

  it("10. All Members roster dropdown includes 'Absent (>= 7d)' filter option", () => {
    assert.match(
      appJs,
      /<option value=["']absent["'][^>]*>Absent \(≥ 7d\)<\/option>/,
      "Members page filter select must include Absent (≥ 7d) option"
    );
  });

  it("11. public/styles.css includes .btn-whatsapp styling", () => {
    assert.match(
      stylesCss,
      /\.btn-whatsapp\s*\{[^}]*background:\s*#25D366/i,
      "styles.css must style .btn-whatsapp with official WhatsApp brand green (#25D366)"
    );
  });
});
