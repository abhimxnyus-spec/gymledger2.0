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
  dateNow,
  isLocalOrTest,
  getTrustedClientIp
} from "../src/index.js";

function b64(bytes) {
  let s = "";
  for (const b of new Uint8Array(bytes)) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

async function sha256(str) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(str));
  return b64(buf);
}

async function sha256Hex(str) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(str));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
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

    CREATE TABLE tv_checkin_lockouts (
      key TEXT PRIMARY KEY,
      attempt_count INTEGER NOT NULL DEFAULT 1,
      locked_until INTEGER NOT NULL DEFAULT 0,
      updated_at INTEGER NOT NULL,
      expires_at INTEGER NOT NULL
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

  beforeEach(async () => {
    sqlite = initTestDatabase();
    d1 = createD1Adapter(sqlite);
    env = {
      DB: d1,
      JWT_SECRET: "test-jwt-secret-key-32b-minimum-ok",
      SESSION_SECRET: "test-session-secret-key-32b-minimum-ok"
    };
    _resetTvCheckinCache();
    await _resetTvLockouts(env);

    const hash1 = await sha256Hex(TV_SECRET_1);
    const hash2 = await sha256Hex(TV_SECRET_2);

    // Populate Gym 1 (Spartan Fitness)
    sqlite.exec(`
      INSERT INTO gyms (id, name, tv_self_checkin_enabled, tv_verify_method, tv_qr_expiry_seconds, tv_once_per_day, tv_display_secret, grace_days)
      VALUES ('${GYM1_ID}', 'Spartan Fitness', 0, 'gym_id_and_phone4', 60, 1, '${hash1}', 2);

      INSERT INTO gyms (id, name, tv_self_checkin_enabled, tv_verify_method, tv_qr_expiry_seconds, tv_once_per_day, tv_display_secret)
      VALUES ('${GYM2_ID}', 'Titan Gym', 1, 'gym_id_and_phone4', 60, 1, '${hash2}');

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
        tvOncePerDay: 1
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

    // Database stores strictly SHA-256 hash (64 hex characters), NEVER the raw secret
    const dbGym = sqlite.prepare("SELECT tv_display_secret FROM gyms WHERE id = ?").get(GYM1_ID);
    assert.notEqual(dbGym.tv_display_secret, regenJson.tvDisplaySecret, "Database must store only hash, not raw secret");
    assert.equal(dbGym.tv_display_secret.length, 64, "Stored hash must be 64-character SHA-256 hex string");

    // New secret key works with TV next-token
    const newKeyReq = new Request(`https://gymledger.online/api/tv/next-token?key=${regenJson.tvDisplaySecret}`);
    const newKeyRes = await routeApi(newKeyReq, env);
    assert.equal(newKeyRes.status, 200, "New secret key should authenticate successfully");

    // Old secret key is now rejected
    const oldKeyReq = new Request(`https://gymledger.online/api/tv/next-token?key=${TV_SECRET_1}`);
    const oldKeyRes = await routeApi(oldKeyReq, env);
    assert.equal(oldKeyRes.status, 401);

    // GET /api/settings/tv-checkin masks the secret (only shown once upon generation/regeneration)
    const getSettingsReq = new Request("https://gymledger.online/api/settings/tv-checkin", {
      method: "GET",
      headers: ownerHeaders
    });
    const getSettingsRes = await routeApi(getSettingsReq, env);
    assert.equal(getSettingsRes.status, 200);
    const getSettingsJson = await getSettingsRes.json();
    assert.equal(getSettingsJson.hasKey, true);
    assert.equal(getSettingsJson.tvDisplaySecret, null, "Raw key must be null on subsequent GET calls");
    assert.ok(getSettingsJson.tvDisplaySecretMasked, "Masked placeholder should be returned");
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

    // 4a. Wrong last-4 digits fails with generic error message
    const wrongDigitsReq = new Request("https://gymledger.online/api/self-checkin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, memberCode: "GYM-0001", phoneLast4: "9999" })
    });
    const wrongRes = await routeApi(wrongDigitsReq, env);
    assert.equal(wrongRes.status, 400);
    const wrongJson = await wrongRes.json();
    assert.equal(wrongJson.error, "Details did not match. Please check and try again.");

    // 4b. Non-existent member ID fails with identical generic error message
    const noMemberReq = new Request("https://gymledger.online/api/self-checkin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, memberCode: "GYM-9999", phoneLast4: "3210" })
    });
    const noMemberRes = await routeApi(noMemberReq, env);
    assert.equal(noMemberRes.status, 400);
    const noMemberJson = await noMemberRes.json();
    assert.equal(noMemberJson.error, "Details did not match. Please check and try again.");

    // 4c. Correct member ID (0001) + last 4 digits (3210) succeeds
    const validReq = new Request("https://gymledger.online/api/self-checkin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, memberCode: "0001", phoneLast4: "3210" })
    });
    const validRes = await routeApi(validReq, env);
    assert.equal(validRes.status, 201);
    const validJson = await validRes.json();
    assert.equal(validJson.ok, true);
    assert.equal(validJson.memberName, "Vikram Malhotra");

    // Verify TV Poll picked up the checkin!
    const pollReq = new Request(`https://gymledger.online/api/tv/poll?key=${TV_SECRET_1}&t=${token}`);
    const pollRes = await routeApi(pollReq, env);
    assert.equal(pollRes.status, 200);
    const pollJson = await pollRes.json();
    assert.equal(pollJson.used, true);
    assert.equal(pollJson.checkin.memberName, "Vikram Malhotra");
    assert.equal(pollJson.recentCheckins.length, 1);

    // 4d. QR Token Reuse: 10 different members check in with the SAME live token and all succeed
    // Seed 10 active members (1001 to 1010) for Gym 1
    for (let m = 1; m <= 10; m++) {
      const code = String(1000 + m);
      sqlite.exec(`
        INSERT OR REPLACE INTO members (id, gym_id, full_name, member_number, member_code, phone, status, start_date, end_date)
        VALUES ('mem_batch_${code}', '${GYM1_ID}', 'Batch Member ${m}', '${code}', '${code}', '987654${code}', 'active', '2026-01-01', '2026-12-31')
      `);
    }

    // Generate one live rotating token
    const multiTokenRes = await (await routeApi(new Request(`https://gymledger.online/api/tv/next-token?key=${TV_SECRET_1}`), env)).json();
    const liveSharedToken = multiTokenRes.token;

    // Clear attendance for this test
    sqlite.exec("DELETE FROM attendance");

    // All 10 different members check in with this single live token
    for (let m = 1; m <= 10; m++) {
      const code = String(1000 + m);
      const memberReq = new Request("https://gymledger.online/api/self-checkin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: liveSharedToken, memberCode: code, phoneLast4: code })
      });
      const memberRes = await routeApi(memberReq, env);
      assert.equal(memberRes.status, 201, `Member ${m} (ID ${code}) should check in successfully on shared token`);
      const memberJson = await memberRes.json();
      assert.equal(memberJson.ok, true);
    }

    // 4e. One member checking in twice is rejected (409 Conflict)
    const duplicateReq = new Request("https://gymledger.online/api/self-checkin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: liveSharedToken, memberCode: "1001", phoneLast4: "1001" })
    });
    const dupRes = await routeApi(duplicateReq, env);
    assert.equal(dupRes.status, 409);
    const dupJson = await dupRes.json();
    assert.match(dupJson.error, /already checked in/i);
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

    // 5c. Wrong phone number fails with generic error message
    const wrongPhoneReq = new Request("https://gymledger.online/api/self-checkin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: tokRes2.token, phone: "9876500000" })
    });
    const wrongPhoneRes = await routeApi(wrongPhoneReq, env);
    assert.equal(wrongPhoneRes.status, 400);
    const wrongPhoneJson = await wrongPhoneRes.json();
    assert.equal(wrongPhoneJson.error, "Details did not match. Please check and try again.");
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
    assert.equal(crossJson.error, "Details did not match. Please check and try again.");
  });

  // -----------------------------------------------------------------
  // 9. Point 1: Must NEVER Check In Without Unexpired Rotating QR Token
  // -----------------------------------------------------------------
  it("9. Check-in strictly requires currently valid, unexpired rotating QR token", async () => {
    sqlite.exec(`UPDATE gyms SET tv_self_checkin_enabled = 1, tv_once_per_day = 0 WHERE id = '${GYM1_ID}'`);

    // 9a. Missing token is rejected with 400
    const missingTokenReq = new Request("https://gymledger.online/api/self-checkin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ memberCode: "0001", phoneLast4: "3210" })
    });
    const missingRes = await routeApi(missingTokenReq, env);
    assert.equal(missingRes.status, 400);
    const missingJson = await missingRes.json();
    assert.match(missingJson.error, /token is required/i);

    // 9b. Non-existent token is rejected with 400
    const invalidTokenReq = new Request("https://gymledger.online/api/self-checkin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: "tok_invalid_1234567890", memberCode: "0001", phoneLast4: "3210" })
    });
    const invalidRes = await routeApi(invalidTokenReq, env);
    assert.equal(invalidRes.status, 400);
    const invalidJson = await invalidRes.json();
    assert.match(invalidJson.error, /expired|invalid/i);

    // 9c. Expired token in database is rejected with 400
    const expiredTok = "tok_expired_test_9c";
    sqlite.exec(`INSERT INTO tv_checkin_tokens (token, gym_id, expires_at, used) VALUES ('${expiredTok}', '${GYM1_ID}', 1000, 0)`);
    const expiredReq = new Request("https://gymledger.online/api/self-checkin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: expiredTok, memberCode: "0001", phoneLast4: "3210" })
    });
    const expRes = await routeApi(expiredReq, env);
    assert.equal(expRes.status, 400);
    const expJson = await expRes.json();
    assert.match(expJson.error, /expired/i);

    // 9d. Only a valid unexpired rotating token succeeds
    const tokRes = await (await routeApi(new Request(`https://gymledger.online/api/tv/next-token?key=${TV_SECRET_1}`), env)).json();
    const validReq = new Request("https://gymledger.online/api/self-checkin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: tokRes.token, memberCode: "0001", phoneLast4: "3210" })
    });
    const validRes = await routeApi(validReq, env);
    assert.equal(validRes.status, 201);
    const validJson = await validRes.json();
    assert.equal(validJson.memberName, "Vikram Malhotra");
  });

  // -----------------------------------------------------------------
  // 10. Point 3: Lockout Applied Per IP + Gym ID + Target Member ID
  // -----------------------------------------------------------------
  it("10. Lockout is scoped to IP + Gym ID + target member ID: attacker on shared Wi-Fi cannot lock out other members", async () => {
    _resetTvLockouts();
    sqlite.exec(`UPDATE gyms SET tv_self_checkin_enabled = 1, tv_once_per_day = 0 WHERE id = '${GYM1_ID}'`);
    sqlite.exec(`UPDATE gyms SET tv_self_checkin_enabled = 1, tv_once_per_day = 0 WHERE id = '${GYM2_ID}'`);
    const tokResGym1 = await (await routeApi(new Request(`https://gymledger.online/api/tv/next-token?key=${TV_SECRET_1}`), env)).json();

    const sharedWifiIp = "192.168.1.100";
    const sharedWifiHeaders = {
      "Content-Type": "application/json",
      "x-test-client-ip": sharedWifiIp
    };

    // 10a. Attacker on shared Wi-Fi sends 5 failed attempts guessing Vikram's ID (0001)
    for (let i = 0; i < 5; i++) {
      const failReq = new Request("https://gymledger.online/api/self-checkin", {
        method: "POST",
        headers: sharedWifiHeaders,
        body: JSON.stringify({ token: tokResGym1.token, memberCode: "0001", phoneLast4: "9999" })
      });
      await routeApi(failReq, env);
    }

    // 10b. 6th attempt from the shared Wi-Fi targeting member 0001 is locked out (429)
    const lockedReq = new Request("https://gymledger.online/api/self-checkin", {
      method: "POST",
      headers: sharedWifiHeaders,
      body: JSON.stringify({ token: tokResGym1.token, memberCode: "0001", phoneLast4: "3210" })
    });
    const lockedRes = await routeApi(lockedReq, env);
    assert.equal(lockedRes.status, 429);
    const lockedJson = await lockedRes.json();
    assert.match(lockedJson.error, /lockout|temporary/i);

    // 10c. Another member (1002) on the EXACT SAME shared Wi-Fi IP is NOT locked out and checks in with 201
    sqlite.exec(`
      INSERT OR REPLACE INTO members (id, gym_id, full_name, member_number, member_code, phone, status, start_date, end_date)
      VALUES ('mem_other_1002', '${GYM1_ID}', 'Rohan Das', '1002', '1002', '9876541002', 'active', '2026-01-01', '2026-12-31')
    `);
    const otherMemberReq = new Request("https://gymledger.online/api/self-checkin", {
      method: "POST",
      headers: sharedWifiHeaders,
      body: JSON.stringify({ token: tokResGym1.token, memberCode: "1002", phoneLast4: "1002" })
    });
    const otherRes = await routeApi(otherMemberReq, env);
    assert.equal(otherRes.status, 201, "Other member on same Wi-Fi should not be locked out");
    const otherJson = await otherRes.json();
    assert.equal(otherJson.memberName, "Rohan Das");

    // 10d. Honest member 0001 on their cellular data (different IP) is NOT locked out and checks in with 201
    const cellularHeaders = {
      "Content-Type": "application/json",
      "x-test-client-ip": "10.0.0.88"
    };
    const freshTokRes = await (await routeApi(new Request(`https://gymledger.online/api/tv/next-token?key=${TV_SECRET_1}`), env)).json();
    const honestReq = new Request("https://gymledger.online/api/self-checkin", {
      method: "POST",
      headers: cellularHeaders,
      body: JSON.stringify({ token: freshTokRes.token, memberCode: "0001", phoneLast4: "3210" })
    });
    const honestRes = await routeApi(honestReq, env);
    assert.equal(honestRes.status, 201, "Legitimate member on their own IP should not be locked out");
    const honestJson = await honestRes.json();
    assert.equal(honestJson.memberName, "Vikram Malhotra");
  });

  // -----------------------------------------------------------------
  // 11. Point 2: Secret Kiosk Key Scoping, Revocation, and Poll Authorization
  // -----------------------------------------------------------------
  it("11. Kiosk and poll require valid secret key, key is scoped to one gym and revocable", async () => {
    sqlite.exec(`UPDATE gyms SET tv_self_checkin_enabled = 1 WHERE id = '${GYM1_ID}'`);

    // 11a. Access /kiosk with valid key succeeds (200)
    const kioskKeyReq = new Request(`https://gymledger.online/kiosk?key=${TV_SECRET_1}`);
    const kioskKeyRes = await publicTvCheckinPage(kioskKeyReq, env);
    assert.equal(kioskKeyRes.status, 200);
    const htmlKey = await kioskKeyRes.text();
    assert.match(htmlKey, /Spartan Fitness/);
    assert.match(htmlKey, /Scan to [Cc]heck [Ii]n/);
    assert.doesNotMatch(htmlKey, /getUserMedia/);

    // 11b. Access /kiosk without key or session is strictly rejected with 401
    const unauthKioskReq = new Request("https://gymledger.online/kiosk");
    const unauthKioskRes = await publicTvCheckinPage(unauthKioskReq, env);
    assert.equal(unauthKioskRes.status, 401);

    // 11c. Access /kiosk with unauthenticated ?g= without key is rejected with 401
    const guessGymKioskReq = new Request(`https://gymledger.online/kiosk?g=${GYM1_ID}`);
    const guessGymKioskRes = await publicTvCheckinPage(guessGymKioskReq, env);
    assert.equal(guessGymKioskRes.status, 401);

    // 11d. /api/tv/poll without key returns 401
    const pollNoKeyRes = await routeApi(new Request("https://gymledger.online/api/tv/poll"), env);
    assert.equal(pollNoKeyRes.status, 401);

    // 11e. /api/tv/poll with invalid key returns 401
    const pollBadKeyRes = await routeApi(new Request("https://gymledger.online/api/tv/poll?key=tv_sec_fake"), env);
    assert.equal(pollBadKeyRes.status, 401);

    // 11f. /api/tv/poll with disabled gym returns 403
    sqlite.exec(`UPDATE gyms SET tv_self_checkin_enabled = 0 WHERE id = '${GYM1_ID}'`);
    const pollDisabledRes = await routeApi(new Request(`https://gymledger.online/api/tv/poll?key=${TV_SECRET_1}`), env);
    assert.equal(pollDisabledRes.status, 403);
    sqlite.exec(`UPDATE gyms SET tv_self_checkin_enabled = 1 WHERE id = '${GYM1_ID}'`);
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

  // -----------------------------------------------------------------
  // 15. Enumeration Defense: Per-IP + Gym ID Cap on Total Failed Attempts (30 failed attempts -> 429)
  // -----------------------------------------------------------------
  it("15. Secondary rate limit: per-IP + Gym ID cap on total failed attempts (30 failed attempts across all member IDs) returns 429", async () => {
    _resetTvLockouts();
    sqlite.exec(`UPDATE gyms SET tv_self_checkin_enabled = 1, tv_once_per_day = 0 WHERE id = '${GYM1_ID}'`);
    const tokRes = await (await routeApi(new Request(`https://gymledger.online/api/tv/next-token?key=${TV_SECRET_1}`), env)).json();

    const attackIp = "198.51.100.22";
    const attackHeaders = {
      "Content-Type": "application/json",
      "x-test-client-ip": attackIp
    };

    // Attacker cycles through 30 DIFFERENT member IDs from the same IP (each fails only once)
    for (let i = 1; i <= 30; i++) {
      const code = "ENUM_" + String(i).padStart(4, "0");
      const failReq = new Request("https://gymledger.online/api/self-checkin", {
        method: "POST",
        headers: attackHeaders,
        body: JSON.stringify({ token: tokRes.token, memberCode: code, phoneLast4: "9999" })
      });
      const res = await routeApi(failReq, env);
      if (i < 30) {
        assert.equal(res.status, 400, `Attempt ${i} should return 400`);
        const json = await res.json();
        assert.equal(json.error, "Details did not match. Please check and try again.");
      } else {
        // The 30th failure reaches the enumeration threshold
        assert.ok([400, 429].includes(res.status));
      }
    }

    // 31st attempt from this IP is blocked with 429 even when trying a completely different ID or valid member
    const blockedReq = new Request("https://gymledger.online/api/self-checkin", {
      method: "POST",
      headers: attackHeaders,
      body: JSON.stringify({ token: tokRes.token, memberCode: "ENUM_0031", phoneLast4: "9999" })
    });
    const blockedRes = await routeApi(blockedReq, env);
    assert.equal(blockedRes.status, 429, "Enumeration attempt over 30 failed requests from same IP must return 429");
    const blockedJson = await blockedRes.json();
    assert.match(blockedJson.error, /too many failed attempts|15 minutes/i);

    // Another IP (legitimate member on another device) is NOT blocked and checks in successfully with 201
    const legitimateHeaders = {
      "Content-Type": "application/json",
      "x-test-client-ip": "203.0.113.88"
    };
    const legitReq = new Request("https://gymledger.online/api/self-checkin", {
      method: "POST",
      headers: legitimateHeaders,
      body: JSON.stringify({ token: tokRes.token, memberCode: "0001", phoneLast4: "3210" })
    });
    const legitRes = await routeApi(legitReq, env);
    assert.equal(legitRes.status, 201, "Legitimate member on different IP should not be impacted by attacker IP lockout");
    const legitJson = await legitRes.json();
    assert.equal(legitJson.memberName, "Vikram Malhotra");
  });

  // -----------------------------------------------------------------
  // 16. Secret Key Hashing: Stored Hash Itself as Key Returns 401
  // -----------------------------------------------------------------
  it("16. Secret key authentication matches ONLY when sha256Hex(key) equals stored hash; sending stored hash returns 401", async () => {
    sqlite.exec(`UPDATE gyms SET tv_self_checkin_enabled = 1 WHERE id = '${GYM1_ID}'`);

    // 1. Raw secret key TV_SECRET_1 works
    const validReq = new Request(`https://gymledger.online/api/tv/next-token?key=${TV_SECRET_1}`);
    const validRes = await routeApi(validReq, env);
    assert.equal(validRes.status, 200);

    // 2. Sending the stored SHA-256 hash itself as ?key= fails with 401
    const storedHashRow = sqlite.prepare("SELECT tv_display_secret FROM gyms WHERE id = ?").get(GYM1_ID);
    assert.equal(storedHashRow.tv_display_secret.length, 64, "Database must store 64-char SHA-256 hex string");

    const hashKeyReq = new Request(`https://gymledger.online/api/tv/next-token?key=${storedHashRow.tv_display_secret}`);
    const hashKeyRes = await routeApi(hashKeyReq, env);
    assert.equal(hashKeyRes.status, 401, "Sending the stored hash as ?key= must return 401 Unauthorized");
    const hashJson = await hashKeyRes.json();
    assert.match(hashJson.error, /invalid|expired/i);
  });

  // -----------------------------------------------------------------
  // 17. Client IP Extraction: Strictly Uses CF-Connecting-IP & Ignores X-Forwarded-For
  // -----------------------------------------------------------------
  it("17. Rate limiting strictly uses CF-Connecting-IP header and ignores forged X-Forwarded-For", async () => {
    await _resetTvLockouts(env);
    sqlite.exec(`UPDATE gyms SET tv_self_checkin_enabled = 1, tv_once_per_day = 0 WHERE id = '${GYM1_ID}'`);
    const tokRes = await (await routeApi(new Request(`https://gymledger.online/api/tv/next-token?key=${TV_SECRET_1}`), env)).json();

    const realClientIp = "203.0.113.55";

    // Attacker sends 5 failed attempts targeting member 0001, providing CF-Connecting-IP and spoofed X-Forwarded-For headers
    for (let i = 1; i <= 5; i++) {
      const req = new Request("https://gymledger.online/api/self-checkin", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "CF-Connecting-IP": realClientIp,
          "X-Forwarded-For": `10.99.${i}.1, 192.168.0.1` // Forged IP spoofing attempt
        },
        body: JSON.stringify({ token: tokRes.token, memberCode: "0001", phoneLast4: "9999" })
      });
      await routeApi(req, env);
    }

    // 6th attempt from realClientIp is locked out (429) despite sending a different X-Forwarded-For
    const lockedReq = new Request("https://gymledger.online/api/self-checkin", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "CF-Connecting-IP": realClientIp,
        "X-Forwarded-For": "172.16.0.99"
      },
      body: JSON.stringify({ token: tokRes.token, memberCode: "0001", phoneLast4: "3210" })
    });
    const lockedRes = await routeApi(lockedReq, env);
    assert.equal(lockedRes.status, 429, "Lockout must trigger based on CF-Connecting-IP, ignoring forged X-Forwarded-For");

    // A different CF-Connecting-IP is NOT locked out, even if it shares the spoofed X-Forwarded-For header
    const differentIpReq = new Request("https://gymledger.online/api/self-checkin", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "CF-Connecting-IP": "198.51.100.77",
        "X-Forwarded-For": "10.99.1.1" // Same X-Forwarded-For as attacker used
      },
      body: JSON.stringify({ token: tokRes.token, memberCode: "0001", phoneLast4: "3210" })
    });
    const diffRes = await routeApi(differentIpReq, env);
    assert.equal(diffRes.status, 201, "Different CF-Connecting-IP must not be locked out");
  });

  // -----------------------------------------------------------------
  // 18. Timing Parity: Non-Existent Member vs Wrong Phone Digits
  // -----------------------------------------------------------------
  it("18. Response time for non-existent member and wrong phone is comparable (no timing side-channel)", async () => {
    await _resetTvLockouts(env);
    sqlite.exec(`UPDATE gyms SET tv_self_checkin_enabled = 1, tv_once_per_day = 0 WHERE id = '${GYM1_ID}'`);
    const tokRes = await (await routeApi(new Request(`https://gymledger.online/api/tv/next-token?key=${TV_SECRET_1}`), env)).json();

    const nonExistentReq = () => new Request("https://gymledger.online/api/self-checkin", {
      method: "POST",
      headers: { "Content-Type": "application/json", "CF-Connecting-IP": "192.168.5.1" },
      body: JSON.stringify({ token: tokRes.token, memberCode: "GYM-9999", phoneLast4: "3210" })
    });

    const wrongPhoneReq = () => new Request("https://gymledger.online/api/self-checkin", {
      method: "POST",
      headers: { "Content-Type": "application/json", "CF-Connecting-IP": "192.168.5.2" },
      body: JSON.stringify({ token: tokRes.token, memberCode: "GYM-0001", phoneLast4: "9999" })
    });

    // Warm up JIT
    await routeApi(nonExistentReq(), env);
    await routeApi(wrongPhoneReq(), env);
    await _resetTvLockouts(env);

    const t0 = performance.now();
    const res1 = await routeApi(nonExistentReq(), env);
    const t1 = performance.now();
    const durationNonExistent = t1 - t0;

    const t2 = performance.now();
    const res2 = await routeApi(wrongPhoneReq(), env);
    const t3 = performance.now();
    const durationWrongPhone = t3 - t2;

    assert.equal(res1.status, 400);
    assert.equal(res2.status, 400);
    const diff = Math.abs(durationNonExistent - durationWrongPhone);
    assert.ok(diff < 50, `Timing difference (${diff.toFixed(2)}ms) should be minimal`);
  });

  // -----------------------------------------------------------------
  // 19. Atomic Counter Increment (Concurrency Test)
  // -----------------------------------------------------------------
  it("19. Atomic counter increment: concurrent failed attempts correctly increment attempt_count in D1", async () => {
    await _resetTvLockouts(env);
    sqlite.exec(`UPDATE gyms SET tv_self_checkin_enabled = 1, tv_once_per_day = 0 WHERE id = '${GYM1_ID}'`);
    const tokRes = await (await routeApi(new Request(`https://gymledger.online/api/tv/next-token?key=${TV_SECRET_1}`), env)).json();

    const TEST_IP = "10.99.1.50";
    // Fire 10 concurrent requests targeting member GYM-0001 with wrong phone
    const promises = Array.from({ length: 10 }, () =>
      routeApi(new Request("https://gymledger.online/api/self-checkin", {
        method: "POST",
        headers: { "Content-Type": "application/json", "CF-Connecting-IP": TEST_IP },
        body: JSON.stringify({ token: tokRes.token, memberCode: "GYM-0001", phoneLast4: "0000" })
      }), env)
    );

    const responses = await Promise.all(promises);
    for (const res of responses) {
      assert.ok(res.status === 400 || res.status === 429, `Status should be 400 or 429, got ${res.status}`);
    }

    // Inspect D1 table tv_checkin_lockouts directly
    const lockoutRow = sqlite.prepare("SELECT attempt_count, locked_until FROM tv_checkin_lockouts WHERE key = ?").get(`tv_lockout:${TEST_IP}:${GYM1_ID}:0001`);
    assert.ok(lockoutRow, "Lockout record must exist in tv_checkin_lockouts");
    assert.equal(lockoutRow.attempt_count, 10, "Atomic UPSERT must produce an exact count of 10 attempts without race-condition drops");
    assert.ok(lockoutRow.locked_until > Date.now(), "Target member must be locked out after 10 attempts");

    const enumRow = sqlite.prepare("SELECT attempt_count FROM tv_checkin_lockouts WHERE key = ?").get(`tv_enum:${TEST_IP}:${GYM1_ID}`);
    assert.ok(enumRow, "Enum record must exist in tv_checkin_lockouts");
    assert.equal(enumRow.attempt_count, 10, "Enum attempt count must also be exactly 10");
  });

  // -----------------------------------------------------------------
  // 20. Security Confirmation: isLocalOrTest() Cannot Be Spoofed by Edge Traffic
  // -----------------------------------------------------------------
  it("20. Security confirmation: isLocalOrTest() cannot be spoofed by client headers when cf-ray is present", async () => {
    // A request routed through Cloudflare edge carries cf-ray
    const edgeReqSpoofed = new Request("https://gymledger.online/checkin", {
      headers: {
        "cf-ray": "8e3b1c2a3b4c5d6e-LHR",
        "host": "localhost:8787",
        "origin": "http://localhost:8787",
        "x-test-client-ip": "10.0.0.99",
        "x-test-harness": "true"
      }
    });

    // isLocalOrTest MUST return false unconditionally when cf-ray is present
    assert.equal(isLocalOrTest(edgeReqSpoofed), false, "Edge request with cf-ray must NEVER be treated as local or test");

    // getTrustedClientIp must ignore x-test-client-ip when cf-ray is present and cf-connecting-ip is missing
    assert.equal(getTrustedClientIp(edgeReqSpoofed), null, "Edge request without cf-connecting-ip must return null, ignoring x-test-client-ip");

    // True local request without cf-ray
    const localReq = new Request("http://localhost:8787/checkin");
    assert.equal(isLocalOrTest(localReq), true, "Local request without cf-ray is recognized as local");
  });

  // -----------------------------------------------------------------
  // 21. Security Confirmation: Missing CF-Connecting-IP in Production is Rejected
  // -----------------------------------------------------------------
  it("21. Security confirmation: Edge request missing CF-Connecting-IP is rejected and logged, not pooled to 127.0.0.1", async () => {
    await _resetTvLockouts(env);
    sqlite.exec(`UPDATE gyms SET tv_self_checkin_enabled = 1 WHERE id = '${GYM1_ID}'`);
    const tokRes = await (await routeApi(new Request(`https://gymledger.online/api/tv/next-token?key=${TV_SECRET_1}`), env)).json();

    // Edge request with cf-ray but NO cf-connecting-ip
    const edgeReqNoIp = new Request("https://gymledger.online/api/self-checkin", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "cf-ray": "8e3b1c2a3b4c5d6e-LHR"
      },
      body: JSON.stringify({ token: tokRes.token, memberCode: "GYM-0001", phoneLast4: "1234" })
    });

    const res = await routeApi(edgeReqNoIp, env);
    assert.equal(res.status, 400);
    const data = await res.json();
    assert.match(data.error, /unable to determine client network/i);

    // Confirm that tv_checkin_lockouts has NO records for 127.0.0.1
    const pooledRows = sqlite.prepare("SELECT * FROM tv_checkin_lockouts WHERE key LIKE '%127.0.0.1%'").all();
    assert.equal(pooledRows.length, 0, "No lockout records should be created under shared 127.0.0.1 pool");
  });

  // -----------------------------------------------------------------
  // 22. Migration Idempotency: 0045 & 0046 Independence
  // -----------------------------------------------------------------
  it("22. Migration idempotency: ensureTvCheckinColumns does not skip creating tv_checkin_lockouts if 0045 is already recorded", async () => {
    const testDb = new DatabaseSync(":memory:");
    testDb.exec(`
      CREATE TABLE d1_migrations (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT UNIQUE, applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL);
      INSERT INTO d1_migrations (name) VALUES ('0045_tv_qr_self_checkin.sql');
      CREATE TABLE gyms (id TEXT PRIMARY KEY, tv_self_checkin_enabled INTEGER DEFAULT 0, tv_verify_method TEXT DEFAULT 'gym_id_and_phone4', tv_qr_expiry_seconds INTEGER DEFAULT 60, tv_once_per_day INTEGER DEFAULT 1, tv_display_secret TEXT, tv_display_secret_created_at TEXT);
    `);

    _resetTvCheckinCache();
    const testEnv = { DB: createD1Adapter(testDb) };
    await ensureTvCheckinColumns(testEnv);

    // Verify that tv_checkin_lockouts table was created despite 0045 already being recorded
    const tables = testDb.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='tv_checkin_lockouts'").all();
    assert.equal(tables.length, 1, "tv_checkin_lockouts table must exist even when 0045 was already in d1_migrations");

    const migs = testDb.prepare("SELECT name FROM d1_migrations WHERE name='0046_tv_checkin_lockouts.sql'").all();
    assert.equal(migs.length, 1, "0046_tv_checkin_lockouts.sql must be recorded in d1_migrations");
  });

  // -----------------------------------------------------------------
  // 23. Rolling Window (a): After lock expires, next failure starts from count 1
  // -----------------------------------------------------------------
  it("23. Lock expiry reset: after a lock expires, the next failure starts from count 1, not an instant re-lock", async () => {
    await _resetTvLockouts(env);
    sqlite.exec(`UPDATE gyms SET tv_self_checkin_enabled = 1, tv_once_per_day = 0 WHERE id = '${GYM1_ID}'`);
    const tokRes = await (await routeApi(new Request(`https://gymledger.online/api/tv/next-token?key=${TV_SECRET_1}`), env)).json();

    const TEST_IP = "10.88.1.1";
    const lockoutKey = `tv_lockout:${TEST_IP}:${GYM1_ID}:0001`;

    // 5 consecutive failures triggers lockout
    for (let i = 0; i < 5; i++) {
      const res = await routeApi(new Request("https://gymledger.online/api/self-checkin", {
        method: "POST",
        headers: { "Content-Type": "application/json", "CF-Connecting-IP": TEST_IP },
        body: JSON.stringify({ token: tokRes.token, memberCode: "GYM-0001", phoneLast4: "0000" })
      }), env);
      if (i < 4) {
        assert.equal(res.status, 400);
      } else {
        assert.equal(res.status, 429, "5th failure must trigger 429 lockout");
      }
    }

    // Verify row is locked
    const rowLocked = sqlite.prepare("SELECT attempt_count, locked_until FROM tv_checkin_lockouts WHERE key = ?").get(lockoutKey);
    assert.equal(rowLocked.attempt_count, 5);
    assert.ok(rowLocked.locked_until > Date.now());

    // Simulate lock expiration (locked_until in the past)
    const expiredLockTime = Date.now() - 5000;
    sqlite.prepare("UPDATE tv_checkin_lockouts SET locked_until = ?, updated_at = ? WHERE key = ?").run(expiredLockTime, expiredLockTime, lockoutKey);

    // Fire the next failure after lock expiration
    const postExpiryRes = await routeApi(new Request("https://gymledger.online/api/self-checkin", {
      method: "POST",
      headers: { "Content-Type": "application/json", "CF-Connecting-IP": TEST_IP },
      body: JSON.stringify({ token: tokRes.token, memberCode: "GYM-0001", phoneLast4: "0000" })
    }), env);

    // Must return 400 (NOT 429 instant re-lock)
    assert.equal(postExpiryRes.status, 400, "After lock expires, first failure must return 400, not an instant re-lock (429)");

    // Inspect D1: attempt_count must have reset to 1, and locked_until must be 0
    const rowReset = sqlite.prepare("SELECT attempt_count, locked_until FROM tv_checkin_lockouts WHERE key = ?").get(lockoutKey);
    assert.equal(rowReset.attempt_count, 1, "Attempt count must reset to 1 after expired lock");
    assert.equal(rowReset.locked_until, 0, "locked_until must be 0 after reset to count 1");
  });

  // -----------------------------------------------------------------
  // 24. Rolling Window (b): 4 failures, 15+ minutes pass, then 1 failure does not lock
  // -----------------------------------------------------------------
  it("24. Rolling window decay: 4 failures, then 15+ minutes pass, then 1 failure resets to count 1 without locking", async () => {
    await _resetTvLockouts(env);
    sqlite.exec(`UPDATE gyms SET tv_self_checkin_enabled = 1, tv_once_per_day = 0 WHERE id = '${GYM1_ID}'`);
    const tokRes = await (await routeApi(new Request(`https://gymledger.online/api/tv/next-token?key=${TV_SECRET_1}`), env)).json();

    const TEST_IP = "10.88.1.2";
    const lockoutKey = `tv_lockout:${TEST_IP}:${GYM1_ID}:0001`;

    // 4 consecutive failures (below threshold of 5)
    for (let i = 0; i < 4; i++) {
      const res = await routeApi(new Request("https://gymledger.online/api/self-checkin", {
        method: "POST",
        headers: { "Content-Type": "application/json", "CF-Connecting-IP": TEST_IP },
        body: JSON.stringify({ token: tokRes.token, memberCode: "GYM-0001", phoneLast4: "0000" })
      }), env);
      assert.equal(res.status, 400);
    }

    const rowBeforeDecay = sqlite.prepare("SELECT attempt_count, locked_until FROM tv_checkin_lockouts WHERE key = ?").get(lockoutKey);
    assert.equal(rowBeforeDecay.attempt_count, 4);
    assert.equal(rowBeforeDecay.locked_until, 0);

    // Simulate 16 minutes passing since the last failure
    const pastTime = Date.now() - (16 * 60 * 1000);
    sqlite.prepare("UPDATE tv_checkin_lockouts SET updated_at = ? WHERE key = ?").run(pastTime, lockoutKey);

    // Fire 1 more failure
    const fifthRes = await routeApi(new Request("https://gymledger.online/api/self-checkin", {
      method: "POST",
      headers: { "Content-Type": "application/json", "CF-Connecting-IP": TEST_IP },
      body: JSON.stringify({ token: tokRes.token, memberCode: "GYM-0001", phoneLast4: "0000" })
    }), env);

    // Must return 400 (NOT 429) because the rolling 15m window decayed the previous attempts
    assert.equal(fifthRes.status, 400, "1 failure after 15+ minutes must return 400, not lock out (429)");

    const rowAfterDecay = sqlite.prepare("SELECT attempt_count, locked_until FROM tv_checkin_lockouts WHERE key = ?").get(lockoutKey);
    assert.equal(rowAfterDecay.attempt_count, 1, "Attempt count must reset to 1 because prior attempts were outside 15-minute rolling window");
    assert.equal(rowAfterDecay.locked_until, 0, "Must not be locked out");
  });

  // -----------------------------------------------------------------
  // 25. tv_ip Throttle Cap Counts ONLY Failures, Never Successful Check-ins
  // -----------------------------------------------------------------
  it("25. Busy gym Wi-Fi: 100 successful check-ins from the same IP (different members) all succeed with no 429 throttling", async () => {
    await _resetTvLockouts(env);
    sqlite.exec(`UPDATE gyms SET tv_self_checkin_enabled = 1, tv_once_per_day = 0 WHERE id = '${GYM1_ID}'`);
    sqlite.exec("DELETE FROM attendance");

    // Seed 100 distinct members in Gym 1 (numbers 101 to 200 to avoid collision with base seed)
    for (let i = 101; i <= 200; i++) {
      const mId = `mem_busy_wifi_${i}`;
      const numStr = String(i).padStart(4, "0");
      const code = `GYM-${numStr}`;
      const phone = `987654${numStr}`;
      sqlite.prepare(`
        INSERT OR REPLACE INTO members (id, gym_id, full_name, phone, status, member_number, member_code, start_date, end_date)
        VALUES (?, ?, ?, ?, 'active', ?, ?, '2026-01-01', '2027-01-01')
      `).run(mId, GYM1_ID, `Busy Member ${i}`, phone, numStr, code);
    }

    const SHARED_GYM_WIFI_IP = "203.0.113.88";
    // Obtain a rotating token for Gym 1 (valid for multiple members within validity window)
    const tokRes = await (await routeApi(new Request(`https://gymledger.online/api/tv/next-token?key=${TV_SECRET_1}`), env)).json();

    // Check in 100 distinct members from the exact same gym Wi-Fi IP
    for (let i = 101; i <= 200; i++) {
      const code = `GYM-${String(i).padStart(4, "0")}`;
      const phoneLast4 = String(i).padStart(4, "0");
      const res = await routeApi(new Request("https://gymledger.online/api/self-checkin", {
        method: "POST",
        headers: { "Content-Type": "application/json", "CF-Connecting-IP": SHARED_GYM_WIFI_IP },
        body: JSON.stringify({ token: tokRes.token, memberCode: code, phoneLast4: phoneLast4 })
      }), env);

      assert.equal(res.status, 201, `Member ${i} check-in must succeed with HTTP 201`);
    }

    // Verify tv_ip counter in D1 has zero records for the shared Wi-Fi IP
    const ipLockoutRow = sqlite.prepare("SELECT * FROM tv_checkin_lockouts WHERE key = ?").get(`tv_ip:${SHARED_GYM_WIFI_IP}`);
    assert.equal(ipLockoutRow, undefined, "Successful check-ins must NEVER increment tv_ip counter; record must not exist");

    // Total check-ins recorded in attendance table must be exactly 100
    const attCount = sqlite.prepare("SELECT COUNT(*) as c FROM attendance WHERE gym_id = ?").get(GYM1_ID);
    assert.equal(attCount.c, 100, "All 100 member attendance records must be saved");
  });

  // -----------------------------------------------------------------
  // 26. Fail-Closed on D1 Database Error in Production
  // -----------------------------------------------------------------
  it("26. Security: In production, D1 errors during lockout check fail closed with 500 instead of falling back to in-memory counters", async () => {
    await _resetTvLockouts(env);
    sqlite.exec(`UPDATE gyms SET tv_self_checkin_enabled = 1, tv_once_per_day = 0 WHERE id = '${GYM1_ID}'`);
    const tokRes = await (await routeApi(new Request(`https://gymledger.online/api/tv/next-token?key=${TV_SECRET_1}`), env)).json();

    // Create a mock env where D1 throws on lockout queries
    const faultyEnv = {
      ...env,
      DB: {
        prepare(sql) {
          if (sql.includes("tv_checkin_lockouts")) {
            return {
              bind() { return this; },
              async first() { throw new Error("D1_DATABASE_OUTAGE: Connection reset by peer"); },
              async run() { throw new Error("D1_DATABASE_OUTAGE: Connection reset by peer"); }
            };
          }
          return env.DB.prepare(sql);
        }
      }
    };

    // 1. Production request (carries cf-ray so isLocalOrTest is false)
    const prodReq = new Request("https://gymledger.online/api/self-checkin", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "cf-ray": "8e3b1c2a3b4c5d6e-LHR",
        "CF-Connecting-IP": "198.51.100.22"
      },
      body: JSON.stringify({ token: tokRes.token, memberCode: "GYM-0001", phoneLast4: "3210" })
    });

    const prodRes = await routeApi(prodReq, faultyEnv);
    // Must fail closed with 500, NOT fall back to in-memory counters
    assert.equal(prodRes.status, 500, "In production, D1 outage must fail closed with 500");
    const prodData = await prodRes.json();
    assert.match(prodData.error, /temporarily unavailable/i);

    // 2. Local/Test request (without cf-ray)
    const localReq = new Request("https://gymledger.online/api/self-checkin", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-test-client-ip": "127.0.0.1"
      },
      body: JSON.stringify({ token: tokRes.token, memberCode: "GYM-0001", phoneLast4: "3210" })
    });

    // In local/test, in-memory fallback is permitted
    const localRes = await routeApi(localReq, faultyEnv);
    assert.equal(localRes.status, 201, "Local/test allows in-memory fallback so checkin succeeds");
  });
});
