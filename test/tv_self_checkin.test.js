import { describe, it, before, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import {
  routeApi,
  publicTvCheckinPage,
  publicPhoneCheckinPage,
  ensureTvCheckinColumns,
  _resetTvCheckinCache,
  _resetTvLockouts,
  dateNow
} from "../src/index.js";
import {
  createSignedRememberToken,
  verifySignedRememberToken
} from "../src/lib/tvCheckin.js";

function b64(bytes) {
  let s = "";
  for (const b of new Uint8Array(bytes)) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

async function sha256(str) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(str));
  return b64(buf);
}

function createD1Adapter(sqlite) {
  return {
    prepare(sql) {
      return {
        _binds: [],
        bind(...args) {
          this._binds = args.map(arg => (arg === undefined ? null : arg));
          return this;
        },
        async first() {
          const stmt = sqlite.prepare(sql);
          const row = stmt.get(...this._binds);
          return row || null;
        },
        async all() {
          const stmt = sqlite.prepare(sql);
          const results = stmt.all(...this._binds);
          return { results };
        },
        async run() {
          const stmt = sqlite.prepare(sql);
          const info = stmt.run(...this._binds);
          return { meta: { changes: info.changes }, success: true };
        }
      };
    },
    async batch(stmts) {
      for (const s of stmts) {
        await s.run();
      }
      return { success: true };
    }
  };
}

function initTestDatabase() {
  const sqlite = new DatabaseSync(":memory:");
  sqlite.exec(`
    CREATE TABLE gyms (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'active',
      checkin_mode TEXT NOT NULL DEFAULT 'manual',
      allow_self_checkin INTEGER NOT NULL DEFAULT 0,
      auto_checkout_hours INTEGER NOT NULL DEFAULT 4,
      grace_days INTEGER NOT NULL DEFAULT 0,
      allow_multiple_visits_per_day INTEGER NOT NULL DEFAULT 0,
      code_prefix TEXT DEFAULT 'GYM',
      onboarding_complete INTEGER DEFAULT 1,
      phone TEXT,
      country TEXT,
      dial_code TEXT,
      city TEXT,
      state TEXT,
      pin TEXT,
      address TEXT,
      plan TEXT DEFAULT 'pro',
      trial_ends_at TEXT,
      subscription_status TEXT DEFAULT 'active',
      paid_until TEXT,
      created_at TEXT DEFAULT '2026-01-01T00:00:00Z',
      subscription_updated_at TEXT,
      subscription_plan_code TEXT,
      subscription_billing_interval TEXT,
      subscription_member_limit INTEGER DEFAULT 1000,
      public_listing INTEGER DEFAULT 1,
      instagram TEXT,
      tv_self_checkin_enabled INTEGER NOT NULL DEFAULT 0,
      tv_verify_method TEXT NOT NULL DEFAULT 'gym_id_and_phone4',
      tv_qr_expiry_seconds INTEGER NOT NULL DEFAULT 60,
      tv_once_per_day INTEGER NOT NULL DEFAULT 1,
      tv_remember_member INTEGER NOT NULL DEFAULT 1,
      tv_display_secret TEXT,
      tv_display_secret_created_at TEXT
    );

    CREATE TABLE users (
      id TEXT PRIMARY KEY,
      owner_login_id TEXT,
      gym_id TEXT NOT NULL,
      email TEXT NOT NULL,
      owner_name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'gym_owner',
      password_hash TEXT NOT NULL DEFAULT 'hash',
      mfa_enabled INTEGER DEFAULT 0,
      mfa_secret TEXT,
      totp_secret_encrypted TEXT,
      mfa_backup_codes TEXT,
      email_verified INTEGER DEFAULT 1,
      phone TEXT,
      deletion_scheduled_at TEXT,
      failed_password_changes INTEGER DEFAULT 0,
      password_lockout_until TEXT,
      is_disabled INTEGER DEFAULT 0,
      last_login_at TEXT
    );

    CREATE TABLE sessions (
      id_hash TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      created_at TEXT DEFAULT '2026-01-01T00:00:00Z',
      last_active_at INTEGER,
      expires_at INTEGER NOT NULL
    );

    CREATE TABLE plans (
      id TEXT PRIMARY KEY,
      gym_id TEXT NOT NULL,
      name TEXT NOT NULL,
      duration_months INTEGER DEFAULT 1,
      price_paise INTEGER DEFAULT 100000,
      active INTEGER DEFAULT 1
    );

    CREATE TABLE members (
      id TEXT PRIMARY KEY,
      gym_id TEXT NOT NULL,
      full_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT,
      member_number TEXT,
      member_code TEXT,
      legacy_id TEXT,
      status TEXT NOT NULL DEFAULT 'active',
      start_date TEXT,
      end_date TEXT,
      plan_id TEXT,
      created_at TEXT DEFAULT '2026-01-01T00:00:00Z'
    );

    CREATE TABLE attendance (
      id TEXT PRIMARY KEY,
      gym_id TEXT NOT NULL,
      member_id TEXT NOT NULL,
      attended_on TEXT NOT NULL,
      check_in_time TEXT,
      check_out_time TEXT,
      source TEXT NOT NULL DEFAULT 'manual',
      created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
      UNIQUE(gym_id, member_id, attended_on)
    );

    CREATE TABLE attendance_audit_logs (
      id TEXT PRIMARY KEY,
      gym_id TEXT NOT NULL,
      actor_user_id TEXT NOT NULL,
      action TEXT NOT NULL,
      member_id TEXT,
      attendance_id TEXT,
      attended_on TEXT,
      details TEXT,
      created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
    );

    CREATE TABLE security_audit_logs (
      id TEXT PRIMARY KEY,
      gym_id TEXT,
      user_id TEXT,
      event TEXT NOT NULL,
      ip TEXT,
      details TEXT,
      created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
    );

    CREATE TABLE tv_checkin_tokens (
      token TEXT PRIMARY KEY,
      gym_id TEXT NOT NULL,
      expires_at INTEGER NOT NULL,
      used INTEGER NOT NULL DEFAULT 0,
      member_id TEXT,
      checked_in_at TEXT,
      created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
    );

    CREATE TABLE d1_migrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE,
      applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
    );
  `);
  return sqlite;
}

describe("GymLedger — TV QR Self Check-in Comprehensive Test Suite", () => {
  let sqlite;
  let d1;
  let env;

  const GYM1_ID = "gym_spartan_01";
  const GYM2_ID = "gym_titan_02";
  const USER1_ID = "user_owner_01";
  const TV_SECRET_1 = "tv_sec_spartan_abc1234567890def";
  const TV_SECRET_2 = "tv_sec_titan_9876543210fedcba";

  beforeEach(() => {
    sqlite = initTestDatabase();
    d1 = createD1Adapter(sqlite);
    env = {
      DB: d1,
      JWT_SECRET: "test-jwt-secret-key-32b-minimum-ok",
      SESSION_SECRET: "test-session-secret-key-32b-minimum-ok"
    };
    _resetTvCheckinCache();
    _resetTvLockouts();

    // Populate Gym 1 (Spartan Fitness)
    sqlite.exec(`
      INSERT INTO gyms (id, name, tv_self_checkin_enabled, tv_verify_method, tv_qr_expiry_seconds, tv_once_per_day, tv_remember_member, tv_display_secret, grace_days)
      VALUES ('${GYM1_ID}', 'Spartan Fitness', 0, 'gym_id_and_phone4', 60, 1, 1, '${TV_SECRET_1}', 2);

      INSERT INTO gyms (id, name, tv_self_checkin_enabled, tv_verify_method, tv_qr_expiry_seconds, tv_once_per_day, tv_remember_member, tv_display_secret)
      VALUES ('${GYM2_ID}', 'Titan Gym', 1, 'gym_id_and_phone4', 60, 1, 1, '${TV_SECRET_2}');

      INSERT INTO users (id, gym_id, email, owner_name, role)
      VALUES ('${USER1_ID}', '${GYM1_ID}', 'owner@spartan.test', 'Leonidas', 'gym_owner');

      INSERT INTO plans (id, gym_id, name, duration_months, price_paise)
      VALUES ('plan_gold', '${GYM1_ID}', 'Gold Annual Plan', 12, 1200000);

      INSERT INTO members (id, gym_id, full_name, phone, member_number, member_code, status, start_date, end_date, plan_id)
      VALUES
        ('mem_active_01', '${GYM1_ID}', 'Vikram Malhotra', '+919876543210', '0001', 'GYM-0001', 'active', '2026-01-01', '2026-12-31', 'plan_gold'),
        ('mem_suspended_02', '${GYM1_ID}', 'Ananya Sharma', '+919876543211', '0002', 'GYM-0002', 'suspended', '2026-01-01', '2026-12-31', 'plan_gold'),
        ('mem_expired_03', '${GYM1_ID}', 'Rahul Verma', '+919876543212', '0003', 'GYM-0003', 'active', '2025-01-01', '2025-12-31', 'plan_gold'),
        ('mem_titan_01', '${GYM2_ID}', 'Karan Patel', '+919876549999', '0001', 'TITAN-0001', 'active', '2026-01-01', '2026-12-31', 'plan_gold');
    `);
  });

  // -----------------------------------------------------------------
  // 1. Default Behaviour: Feature Disabled Off by Default
  // -----------------------------------------------------------------
  it("1. Feature is OFF by default: TV page, Phone page, and API reject with 403 or disabled screen", async () => {
    // Gym 1 has tv_self_checkin_enabled = 0
    const tvReq = new Request(`https://gymledger.online/tv/checkin?key=${TV_SECRET_1}`);
    const tvRes = await publicTvCheckinPage(tvReq, env);
    assert.equal(tvRes.status, 403);
    const tvHtml = await tvRes.text();
    assert.match(tvHtml, /Feature disabled by gym owner/i);

    // API endpoints reject
    const nextTokenReq = new Request(`https://gymledger.online/api/tv/next-token?key=${TV_SECRET_1}`);
    const nextTokenRes = await routeApi(nextTokenReq, env);
    assert.equal(nextTokenRes.status, 403);
    const nextTokenJson = await nextTokenRes.json();
    assert.ok(nextTokenJson.error);
    assert.match(nextTokenJson.error, /disabled/i);

    const pollReq = new Request(`https://gymledger.online/api/tv/poll?key=${TV_SECRET_1}&t=dummy_token`);
    const pollRes = await routeApi(pollReq, env);
    assert.equal(pollRes.status, 403);
    const pollJson = await pollRes.json();
    assert.ok(pollJson.error);
    assert.match(pollJson.error, /disabled/i);

    // Checkin API reject
    // Insert dummy token for gym 1
    sqlite.exec(`INSERT INTO tv_checkin_tokens (token, gym_id, expires_at) VALUES ('tok_test_01', '${GYM1_ID}', 9999999999)`);
    const checkinReq = new Request("https://gymledger.online/api/self-checkin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: "tok_test_01", memberCode: "GYM-0001", phoneLast4: "3210" })
    });
    const checkinRes = await routeApi(checkinReq, env);
    assert.equal(checkinRes.status, 403);
    const checkinJson = await checkinRes.json();
    assert.ok(checkinJson.error);
    assert.match(checkinJson.error, /disabled/i);

    // Phone page reject
    const phoneReq = new Request("https://gymledger.online/checkin?t=tok_test_01");
    const phoneRes = await publicPhoneCheckinPage(phoneReq, env);
    assert.equal(phoneRes.status, 403);
    const phoneHtml = await phoneRes.text();
    assert.match(phoneHtml, /Feature disabled by gym owner/i);
  });

  // -----------------------------------------------------------------
  // 2. Owner Settings Configuration & Key Management
  // -----------------------------------------------------------------
  it("2. Owner can enable TV mode, configure options, and regenerate secret key", async () => {
    const sessionToken = "test_owner_session_token_123";
    const sessionHash = await sha256(sessionToken);
    const futureSec = Math.floor(Date.now() / 1000) + 86400;
    sqlite.exec(`INSERT INTO sessions (id_hash, user_id, expires_at, last_active_at) VALUES ('${sessionHash}', '${USER1_ID}', ${futureSec}, ${Math.floor(Date.now() / 1000)})`);

    const ownerHeaders = {
      "Content-Type": "application/json",
      "Cookie": `fl_session=${sessionToken}`,
      "Origin": "https://gymledger.online",
      "Sec-Fetch-Site": "same-origin"
    };

    // Update settings via PUT /api/settings/tv-checkin
    const putReq = new Request("https://gymledger.online/api/settings/tv-checkin", {
      method: "PUT",
      headers: ownerHeaders,
      body: JSON.stringify({
        tvSelfCheckinEnabled: 1,
        tvVerifyMethod: "gym_id_and_phone4",
        tvQrExpirySeconds: 120,
        tvOncePerDay: 1,
        tvRememberMember: 1
      })
    });
    const putRes = await routeApi(putReq, env);
    assert.equal(putRes.status, 200);
    const putJson = await putRes.json();
    assert.equal(putJson.ok, true);
    assert.equal(putJson.settings.tvSelfCheckinEnabled, 1);
    assert.equal(putJson.settings.tvQrExpirySeconds, 120);

    // Verify in DB
    const gymRow = sqlite.prepare("SELECT tv_self_checkin_enabled, tv_qr_expiry_seconds FROM gyms WHERE id = ?").get(GYM1_ID);
    assert.equal(gymRow.tv_self_checkin_enabled, 1);
    assert.equal(gymRow.tv_qr_expiry_seconds, 120);

    // Regenerate TV key
    const regenReq = new Request("https://gymledger.online/api/settings/tv-checkin/regenerate-key", {
      method: "POST",
      headers: ownerHeaders
    });
    const regenRes = await routeApi(regenReq, env);
    assert.equal(regenRes.status, 200);
    const regenJson = await regenRes.json();
    assert.equal(regenJson.ok, true);
    assert.notEqual(regenJson.tvDisplaySecret, TV_SECRET_1);
    assert.match(regenJson.tvDisplayUrl, /key=tv_sec_/);

    // Old secret key is now rejected
    const oldKeyReq = new Request(`https://gymledger.online/api/tv/next-token?key=${TV_SECRET_1}`);
    const oldKeyRes = await routeApi(oldKeyReq, env);
    assert.equal(oldKeyRes.status, 401);
  });

  // -----------------------------------------------------------------
  // 3. Dynamic QR Token Generation, Polling, and Expiry
  // -----------------------------------------------------------------
  it("3. Dynamic QR generation and polling flow on TV screen", async () => {
    // Enable TV check-in for Gym 1
    sqlite.exec(`UPDATE gyms SET tv_self_checkin_enabled = 1, tv_qr_expiry_seconds = 30 WHERE id = '${GYM1_ID}'`);

    // Next token API
    const tokReq = new Request(`https://gymledger.online/api/tv/next-token?key=${TV_SECRET_1}`);
    const tokRes = await routeApi(tokReq, env);
    assert.equal(tokRes.status, 200);
    const tokJson = await tokRes.json();
    assert.equal(tokJson.ok, true);
    assert.ok(tokJson.token);
    assert.equal(tokJson.expirySeconds, 30);
    assert.match(tokJson.qrUrl, new RegExp(`/checkin\\?.*t=${tokJson.token}`));

    // Poll token: initially unused
    const pollReq1 = new Request(`https://gymledger.online/api/tv/poll?key=${TV_SECRET_1}&t=${tokJson.token}`);
    const pollRes1 = await routeApi(pollReq1, env);
    assert.equal(pollRes1.status, 200);
    const pollJson1 = await pollRes1.json();
    assert.equal(pollJson1.ok, true);
    assert.equal(pollJson1.used, false);

    // Verify token expiration logic
    // Set token to expired in the past
    sqlite.exec(`UPDATE tv_checkin_tokens SET expires_at = 1000 WHERE token = '${tokJson.token}'`);

    const expiredCheckinReq = new Request("https://gymledger.online/api/self-checkin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: tokJson.token, memberCode: "GYM-0001", phoneLast4: "3210" })
    });
    const expRes = await routeApi(expiredCheckinReq, env);
    assert.equal(expRes.status, 400);
    const expJson = await expRes.json();
    assert.match(expJson.error, /expired/i);
  });

  // -----------------------------------------------------------------
  // 4. Verification Methods: Gym ID + Phone Last 4
  // -----------------------------------------------------------------
  it("4. Verification method: Gym ID + Last 4 digits of phone", async () => {
    sqlite.exec(`UPDATE gyms SET tv_self_checkin_enabled = 1, tv_verify_method = 'gym_id_and_phone4' WHERE id = '${GYM1_ID}'`);

    // Generate fresh token
    const tokReq = new Request(`https://gymledger.online/api/tv/next-token?key=${TV_SECRET_1}`);
    const tokRes = await routeApi(tokReq, env);
    const { token } = await tokRes.json();

    // 4a. Wrong last-4 digits fails
    const wrongDigitsReq = new Request("https://gymledger.online/api/self-checkin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, memberCode: "GYM-0001", phoneLast4: "9999" })
    });
    const wrongRes = await routeApi(wrongDigitsReq, env);
    assert.equal(wrongRes.status, 400);
    const wrongJson = await wrongRes.json();
    assert.match(wrongJson.error, /not match|invalid/i);

    // 4b. Non-existent member ID fails
    const noMemberReq = new Request("https://gymledger.online/api/self-checkin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, memberCode: "GYM-9999", phoneLast4: "3210" })
    });
    const noMemberRes = await routeApi(noMemberReq, env);
    assert.equal(noMemberRes.status, 400);

    // 4c. Correct member ID (0001) + last 4 digits (3210) succeeds
    const validReq = new Request("https://gymledger.online/api/self-checkin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, memberCode: "0001", phoneLast4: "3210", rememberMe: true })
    });
    const validRes = await routeApi(validReq, env);
    assert.equal(validRes.status, 201);
    const validJson = await validRes.json();
    assert.equal(validJson.ok, true);
    assert.equal(validJson.memberName, "Vikram Malhotra");
    assert.ok(validJson.rememberToken); // Signed HMAC remember token created

    // Verify TV Poll picked up the checkin!
    const pollReq = new Request(`https://gymledger.online/api/tv/poll?key=${TV_SECRET_1}&t=${token}`);
    const pollRes = await routeApi(pollReq, env);
    assert.equal(pollRes.status, 200);
    const pollJson = await pollRes.json();
    assert.equal(pollJson.used, true);
    assert.equal(pollJson.checkin.memberName, "Vikram Malhotra");
    assert.equal(pollJson.recentCheckins.length, 1);

    // 4d. Reusing the same token is strictly rejected (single-use)
    const reuseReq = new Request("https://gymledger.online/api/self-checkin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, memberCode: "0001", phoneLast4: "3210" })
    });
    const reuseRes = await routeApi(reuseReq, env);
    assert.equal(reuseRes.status, 400);
    const reuseJson = await reuseRes.json();
    assert.match(reuseJson.error, /already been used/i);
  });

  // -----------------------------------------------------------------
  // 5. Verification Methods: Gym ID Only & Phone Only
  // -----------------------------------------------------------------
  it("5. Verification method: Gym ID only & Phone only", async () => {
    // 5a. Gym ID Only
    sqlite.exec(`UPDATE gyms SET tv_self_checkin_enabled = 1, tv_verify_method = 'gym_id_only' WHERE id = '${GYM1_ID}'`);
    const tokRes1 = await (await routeApi(new Request(`https://gymledger.online/api/tv/next-token?key=${TV_SECRET_1}`), env)).json();

    const idOnlyReq = new Request("https://gymledger.online/api/self-checkin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: tokRes1.token, memberCode: "GYM-0001" })
    });
    const idOnlyRes = await routeApi(idOnlyReq, env);
    assert.equal(idOnlyRes.status, 201);
    const idOnlyJson = await idOnlyRes.json();
    assert.equal(idOnlyJson.memberName, "Vikram Malhotra");

    // 5b. Phone Only
    sqlite.exec("DELETE FROM attendance");
    sqlite.exec(`UPDATE gyms SET tv_self_checkin_enabled = 1, tv_verify_method = 'phone_only', tv_once_per_day = 0 WHERE id = '${GYM1_ID}'`);
    const tokRes2 = await (await routeApi(new Request(`https://gymledger.online/api/tv/next-token?key=${TV_SECRET_1}`), env)).json();

    const phoneOnlyReq = new Request("https://gymledger.online/api/self-checkin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: tokRes2.token, phone: "9876543210" })
    });
    const phoneOnlyRes = await routeApi(phoneOnlyReq, env);
    assert.equal(phoneOnlyRes.status, 201);
    const phoneOnlyJson = await phoneOnlyRes.json();
    assert.equal(phoneOnlyJson.memberName, "Vikram Malhotra");
  });

  // -----------------------------------------------------------------
  // 6. Policy: Once Per Day Check-in Restriction
  // -----------------------------------------------------------------
  it("6. Restricts duplicate check-ins on the same day when tv_once_per_day = 1", async () => {
    sqlite.exec(`UPDATE gyms SET tv_self_checkin_enabled = 1, tv_once_per_day = 1 WHERE id = '${GYM1_ID}'`);

    const tokRes1 = await (await routeApi(new Request(`https://gymledger.online/api/tv/next-token?key=${TV_SECRET_1}`), env)).json();
    const firstCheckin = await routeApi(new Request("https://gymledger.online/api/self-checkin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: tokRes1.token, memberCode: "0001", phoneLast4: "3210" })
    }), env);
    assert.equal(firstCheckin.status, 201);

    // Second checkin on fresh token on same day
    const tokRes2 = await (await routeApi(new Request(`https://gymledger.online/api/tv/next-token?key=${TV_SECRET_1}`), env)).json();
    const secondCheckin = await routeApi(new Request("https://gymledger.online/api/self-checkin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: tokRes2.token, memberCode: "0001", phoneLast4: "3210" })
    }), env);
    assert.equal(secondCheckin.status, 409); // Conflict
    const secondJson = await secondCheckin.json();
    assert.match(secondJson.error, /already checked in today/i);
  });

  // -----------------------------------------------------------------
  // 7. Status Validation: Suspended & Expired Memberships
  // -----------------------------------------------------------------
  it("7. Status validation: Rejects suspended members and expired members outside grace days", async () => {
    sqlite.exec(`UPDATE gyms SET tv_self_checkin_enabled = 1 WHERE id = '${GYM1_ID}'`);

    // Suspended member (mem_suspended_02)
    const tokRes1 = await (await routeApi(new Request(`https://gymledger.online/api/tv/next-token?key=${TV_SECRET_1}`), env)).json();
    const suspendedReq = new Request("https://gymledger.online/api/self-checkin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: tokRes1.token, memberCode: "0002", phoneLast4: "3211" })
    });
    const suspRes = await routeApi(suspendedReq, env);
    assert.equal(suspRes.status, 403);
    const suspJson = await suspRes.json();
    assert.match(suspJson.error, /suspended|inactive/i);

    // Expired member (mem_expired_03, expired in 2025, grace_days = 2)
    const tokRes2 = await (await routeApi(new Request(`https://gymledger.online/api/tv/next-token?key=${TV_SECRET_1}`), env)).json();
    const expiredReq = new Request("https://gymledger.online/api/self-checkin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: tokRes2.token, memberCode: "0003", phoneLast4: "3212" })
    });
    const expRes = await routeApi(expiredReq, env);
    assert.equal(expRes.status, 403);
    const expJson = await expRes.json();
    assert.match(expJson.error, /expired/i);
  });

  // -----------------------------------------------------------------
  // 8. Multi-Tenant Cross-Gym Isolation
  // -----------------------------------------------------------------
  it("8. Multi-tenant isolation: Gym 1 token cannot check in Gym 2 member", async () => {
    sqlite.exec(`UPDATE gyms SET tv_self_checkin_enabled = 1 WHERE id = '${GYM1_ID}'`);

    // Generate Gym 1 token
    const tokRes = await (await routeApi(new Request(`https://gymledger.online/api/tv/next-token?key=${TV_SECRET_1}`), env)).json();

    // Attempt to check in Titan Gym member (Karan Patel, TITAN-0001, phone 9999) using Spartan token
    const crossGymReq = new Request("https://gymledger.online/api/self-checkin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: tokRes.token, memberCode: "TITAN-0001", phoneLast4: "9999" })
    });
    const crossRes = await routeApi(crossGymReq, env);
    assert.equal(crossRes.status, 400); // Not found in Gym 1
    const crossJson = await crossRes.json();
    assert.match(crossJson.error, /invalid member details/i);
  });

  // -----------------------------------------------------------------
  // 9. Remember Member 1-Tap Check-in Flow with HMAC Token
  // -----------------------------------------------------------------
  it("9. Remember Member: 1-tap check-in with HMAC signed token", async () => {
    sqlite.exec(`UPDATE gyms SET tv_self_checkin_enabled = 1, tv_remember_member = 1, tv_once_per_day = 0 WHERE id = '${GYM1_ID}'`);

    // Create HMAC signed token for Vikram
    const signedToken = await createSignedRememberToken("mem_active_01", GYM1_ID, "Vikram Malhotra", "GYM-0001", env);
    assert.ok(signedToken.includes("."));

    // Verify endpoint /api/self-checkin/verify-remembered
    const verifyReq = new Request("https://gymledger.online/api/self-checkin/verify-remembered", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rememberToken: signedToken })
    });
    const verifyRes = await routeApi(verifyReq, env);
    assert.equal(verifyRes.status, 200);
    const verifyJson = await verifyRes.json();
    assert.equal(verifyJson.valid, true);
    assert.equal(verifyJson.member.fullName, "Vikram Malhotra");

    // Perform 1-tap checkin
    const tokRes = await (await routeApi(new Request(`https://gymledger.online/api/tv/next-token?key=${TV_SECRET_1}`), env)).json();
    const oneTapReq = new Request("https://gymledger.online/api/self-checkin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: tokRes.token, rememberToken: signedToken })
    });
    const oneTapRes = await routeApi(oneTapReq, env);
    assert.equal(oneTapRes.status, 201);
    const oneTapJson = await oneTapRes.json();
    assert.equal(oneTapJson.memberName, "Vikram Malhotra");

    // Tampered token fails
    const tampered = signedToken.slice(0, -5) + "aaaaa";
    const tokRes2 = await (await routeApi(new Request(`https://gymledger.online/api/tv/next-token?key=${TV_SECRET_1}`), env)).json();
    const tamperedReq = new Request("https://gymledger.online/api/self-checkin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: tokRes2.token, rememberToken: tampered })
    });
    const tamperedRes = await routeApi(tamperedReq, env);
    assert.equal(tamperedRes.status, 400);
  });

  // -----------------------------------------------------------------
  // 10. Rate Limiting and 5-Attempt Lockout
  // -----------------------------------------------------------------
  it("10. 5 consecutive failed attempts triggers temporary lockout", async () => {
    sqlite.exec(`UPDATE gyms SET tv_self_checkin_enabled = 1 WHERE id = '${GYM1_ID}'`);
    const tokRes = await (await routeApi(new Request(`https://gymledger.online/api/tv/next-token?key=${TV_SECRET_1}`), env)).json();

    const testHeaders = {
      "Content-Type": "application/json",
      "Origin": "https://gymledger.online",
      "Sec-Fetch-Site": "same-origin",
      "x-test-client-ip": "192.168.1.50"
    };

    // Send 5 failed attempts with wrong details from IP 192.168.1.50
    for (let i = 0; i < 5; i++) {
      const failReq = new Request("https://gymledger.online/api/self-checkin", {
        method: "POST",
        headers: testHeaders,
        body: JSON.stringify({ token: tokRes.token, memberCode: "WRONG-ID", phoneLast4: "0000" })
      });
      await routeApi(failReq, env);
    }

    // 6th attempt should be blocked by lockout (429)
    const lockedReq = new Request("https://gymledger.online/api/self-checkin", {
      method: "POST",
      headers: testHeaders,
      body: JSON.stringify({ token: tokRes.token, memberCode: "0001", phoneLast4: "3210" })
    });
    const lockedRes = await routeApi(lockedReq, env);
    assert.equal(lockedRes.status, 429);
    const lockedJson = await lockedRes.json();
    assert.match(lockedJson.error, /lockout|temporary/i);
  });

  // -----------------------------------------------------------------
  // 11. Dedicated /kiosk Route Resolution
  // -----------------------------------------------------------------
  it("11. Dedicated /kiosk route resolves via ?g=<gymId> and ?key=<key>", async () => {
    sqlite.exec(`UPDATE gyms SET tv_self_checkin_enabled = 1 WHERE id = '${GYM1_ID}'`);

    // 11a. Access via key
    const kioskKeyReq = new Request(`https://gymledger.online/kiosk?key=${TV_SECRET_1}`);
    const kioskKeyRes = await publicTvCheckinPage(kioskKeyReq, env);
    assert.equal(kioskKeyRes.status, 200);
    const htmlKey = await kioskKeyRes.text();
    assert.match(htmlKey, /Spartan Fitness/);
    assert.match(htmlKey, /Scan to [Cc]heck [Ii]n/);
    assert.match(htmlKey, /\/logo\.png/);
    assert.doesNotMatch(htmlKey, /getUserMedia/);

    // 11b. Access via gymId ?g=gym_spartan_01
    const kioskGReq = new Request(`https://gymledger.online/kiosk?g=${GYM1_ID}`);
    const kioskGRes = await publicTvCheckinPage(kioskGReq, env);
    assert.equal(kioskGRes.status, 200);
    const htmlG = await kioskGRes.text();
    assert.match(htmlG, /Spartan Fitness/);
  });

  // -----------------------------------------------------------------
  // 12. Phone Check-In Page: Single Gym ID Form & Zero Camera Access
  // -----------------------------------------------------------------
  it("12. Phone /checkin page presents single Gym ID form with zero camera permission", async () => {
    sqlite.exec(`UPDATE gyms SET tv_self_checkin_enabled = 1 WHERE id = '${GYM1_ID}'`);
    const tokRes = await (await routeApi(new Request(`https://gymledger.online/api/tv/next-token?key=${TV_SECRET_1}`), env)).json();

    const phoneReq = new Request(`https://gymledger.online/checkin?g=${GYM1_ID}&t=${tokRes.token}`);
    const phoneRes = await publicPhoneCheckinPage(phoneReq, env);
    assert.equal(phoneRes.status, 200);
    const phoneHtml = await phoneRes.text();

    assert.match(phoneHtml, /name="memberCode"/);
    assert.match(phoneHtml, /Gym ID/);
    assert.match(phoneHtml, /Check in/);

    assert.doesNotMatch(phoneHtml, /getUserMedia/);
    assert.doesNotMatch(phoneHtml, /navigator\.mediaDevices/);
    assert.doesNotMatch(phoneHtml, /<video/);
  });

  // -----------------------------------------------------------------
  // 13. 5-Minute Duplicate Check-In Window Prevention
  // -----------------------------------------------------------------
  it("13. Prevents duplicate check-ins within 5 minutes even if daily limit is disabled", async () => {
    sqlite.exec(`UPDATE gyms SET tv_self_checkin_enabled = 1, tv_once_per_day = 0 WHERE id = '${GYM1_ID}'`);

    const tokRes1 = await (await routeApi(new Request(`https://gymledger.online/api/tv/next-token?key=${TV_SECRET_1}`), env)).json();
    const checkin1 = await routeApi(new Request("https://gymledger.online/api/self-checkin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: tokRes1.token, gymId: GYM1_ID, memberCode: "0001", phoneLast4: "3210" })
    }), env);
    assert.equal(checkin1.status, 201);
    const res1Json = await checkin1.json();
    assert.match(res1Json.message, /Checked in, welcome Vikram Malhotra/);

    // Attempt second checkin immediately with fresh token
    const tokRes2 = await (await routeApi(new Request(`https://gymledger.online/api/tv/next-token?key=${TV_SECRET_1}`), env)).json();
    const checkin2 = await routeApi(new Request("https://gymledger.online/api/self-checkin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: tokRes2.token, gymId: GYM1_ID, memberCode: "0001", phoneLast4: "3210" })
    }), env);
    assert.equal(checkin2.status, 409);
    const res2Json = await checkin2.json();
    assert.match(res2Json.error, /already checked in.*5 minutes/i);
  });

  // -----------------------------------------------------------------
  // 14. TV Live Feedback Check-In Celebration Format
  // -----------------------------------------------------------------
  it("14. TV polling returns member name and triggers '<name> checked in' feedback", async () => {
    sqlite.exec(`UPDATE gyms SET tv_self_checkin_enabled = 1, tv_once_per_day = 0 WHERE id = '${GYM1_ID}'`);

    const tokRes = await (await routeApi(new Request(`https://gymledger.online/api/tv/next-token?key=${TV_SECRET_1}`), env)).json();
    
    // Check in member
    await routeApi(new Request("https://gymledger.online/api/self-checkin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: tokRes.token, memberCode: "GYM-0001", phoneLast4: "3210" })
    }), env);

    // TV polls
    const pollRes = await routeApi(new Request(`https://gymledger.online/api/tv/poll?key=${TV_SECRET_1}&t=${tokRes.token}`), env);
    assert.equal(pollRes.status, 200);
    const pollJson = await pollRes.json();
    assert.equal(pollJson.used, true);
    assert.equal(pollJson.checkin.memberName, "Vikram Malhotra");
    assert.ok(pollJson.recentCheckins.length > 0);
  });
});
