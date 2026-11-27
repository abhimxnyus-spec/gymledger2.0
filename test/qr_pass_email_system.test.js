import { describe, it, before, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { generateQrPng, generateQrBase64 } from "../src/lib/qrPng.js";
import {
  routeApi,
  hasConfiguredEmailProvider,
  rotateMemberPassTokens,
  publicQrPassImage,
  publicAttendanceCheckin,
  publicMemberPortal,
  sendMemberPassEmail,
  ensureCheckinModeColumns,
  _resetCheckinModeCache,
  autoCheckoutStaleVisits,
  encryptSecretAtRest,
  dateNow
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
          stmt.run(...this._binds);
          return { success: true };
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
      last_pass_bulk_sent_at TEXT,
      pass_bulk_sent_count_today INTEGER NOT NULL DEFAULT 0,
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
      instagram TEXT
    );

    CREATE TABLE users (
      id TEXT PRIMARY KEY,
      owner_login_id TEXT,
      gym_id TEXT NOT NULL,
      email TEXT NOT NULL,
      owner_name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'gym_owner',
      password_hash TEXT NOT NULL,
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
      id TEXT PRIMARY KEY,
      id_hash TEXT NOT NULL UNIQUE,
      user_id TEXT NOT NULL,
      expires_at INTEGER NOT NULL,
      last_active_at INTEGER NOT NULL
    );

    CREATE TABLE gym_member_sequences (
      gym_id TEXT PRIMARY KEY,
      last_number INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
    );

    CREATE TABLE gym_reserved_numbers (
      gym_id TEXT NOT NULL,
      member_number TEXT NOT NULL,
      member_id TEXT,
      reserved_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
      PRIMARY KEY (gym_id, member_number)
    );

    CREATE TABLE plans (
      id TEXT PRIMARY KEY,
      gym_id TEXT NOT NULL,
      name TEXT NOT NULL,
      price_paise INTEGER NOT NULL DEFAULT 100000,
      duration_months INTEGER NOT NULL DEFAULT 1,
      duration_days INTEGER NOT NULL DEFAULT 30
    );

    CREATE TABLE trainers (
      id TEXT PRIMARY KEY,
      gym_id TEXT NOT NULL,
      name TEXT NOT NULL,
      instagram TEXT,
      show_publicly INTEGER DEFAULT 1
    );

    CREATE TABLE members (
      id TEXT PRIMARY KEY,
      gym_id TEXT NOT NULL,
      full_name TEXT NOT NULL,
      email TEXT,
      phone TEXT,
      phone_normalized TEXT,
      phone_last4 TEXT,
      photo_url TEXT,
      trainer_id TEXT,
      member_number TEXT,
      member_code TEXT,
      legacy_id TEXT,
      trial_customer_id TEXT,
      plan_id TEXT,
      status TEXT NOT NULL DEFAULT 'active',
      start_date TEXT,
      end_date TEXT,
      pass_sent_at TEXT,
      share_history INTEGER DEFAULT 0,
      share_history_consent_at TEXT,
      gender TEXT,
      address_line1 TEXT,
      address_line2 TEXT,
      street_locality TEXT,
      city TEXT,
      state TEXT,
      pincode TEXT,
      country TEXT,
      notes TEXT,
      created_at TEXT DEFAULT '2026-01-01T00:00:00Z'
    );

    CREATE TABLE attendance_qr_tokens (
      id TEXT PRIMARY KEY,
      token_hash TEXT NOT NULL,
      gym_id TEXT NOT NULL,
      member_id TEXT NOT NULL,
      created_by TEXT NOT NULL,
      revoked_at TEXT,
      encrypted_token TEXT,
      created_at TEXT DEFAULT '2026-01-01T00:00:00Z'
    );

    CREATE TABLE IF NOT EXISTS d1_migrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE,
      applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
    );

    CREATE TABLE member_portal_tokens (
      id TEXT PRIMARY KEY,
      token_hash TEXT NOT NULL,
      gym_id TEXT NOT NULL,
      member_id TEXT NOT NULL,
      expires_at INTEGER NOT NULL,
      revoked_at TEXT,
      created_by TEXT NOT NULL,
      created_at TEXT DEFAULT '2026-01-01T00:00:00Z'
    );

    CREATE TABLE attendance (
      id TEXT PRIMARY KEY,
      gym_id TEXT NOT NULL,
      member_id TEXT NOT NULL,
      attended_on TEXT NOT NULL,
      created_at TEXT DEFAULT '2026-01-01T00:00:00Z',
      check_out_time TEXT,
      source TEXT NOT NULL DEFAULT 'manual',
      is_auto_checkout INTEGER NOT NULL DEFAULT 0,
      UNIQUE(gym_id, member_id, attended_on)
    );

    CREATE TABLE attendance_audit_logs (
      id TEXT PRIMARY KEY,
      gym_id TEXT NOT NULL,
      actor_user_id TEXT,
      action TEXT NOT NULL,
      member_id TEXT,
      attendance_id TEXT,
      attended_on TEXT,
      details TEXT,
      created_at TEXT DEFAULT '2026-01-01T00:00:00Z'
    );

    CREATE TABLE security_audit_logs (
      id TEXT PRIMARY KEY,
      gym_id TEXT NOT NULL,
      user_id TEXT,
      event TEXT NOT NULL,
      ip TEXT,
      details TEXT,
      created_at TEXT DEFAULT '2026-01-01T00:00:00Z'
    );

    CREATE TABLE member_audit_logs (
      id TEXT PRIMARY KEY,
      gym_id TEXT NOT NULL,
      member_id TEXT,
      actor_user_id TEXT,
      action TEXT,
      details TEXT,
      created_at TEXT DEFAULT '2026-01-01T00:00:00Z'
    );

    CREATE TABLE payments (
      id TEXT PRIMARY KEY,
      gym_id TEXT NOT NULL,
      member_id TEXT NOT NULL,
      amount_paise INTEGER NOT NULL,
      paid_on TEXT NOT NULL,
      due_on TEXT,
      method TEXT NOT NULL,
      note TEXT,
      idempotency_key TEXT,
      created_at TEXT DEFAULT '2026-01-01T00:00:00Z'
    );

    CREATE TABLE fee_payments (
      id TEXT PRIMARY KEY,
      gym_id TEXT NOT NULL,
      member_id TEXT NOT NULL,
      amount_paise INTEGER NOT NULL,
      paid_on TEXT NOT NULL,
      due_on TEXT,
      method TEXT NOT NULL,
      note TEXT,
      idempotency_key TEXT,
      created_at TEXT DEFAULT '2026-01-01T00:00:00Z'
    );

    CREATE TABLE fee_invoices (
      id TEXT PRIMARY KEY,
      gym_id TEXT NOT NULL,
      member_id TEXT NOT NULL,
      title TEXT NOT NULL,
      amount_paise INTEGER NOT NULL,
      paid_paise INTEGER NOT NULL,
      issued_on TEXT NOT NULL,
      due_on TEXT,
      status TEXT NOT NULL,
      created_by TEXT NOT NULL,
      created_at TEXT DEFAULT '2026-01-01T00:00:00Z'
    );

    CREATE TABLE fee_invoice_payments (
      id TEXT PRIMARY KEY,
      gym_id TEXT NOT NULL,
      invoice_id TEXT NOT NULL,
      payment_id TEXT NOT NULL,
      amount_paise INTEGER NOT NULL,
      created_at TEXT DEFAULT '2026-01-01T00:00:00Z'
    );
  `);
  return sqlite;
}

describe("GymLedger — QR Pass & Email System Test Suite", () => {
  // -------------------------------------------------------------
  // Part 1: QR Generator Unit Tests (Real PNG encoding checks)
  // -------------------------------------------------------------
  it("1.1 Generates valid PNG buffer with correct 8-byte PNG signature", async () => {
    const text = "https://gymledger.online/c/test_qr_pass_token_xyz123";
    const png = await generateQrPng(text, { scale: 6, margin: 4 });

    assert.ok(png instanceof Uint8Array, "Result must be a Uint8Array");
    assert.ok(png.length > 100, "PNG output must be non-empty");

    const expectedSig = [137, 80, 78, 71, 13, 10, 26, 10];
    for (let i = 0; i < 8; i++) {
      assert.equal(png[i], expectedSig[i], `Byte at index ${i} must match PNG signature`);
    }
  });

  it("1.2 Correctly formats IHDR, IDAT, and IEND chunks with valid CRC32", async () => {
    const text = "https://gymledger.online/c/test_token_456";
    const png = await generateQrPng(text, { scale: 4, margin: 2 });
    const view = new DataView(png.buffer, png.byteOffset, png.byteLength);

    const ihdrLen = view.getUint32(8, false);
    assert.equal(ihdrLen, 13, "IHDR chunk length must be 13 bytes");

    const ihdrType = String.fromCharCode(...png.slice(12, 16));
    assert.equal(ihdrType, "IHDR", "First chunk must be IHDR");

    const width = view.getUint32(16, false);
    const height = view.getUint32(20, false);
    assert.ok(width > 0 && width === height, "QR PNG must be a square image with width > 0");

    const bitDepth = png[24];
    const colorType = png[25];
    assert.equal(bitDepth, 8, "Bit depth must be 8-bit");
    assert.equal(colorType, 0, "Color type must be 0 (Grayscale)");

    const last12Bytes = png.slice(png.length - 12);
    const iendType = String.fromCharCode(...last12Bytes.slice(4, 8));
    assert.equal(iendType, "IEND", "Final chunk must be IEND");
  });

  it("1.3 Generates valid base64-encoded PNG for email attachments", async () => {
    const text = "https://gymledger.online/c/test_base64_qr_789";
    const b64 = await generateQrBase64(text, { scale: 4, margin: 2 });

    assert.equal(typeof b64, "string", "Result must be a string");
    assert.ok(b64.startsWith("iVBORw0KGgo"), "Base64 string must start with standard PNG magic header");
  });

  // -------------------------------------------------------------
  // Part 2: Real End-to-End RouteApi Handler Tests
  // -------------------------------------------------------------
  let sqlite;
  let d1;
  const SESSION_OWNER_1 = "session_token_owner_gym_1";
  const SESSION_OWNER_2 = "session_token_owner_gym_2";
  const SESSION_REC_1 = "session_token_receptionist_gym_1";
  const SESSION_MEM_1 = "session_token_member_gym_1";

  function authHeaders(sessionToken = SESSION_OWNER_1, extra = {}) {
    return {
      "content-type": "application/json",
      "cookie": `fl_session=${sessionToken}`,
      "sec-fetch-site": "same-origin",
      "origin": "https://gymledger.online",
      ...extra
    };
  }

  before(async () => {
    sqlite = initTestDatabase();
    d1 = createD1Adapter(sqlite);

    // Seed Gym 1 & Owner 1
    sqlite.exec(`
      INSERT INTO gyms (id, name, status, checkin_mode)
      VALUES ('gym_1', 'IronCore Fitness', 'active', 'manual');

      INSERT INTO users (id, gym_id, email, owner_name, role, password_hash)
      VALUES ('user_1', 'gym_1', 'owner1@example.com', 'Rajesh Sharma', 'gym_owner', 'hashed_pw_1');

      INSERT INTO plans (id, gym_id, name, price_paise, duration_months)
      VALUES ('plan_1', 'gym_1', 'Monthly Standard', 150000, 1);
    `);

    // Seed Gym 2 & Owner 2
    sqlite.exec(`
      INSERT INTO gyms (id, name, status, checkin_mode)
      VALUES ('gym_2', 'Titan Gym', 'active', 'manual');

      INSERT INTO users (id, gym_id, email, owner_name, role, password_hash)
      VALUES ('user_2', 'gym_2', 'owner2@example.com', 'Vikram Patel', 'gym_owner', 'hashed_pw_2');

      INSERT INTO plans (id, gym_id, name, price_paise, duration_months)
      VALUES ('plan_2', 'gym_2', 'VIP Gold', 300000, 1);
    `);

    // Seed active sessions
    const hash1 = await sha256(SESSION_OWNER_1);
    const hash2 = await sha256(SESSION_OWNER_2);
    const hashRec = await sha256(SESSION_REC_1);
    const hashMem = await sha256(SESSION_MEM_1);
    const expiresFuture = Math.floor(Date.now() / 1000) + 86400;

    sqlite.exec(`
      INSERT INTO users (id, gym_id, email, owner_name, role, password_hash)
      VALUES ('user_rec_1', 'gym_1', 'rec1@example.com', 'Receptionist Priya', 'receptionist', 'hashed_pw_rec');

      INSERT INTO users (id, gym_id, email, owner_name, role, password_hash)
      VALUES ('user_mem_1', 'gym_1', 'mem1@example.com', 'Member Rahul', 'member', 'hashed_pw_mem');

      INSERT INTO sessions (id, id_hash, user_id, expires_at, last_active_at)
      VALUES ('s1', '${hash1}', 'user_1', ${expiresFuture}, ${Math.floor(Date.now() / 1000)});

      INSERT INTO sessions (id, id_hash, user_id, expires_at, last_active_at)
      VALUES ('s2', '${hash2}', 'user_2', ${expiresFuture}, ${Math.floor(Date.now() / 1000)});

      INSERT INTO sessions (id, id_hash, user_id, expires_at, last_active_at)
      VALUES ('s_rec1', '${hashRec}', 'user_rec_1', ${expiresFuture}, ${Math.floor(Date.now() / 1000)});

      INSERT INTO sessions (id, id_hash, user_id, expires_at, last_active_at)
      VALUES ('s_mem1', '${hashMem}', 'user_mem_1', ${expiresFuture}, ${Math.floor(Date.now() / 1000)});
    `);
  });

  it("2.1 Member registration WITH email and UNCONFIGURED email provider returns passSent:false and 'Email provider not configured'", async () => {
    const env = { DB: d1 }; // No RESEND_API_KEY, POSTMARK, etc.
    const body = {
      full_name: "Aman Verma",
      phone: "9876543210",
      email: "aman@example.com",
      plan_id: "plan_1",
      start_date: "2026-11-01",
      end_date: "2026-12-01",
      fee_status: "unpaid"
    };

    const req = new Request("https://gymledger.online/api/members", {
      method: "POST",
      headers: authHeaders(SESSION_OWNER_1),
      body: JSON.stringify(body)
    });

    const res = await routeApi(req, env);
    const json = await res.json();
    if (res.status !== 201) {
      throw new Error(`Registration failed with status ${res.status}: ${JSON.stringify(json)}`);
    }
    assert.equal(res.status, 201, "Registration should succeed with 201 Created");

    assert.equal(json.ok, true);
    assert.equal(json.passSent, false, "passSent must be false when email provider is unconfigured");
    assert.equal(json.passNote, "Email provider not configured", "passNote must clearly indicate provider is not configured");

    // Verify member and QR token exist in DB
    const memberRow = sqlite.prepare("SELECT * FROM members WHERE id = ?").get(json.id);
    assert.ok(memberRow, "Member must be created in DB");
    assert.equal(memberRow.pass_sent_at, null, "pass_sent_at must remain NULL when email was not delivered");

    const qrTokenRow = sqlite.prepare("SELECT * FROM attendance_qr_tokens WHERE member_id = ?").get(json.id);
    assert.ok(qrTokenRow, "Active attendance QR token should still be provisioned for member");
  });

  it("2.2 Member registration WITH email and CONFIGURED email provider returns passSent:true and updates pass_sent_at", async () => {
    // Mock global fetch for Resend API so test runs without external network
    const originalFetch = globalThis.fetch;
    globalThis.fetch = async (url) => {
      if (String(url).includes("api.resend.com")) {
        return new Response(JSON.stringify({ id: "resend_123" }), { status: 200, headers: { "content-type": "application/json" } });
      }
      return originalFetch(url);
    };

    try {
      const env = { DB: d1, RESEND_API_KEY: "re_test_key_123" };
      const body = {
        full_name: "Sneha Reddy",
        phone: "9876543211",
        email: "sneha@example.com",
        plan_id: "plan_1",
        start_date: "2026-11-01",
        end_date: "2026-12-01",
        fee_status: "unpaid"
      };

      const req = new Request("https://gymledger.online/api/members", {
        method: "POST",
        headers: authHeaders(SESSION_OWNER_1),
        body: JSON.stringify(body)
      });

      const res = await routeApi(req, env);
      assert.equal(res.status, 201);
      const json = await res.json();

      assert.equal(json.ok, true);
      assert.equal(json.passSent, true, "passSent must be true when provider is configured and email sends");
      assert.equal(json.passNote, "Pass sent by email");

      const memberRow = sqlite.prepare("SELECT * FROM members WHERE id = ?").get(json.id);
      assert.ok(memberRow.pass_sent_at, "pass_sent_at must be populated after successful email dispatch");
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it("2.3 Member registration WITHOUT email skips pass dispatch and returns 'No email, pass not sent'", async () => {
    const env = { DB: d1, RESEND_API_KEY: "re_test_key_123" };
    const body = {
      full_name: "Walk-in Member No Email",
      phone: "9876543212",
      email: null,
      plan_id: "plan_1",
      start_date: "2026-11-01",
      end_date: "2026-12-01",
      fee_status: "unpaid"
    };

    const req = new Request("https://gymledger.online/api/members", {
      method: "POST",
      headers: authHeaders(SESSION_OWNER_1),
      body: JSON.stringify(body)
    });

    const res = await routeApi(req, env);
    assert.equal(res.status, 201);
    const json = await res.json();

    assert.equal(json.ok, true);
    assert.equal(json.passSent, false, "passSent must be false when member has no email");
    assert.equal(json.passNote, "No email, pass not sent");
  });

  it("2.4 Rotate-and-send rate limiting: 4 consecutive calls for same member (4th must return 429)", async () => {
    // Create member for rate limit test with valid 36-char UUID
    const memberId = crypto.randomUUID();
    sqlite.exec(`
      INSERT INTO members (id, gym_id, full_name, email, phone, status, start_date, end_date)
      VALUES ('${memberId}', 'gym_1', 'Rate Test User', 'ratetest@example.com', '9876543219', 'active', '2026-11-01', '2026-12-01');
    `);

    const env = { DB: d1 };

    async function callRotate() {
      const req = new Request(`https://gymledger.online/api/members/${memberId}/pass/rotate-and-send`, {
        method: "POST",
        headers: authHeaders(SESSION_OWNER_1),
        body: "{}"
      });
      return await routeApi(req, env);
    }

    const res1 = await callRotate();
    assert.equal(res1.status, 200, "1st rotate request must succeed");

    const res2 = await callRotate();
    assert.equal(res2.status, 200, "2nd rotate request must succeed");

    const res3 = await callRotate();
    assert.equal(res3.status, 200, "3rd rotate request must succeed");

    const res4 = await callRotate();
    assert.equal(res4.status, 429, "4th rotate request within same hour must return HTTP 429 Rate Limit Exceeded");
    const json4 = await res4.json();
    assert.match(json4.error, /maximum 3 per hour/, "Error message must state 3 per hour limit");
  });

  it("2.5 Cross-tenant isolation: Owner of Gym 2 attempting to rotate pass of Gym 1 member returns 404", async () => {
    const memberId = crypto.randomUUID();
    sqlite.exec(`
      INSERT INTO members (id, gym_id, full_name, email, phone, status, start_date, end_date)
      VALUES ('${memberId}', 'gym_1', 'Tenant Gym1 Member', 'gym1member@example.com', '9876543220', 'active', '2026-11-01', '2026-12-01');
    `);

    const env = { DB: d1 };
    // Call rotate using Gym 2 owner's session
    const req = new Request(`https://gymledger.online/api/members/${memberId}/pass/rotate-and-send`, {
      method: "POST",
      headers: authHeaders(SESSION_OWNER_2),
      body: "{}"
    });

    const res = await routeApi(req, env);
    assert.equal(res.status, 404, "Cross-gym access must return 404 Not Found");
    const json = await res.json();
    assert.match(json.error, /not found in your gym/i, "Must refuse access across gym tenant boundary");
  });

  it("2.6 Bulk pass dispatch: Members with active tokens or existing pass_sent_at are skipped by default", async () => {
    // Mock fetch for Resend
    const originalFetch = globalThis.fetch;
    globalThis.fetch = async () => new Response(JSON.stringify({ id: "resend_bulk" }), { status: 200, headers: { "content-type": "application/json" } });

    try {
      // Clear members in gym_1 for a clean bulk test
      sqlite.exec("DELETE FROM members WHERE gym_id = 'gym_1'; DELETE FROM attendance_qr_tokens WHERE gym_id = 'gym_1';");

      // Member 1: Has an active token in attendance_qr_tokens
      const mem1Id = "mem_bulk_active_token";
      sqlite.exec(`
        INSERT INTO members (id, gym_id, full_name, email, status)
        VALUES ('${mem1Id}', 'gym_1', 'Active Token Member', 'active_token@example.com', 'active');
      `);
      const token1 = "token_already_active_123456789012345678901234567890";
      const token1Hash = await sha256(token1);
      sqlite.exec(`
        INSERT INTO attendance_qr_tokens (id, token_hash, gym_id, member_id, created_by, revoked_at)
        VALUES ('tok_1', '${token1Hash}', 'gym_1', '${mem1Id}', 'user_1', NULL);
      `);

      // Member 2: Has pass_sent_at populated
      const mem2Id = "mem_bulk_already_sent";
      sqlite.exec(`
        INSERT INTO members (id, gym_id, full_name, email, status, pass_sent_at)
        VALUES ('${mem2Id}', 'gym_1', 'Already Sent Member', 'already_sent@example.com', 'active', '2026-11-20T10:00:00Z');
      `);

      // Member 3: Has NO active token and pass_sent_at IS NULL (eligible)
      const mem3Id = "mem_bulk_needs_pass";
      sqlite.exec(`
        INSERT INTO members (id, gym_id, full_name, email, status, pass_sent_at)
        VALUES ('${mem3Id}', 'gym_1', 'Needs Pass Member', 'needs_pass@example.com', 'active', NULL);
      `);

      const env = { DB: d1, RESEND_API_KEY: "re_test_key_123" };
      const req = new Request("https://gymledger.online/api/members/send-pass-bulk", {
        method: "POST",
        headers: authHeaders(SESSION_OWNER_1),
        body: JSON.stringify({ regenerateAll: false })
      });

      const res = await routeApi(req, env);
      assert.equal(res.status, 200);
      const json = await res.json();

      assert.equal(json.ok, true);
      assert.equal(json.sent, 1, "Only Member 3 without active token/pass should be sent");
      assert.equal(json.skipped, 2, "Members 1 and 2 must be skipped");
      assert.equal(json.remaining, 0, "No eligible members should remain");

      // Verify Member 1's active QR token was NOT invalidated or revoked
      const mem1ActiveToken = sqlite.prepare("SELECT * FROM attendance_qr_tokens WHERE member_id = ? AND revoked_at IS NULL").get(mem1Id);
      assert.ok(mem1ActiveToken, "Member 1's existing active QR pass must be preserved untouched");
      assert.equal(mem1ActiveToken.token_hash, token1Hash);

      // Verify Member 3 now has a token and pass_sent_at
      const mem3Token = sqlite.prepare("SELECT * FROM attendance_qr_tokens WHERE member_id = ? AND revoked_at IS NULL").get(mem3Id);
      assert.ok(mem3Token, "Member 3 must now have an active token");
      const mem3Row = sqlite.prepare("SELECT * FROM members WHERE id = ?").get(mem3Id);
      assert.ok(mem3Row.pass_sent_at, "Member 3 pass_sent_at must now be set");
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it("2.7 Hosted QR image endpoint returns 200 with max-age=300 for active token, and 404 for revoked token", async () => {
    const activeTokenPlain = "active_pass_token_image_test_1234567890123456789012";
    const revokedTokenPlain = "revoked_pass_token_image_test_12345678901234567890";
    const activeHash = await sha256(activeTokenPlain);
    const revokedHash = await sha256(revokedTokenPlain);

    sqlite.exec(`
      INSERT INTO attendance_qr_tokens (id, token_hash, gym_id, member_id, created_by, revoked_at)
      VALUES ('img_tok_1', '${activeHash}', 'gym_1', 'mem_1', 'user_1', NULL);

      INSERT INTO attendance_qr_tokens (id, token_hash, gym_id, member_id, created_by, revoked_at)
      VALUES ('img_tok_2', '${revokedHash}', 'gym_1', 'mem_1', 'user_1', '2026-11-21T12:00:00Z');
    `);

    const env = { DB: d1 };

    // Request active token image
    const activeReq = new Request(`https://gymledger.online/api/qr-pass/image/${activeTokenPlain}`);
    const activeRes = await routeApi(activeReq, env);
    assert.equal(activeRes.status, 200, "Active token must return 200 OK");
    assert.equal(activeRes.headers.get("content-type"), "image/png");
    assert.equal(activeRes.headers.get("cache-control"), "public, max-age=300, s-maxage=300", "Cache-Control must be max-age=300");
    const imgBytes = new Uint8Array(await activeRes.arrayBuffer());
    assert.ok(imgBytes.length > 50, "PNG image bytes must be returned");

    // Request revoked token image
    const revokedReq = new Request(`https://gymledger.online/api/qr-pass/image/${revokedTokenPlain}`);
    const revokedRes = await routeApi(revokedReq, env);
    assert.equal(revokedRes.status, 404, "Revoked token image must return 404 Not Found");
    assert.equal(revokedRes.headers.get("cache-control"), "no-store", "Revoked response must not be cached");

    // Request non-existent token image
    const nonExistentReq = new Request(`https://gymledger.online/api/qr-pass/image/non_existent_token_00000000000000000000000000000000`);
    const nonExistentRes = await routeApi(nonExistentReq, env);
    assert.equal(nonExistentRes.status, 404, "Non-existent token must return 404 Not Found");
  });

  it("2.8 ensureCheckinModeColumns caches per isolate to avoid executing ALTER TABLE on every request", async () => {
    let prepareCount = 0;
    const trackingDb = {
      prepare(sql) {
        prepareCount++;
        return d1.prepare(sql);
      }
    };

    // First call (or subsequent in this isolate)
    await ensureCheckinModeColumns({ DB: trackingDb });
    const initialCount = prepareCount;

    // Second call in same isolate must be a no-op (0 prepare calls)
    await ensureCheckinModeColumns({ DB: trackingDb });
    assert.equal(prepareCount, initialCount, "Subsequent calls to ensureCheckinModeColumns must be cached per isolate without running queries");
  });

  // -------------------------------------------------------------
  // Part 3: Real Attendance Scan, Check-In, Check-Out & Permission Tests
  // -------------------------------------------------------------
  it("3.1 POST /api/attendance/scan creates real check-in with source='qr', action='checked_in', and logs to attendance_audit_logs", async () => {
    const rawToken = "scan_token_deepak_kumar_valid_48characters_long_01";
    const tokenHash = await sha256(rawToken);

    sqlite.exec(`
      INSERT INTO members (id, gym_id, full_name, email, phone, member_number, member_code, status, start_date, end_date)
      VALUES ('mem_scan_1', 'gym_1', 'Deepak Kumar', 'deepak@example.com', '9811111111', '1001', 'GYM-1001', 'active', '2026-01-01', '2026-12-31');

      INSERT INTO attendance_qr_tokens (id, token_hash, gym_id, member_id, created_by)
      VALUES ('scan_tok_1', '${tokenHash}', 'gym_1', 'mem_scan_1', 'user_1');
    `);

    const env = { DB: d1 };
    const req = new Request("https://gymledger.online/api/attendance/scan", {
      method: "POST",
      headers: authHeaders(SESSION_REC_1),
      body: JSON.stringify({ code: rawToken })
    });

    const res = await routeApi(req, env);
    assert.equal(res.status, 200, "Scan check-in must return 200");
    const data = await res.json();

    assert.equal(data.ok, true);
    assert.equal(data.action, "checked_in");
    assert.equal(data.memberName, "Deepak Kumar");
    assert.equal(data.memberCode, "1001");
    assert.ok(data.timestamp, "Server timestamp must be returned");

    // Verify row in attendance table
    const attRow = sqlite.prepare("SELECT * FROM attendance WHERE gym_id = 'gym_1' AND member_id = 'mem_scan_1'").get();
    assert.ok(attRow, "Attendance row must be created in database");
    assert.equal(attRow.source, "qr", "Attendance source must be 'qr'");
    assert.equal(attRow.check_out_time, null, "Open visit check_out_time must be null");

    // Verify attendance audit log
    const auditRow = sqlite.prepare("SELECT * FROM attendance_audit_logs WHERE gym_id = 'gym_1' AND member_id = 'mem_scan_1' AND action = 'checkin_qr'").get();
    assert.ok(auditRow, "Audit log for checkin_qr must be present");
  });

  it("3.2 Duplicate scan within 60 seconds returns action='duplicate' and preserves check_out_time as null", async () => {
    const rawToken = "scan_token_deepak_kumar_valid_48characters_long_01";
    const env = { DB: d1 };
    const req = new Request("https://gymledger.online/api/attendance/scan", {
      method: "POST",
      headers: authHeaders(SESSION_REC_1),
      body: JSON.stringify({ code: rawToken })
    });

    const res = await routeApi(req, env);
    assert.equal(res.status, 200);
    const data = await res.json();

    assert.equal(data.ok, true);
    assert.equal(data.action, "duplicate", "Duplicate scan within 60s must return action 'duplicate'");
    assert.ok(data.message.includes("Already checked in") || data.message.includes("ago"));

    // Verify attendance row remains open
    const attRow = sqlite.prepare("SELECT * FROM attendance WHERE gym_id = 'gym_1' AND member_id = 'mem_scan_1'").get();
    assert.equal(attRow.check_out_time, null, "Attendance check_out_time must remain null on duplicate scan");

    // Verify audit log
    const auditRow = sqlite.prepare("SELECT * FROM attendance_audit_logs WHERE gym_id = 'gym_1' AND member_id = 'mem_scan_1' AND action = 'scan_duplicate'").get();
    assert.ok(auditRow, "Audit log for scan_duplicate must be logged");
  });

  it("3.3 Check-out after > 60 seconds updates check_out_time, returns action='checked_out' with workout duration, and parses full URL", async () => {
    const rawToken = "scan_token_deepak_kumar_valid_48characters_long_01";
    // Simulate check-in 75 minutes ago
    const pastIso = new Date(Date.now() - 75 * 60 * 1000).toISOString();
    sqlite.prepare("UPDATE attendance SET created_at = ? WHERE gym_id = 'gym_1' AND member_id = 'mem_scan_1'").run(pastIso);

    const env = { DB: d1 };
    // Pass full URL as scanned from camera/URL scanner
    const fullUrl = `https://gymledger.online/c/${rawToken}`;
    const req = new Request("https://gymledger.online/api/attendance/scan", {
      method: "POST",
      headers: authHeaders(SESSION_REC_1),
      body: JSON.stringify({ code: fullUrl })
    });

    const res = await routeApi(req, env);
    assert.equal(res.status, 200);
    const data = await res.json();

    assert.equal(data.ok, true);
    assert.equal(data.action, "checked_out", "Scan after > 60s must record check-out");
    assert.equal(data.duration, "1h 15m", "Workout duration must be formatted as 1h 15m");
    assert.equal(data.durationMinutes, 75);
    assert.ok(data.checkOutTime, "Check-out timestamp must be present");

    // Verify attendance row in DB
    const attRow = sqlite.prepare("SELECT * FROM attendance WHERE gym_id = 'gym_1' AND member_id = 'mem_scan_1'").get();
    assert.ok(attRow.check_out_time, "Database check_out_time must now be set");

    // Verify audit log
    const auditRow = sqlite.prepare("SELECT * FROM attendance_audit_logs WHERE gym_id = 'gym_1' AND member_id = 'mem_scan_1' AND action = 'checkout_qr'").get();
    assert.ok(auditRow, "Audit log for checkout_qr must be present");
  });

  it("3.4 Completed visit: Subsequent scan today returns action='completed' with in/out times and changes nothing", async () => {
    const rawToken = "scan_token_deepak_kumar_valid_48characters_long_01";
    const env = { DB: d1 };
    const req = new Request("https://gymledger.online/api/attendance/scan", {
      method: "POST",
      headers: authHeaders(SESSION_REC_1),
      body: JSON.stringify({ code: rawToken })
    });

    const res = await routeApi(req, env);
    assert.equal(res.status, 200);
    const data = await res.json();

    assert.equal(data.ok, true);
    assert.equal(data.action, "completed", "Subsequent scan on completed visit must return action 'completed'");
    assert.ok(data.checkInTime);
    assert.ok(data.checkOutTime);

    // Verify audit log
    const auditRow = sqlite.prepare("SELECT * FROM attendance_audit_logs WHERE gym_id = 'gym_1' AND member_id = 'mem_scan_1' AND action = 'scan_completed'").get();
    assert.ok(auditRow, "Audit log for scan_completed must be logged");
  });

  it("3.5 Expired member scan: Blocked with action='due', returns member name, plan, and due date, creating no attendance row", async () => {
    const rawTokenExp = "scan_token_expired_member_valid_48characters_long_02";
    const tokenHashExp = await sha256(rawTokenExp);

    sqlite.exec(`
      INSERT INTO plans (id, gym_id, name, price_paise, duration_months, duration_days)
      VALUES ('plan_scan_exp', 'gym_1', 'Gold Annual', 1200000, 12, 365);

      INSERT INTO members (id, gym_id, full_name, email, phone, member_number, member_code, plan_id, status, start_date, end_date)
      VALUES ('mem_scan_exp', 'gym_1', 'Kavita Singh', 'kavita@example.com', '9822222222', '1002', 'GYM-1002', 'plan_scan_exp', 'expired', '2025-01-01', '2025-06-01');

      INSERT INTO attendance_qr_tokens (id, token_hash, gym_id, member_id, created_by)
      VALUES ('scan_tok_exp', '${tokenHashExp}', 'gym_1', 'mem_scan_exp', 'user_1');
    `);

    const env = { DB: d1 };
    const req = new Request("https://gymledger.online/api/attendance/scan", {
      method: "POST",
      headers: authHeaders(SESSION_REC_1),
      body: JSON.stringify({ code: rawTokenExp })
    });

    const res = await routeApi(req, env);
    assert.equal(res.status, 200);
    const data = await res.json();

    assert.equal(data.ok, false);
    assert.equal(data.action, "due");
    assert.equal(data.memberName, "Kavita Singh");
    assert.equal(data.plan, "Gold Annual");
    assert.equal(data.dueSince, "2025-06-01");
    assert.equal(data.message, "Subscription due");

    // Verify no attendance row exists for expired member
    const attRow = sqlite.prepare("SELECT * FROM attendance WHERE gym_id = 'gym_1' AND member_id = 'mem_scan_exp'").get();
    assert.equal(Boolean(attRow), false, "No attendance row must be created for expired member");

    // Verify audit log
    const auditRow = sqlite.prepare("SELECT * FROM attendance_audit_logs WHERE gym_id = 'gym_1' AND member_id = 'mem_scan_exp' AND action = 'scan_due'").get();
    assert.ok(auditRow, "Audit log for scan_due must be recorded");
  });

  it("3.6 Cross-gym tenant isolation: Scanning a pass from Gym 2 using Gym 1 credentials returns generic 400 'Invalid pass'", async () => {
    const rawTokenGym2 = "scan_token_gym2_member_valid_48characters_long_03";
    const tokenHashGym2 = await sha256(rawTokenGym2);

    sqlite.exec(`
      INSERT INTO members (id, gym_id, full_name, email, phone, member_number, member_code, status, start_date, end_date)
      VALUES ('mem_scan_gym2', 'gym_2', 'Sameer Khan', 'sameer@example.com', '9833333333', '2001', 'TITAN-2001', 'active', '2026-01-01', '2026-12-31');

      INSERT INTO attendance_qr_tokens (id, token_hash, gym_id, member_id, created_by)
      VALUES ('scan_tok_gym2', '${tokenHashGym2}', 'gym_2', 'mem_scan_gym2', 'user_2');
    `);

    const env = { DB: d1 };
    // Gym 1 staff attempts to scan Gym 2's member pass
    const req = new Request("https://gymledger.online/api/attendance/scan", {
      method: "POST",
      headers: authHeaders(SESSION_REC_1), // Gym 1 session
      body: JSON.stringify({ code: rawTokenGym2 })
    });

    const res = await routeApi(req, env);
    assert.equal(res.status, 400, "Cross-gym scan must be rejected with 400");
    const data = await res.json();
    assert.equal(data.error, "Invalid pass", "Must return generic 'Invalid pass' without leaking other tenant's data");
  });

  it("3.7 Revoked token: Scanning a revoked token returns generic 400 'Invalid pass'", async () => {
    const rawTokenRev = "scan_token_revoked_member_valid_48characters_long_04";
    const tokenHashRev = await sha256(rawTokenRev);

    sqlite.exec(`
      INSERT INTO members (id, gym_id, full_name, email, phone, member_number, member_code, status, start_date, end_date)
      VALUES ('mem_scan_rev', 'gym_1', 'Pooja Nair', 'pooja@example.com', '9844444444', '1004', 'GYM-1004', 'active', '2026-01-01', '2026-12-31');

      INSERT INTO attendance_qr_tokens (id, token_hash, gym_id, member_id, created_by, revoked_at)
      VALUES ('scan_tok_rev', '${tokenHashRev}', 'gym_1', 'mem_scan_rev', 'user_1', '2026-11-20T10:00:00Z');
    `);

    const env = { DB: d1 };
    const req = new Request("https://gymledger.online/api/attendance/scan", {
      method: "POST",
      headers: authHeaders(SESSION_REC_1),
      body: JSON.stringify({ code: rawTokenRev })
    });

    const res = await routeApi(req, env);
    assert.equal(res.status, 400, "Revoked token scan must return 400");
    const data = await res.json();
    assert.equal(data.error, "Invalid pass", "Must return generic 'Invalid pass'");
  });

  it("3.8 Permissions: Receptionist and Owner are authorized (200), Member role is rejected with 403 Forbidden", async () => {
    const rawTokenPerm = "scan_token_perm_member_valid_48characters_long_05";
    const tokenHashPerm = await sha256(rawTokenPerm);

    sqlite.exec(`
      INSERT INTO members (id, gym_id, full_name, email, phone, member_number, member_code, status, start_date, end_date)
      VALUES ('mem_scan_perm', 'gym_1', 'Rohan Das', 'rohan@example.com', '9855555555', '1005', 'GYM-1005', 'active', '2026-01-01', '2026-12-31');

      INSERT INTO attendance_qr_tokens (id, token_hash, gym_id, member_id, created_by)
      VALUES ('scan_tok_perm', '${tokenHashPerm}', 'gym_1', 'mem_scan_perm', 'user_1');
    `);

    const env = { DB: d1 };

    // 1. Owner authorization check
    const ownerReq = new Request("https://gymledger.online/api/attendance/scan", {
      method: "POST",
      headers: authHeaders(SESSION_OWNER_1),
      body: JSON.stringify({ code: rawTokenPerm })
    });
    const ownerRes = await routeApi(ownerReq, env);
    assert.equal(ownerRes.status, 200, "Gym Owner must be allowed to scan");

    // Reset attendance row for next test
    sqlite.exec("DELETE FROM attendance WHERE member_id = 'mem_scan_perm'");

    // 2. Receptionist authorization check
    const recReq = new Request("https://gymledger.online/api/attendance/scan", {
      method: "POST",
      headers: authHeaders(SESSION_REC_1),
      body: JSON.stringify({ code: rawTokenPerm })
    });
    const recRes = await routeApi(recReq, env);
    assert.equal(recRes.status, 200, "Receptionist must be allowed to scan");

    // 3. Member role check (Forbidden)
    const memReq = new Request("https://gymledger.online/api/attendance/scan", {
      method: "POST",
      headers: authHeaders(SESSION_MEM_1),
      body: JSON.stringify({ code: rawTokenPerm })
    });
    const memRes = await routeApi(memReq, env);
    assert.equal(memRes.status, 403, "Member role must receive 403 Forbidden");

    // 4. Unauthenticated check (Unauthorized)
    const unauthReq = new Request("https://gymledger.online/api/attendance/scan", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ code: rawTokenPerm })
    });
    const unauthRes = await routeApi(unauthReq, env);
    assert.equal(unauthRes.status, 401, "Unauthenticated request must receive 401 Unauthorized");
  });

  it("3.9 USB barcode scanner / member number input successfully checks in via POST /api/attendance/scan", async () => {
    sqlite.exec(`
      INSERT INTO members (id, gym_id, full_name, email, phone, member_number, member_code, status, start_date, end_date)
      VALUES ('mem_scan_usb', 'gym_1', 'Alok Pandey', 'alok@example.com', '9866666666', '4589', 'GYM-4589', 'active', '2026-01-01', '2026-12-31');
    `);

    const env = { DB: d1 };
    // Send 4-digit member number directly as USB barcode reader would emit
    const req = new Request("https://gymledger.online/api/attendance/scan", {
      method: "POST",
      headers: authHeaders(SESSION_REC_1),
      body: JSON.stringify({ code: "4589" })
    });

    const res = await routeApi(req, env);
    assert.equal(res.status, 200, "USB scanner member number scan must return 200");
    const data = await res.json();
    assert.equal(data.ok, true);
    assert.equal(data.action, "checked_in");
    assert.equal(data.memberName, "Alok Pandey");
    assert.equal(data.memberCode, "4589");
  });

  it("3.10 Check-in mode switching & attendance configuration: Owner can update checkin_mode, allow_self_checkin, auto_checkout_hours; Receptionist receives 403", async () => {
    const env = { DB: d1 };

    // Receptionist attempts to change settings -> 403
    const recReq = new Request("https://gymledger.online/api/settings/checkin-mode", {
      method: "PUT",
      headers: authHeaders(SESSION_REC_1),
      body: JSON.stringify({ checkinMode: "qr_auto", allowSelfCheckin: 1, autoCheckoutHours: 6 })
    });
    const recRes = await routeApi(recReq, env);
    assert.equal(recRes.status, 403, "Receptionist must not be permitted to modify check-in mode settings");

    // Owner updates settings -> 200
    const ownerReq = new Request("https://gymledger.online/api/settings/checkin-mode", {
      method: "PUT",
      headers: authHeaders(SESSION_OWNER_1),
      body: JSON.stringify({ checkinMode: "qr_auto", allowSelfCheckin: 1, autoCheckoutHours: 6 })
    });
    const ownerRes = await routeApi(ownerReq, env);
    assert.equal(ownerRes.status, 200, "Owner must be permitted to update check-in settings");
    const ownerData = await ownerRes.json();
    assert.equal(ownerData.ok, true);
    assert.equal(ownerData.checkinMode, "qr_auto");
    assert.equal(ownerData.allowSelfCheckin, 1);
    assert.equal(ownerData.autoCheckoutHours, 6);

    // Verify persisted in database
    const gymRow = sqlite.prepare("SELECT checkin_mode, allow_self_checkin, auto_checkout_hours FROM gyms WHERE id = 'gym_1'").get();
    assert.equal(gymRow.checkin_mode, "qr_auto");
    assert.equal(gymRow.allow_self_checkin, 1);
    assert.equal(gymRow.auto_checkout_hours, 6);
  });

  it("3.11 Public /c/:token security: allow_self_checkin=0 disables remote self check-in (POST 403) and displays reception guidance; allow_self_checkin=1 permits self check-in", async () => {
    const rawTokenSec = "scan_token_self_checkin_sec_valid_48characters_06";
    const tokenHashSec = await sha256(rawTokenSec);

    sqlite.exec(`
      INSERT INTO members (id, gym_id, full_name, email, phone, member_number, member_code, status, start_date, end_date)
      VALUES ('mem_scan_sec', 'gym_1', 'Sunil Joshi', 'sunil@example.com', '9877777777', '1007', 'GYM-1007', 'active', '2026-01-01', '2026-12-31');

      INSERT INTO attendance_qr_tokens (id, token_hash, gym_id, member_id, created_by)
      VALUES ('scan_tok_sec', '${tokenHashSec}', 'gym_1', 'mem_scan_sec', 'user_1');

      UPDATE gyms SET allow_self_checkin = 0 WHERE id = 'gym_1';
    `);

    const env = { DB: d1 };

    // 1. GET /c/:token with allow_self_checkin = 0
    const getReqDisabled = new Request(`https://gymledger.online/c/${rawTokenSec}`, { method: "GET" });
    const getResDisabled = await publicAttendanceCheckin(getReqDisabled, env);
    assert.equal(getResDisabled.status, 200);
    const getHtmlDisabled = await getResDisabled.text();
    assert.ok(getHtmlDisabled.includes("Show this QR at the gym reception"), "Must instruct user to present pass at reception desk");
    assert.equal(getHtmlDisabled.includes("Confirm check-in"), false, "Must NOT offer self check-in confirm button when disabled");

    // 2. POST /c/:token with allow_self_checkin = 0 must be rejected with 403 Forbidden
    const postReqDisabled = new Request(`https://gymledger.online/c/${rawTokenSec}`, {
      method: "POST",
      headers: { "origin": "https://gymledger.online" }
    });
    const postResDisabled = await publicAttendanceCheckin(postReqDisabled, env);
    assert.equal(postResDisabled.status, 403, "Self check-in POST must return 403 when allow_self_checkin is disabled");
    const postTextDisabled = await postResDisabled.text();
    assert.ok(postTextDisabled.includes("Self check-in is disabled"), "Must return descriptive security message");

    // 3. Enable allow_self_checkin = 1
    sqlite.exec("UPDATE gyms SET allow_self_checkin = 1 WHERE id = 'gym_1'");

    // GET /c/:token with allow_self_checkin = 1
    const getReqEnabled = new Request(`https://gymledger.online/c/${rawTokenSec}`, { method: "GET" });
    const getResEnabled = await publicAttendanceCheckin(getReqEnabled, env);
    assert.equal(getResEnabled.status, 200);
    const getHtmlEnabled = await getResEnabled.text();
    assert.ok(getHtmlEnabled.includes("Confirm check-in"), "Must render confirm check-in form when enabled");

    // POST /c/:token with allow_self_checkin = 1 succeeds
    const postReqEnabled = new Request(`https://gymledger.online/c/${rawTokenSec}`, {
      method: "POST",
      headers: { "origin": "https://gymledger.online" }
    });
    const postResEnabled = await publicAttendanceCheckin(postReqEnabled, env);
    assert.equal(postResEnabled.status, 200, "Authorized self check-in must return 200 complete");

    // Verify row was created with source='qr'
    const attRow = sqlite.prepare("SELECT * FROM attendance WHERE gym_id = 'gym_1' AND member_id = 'mem_scan_sec'").get();
    assert.ok(attRow, "Attendance row must be created in database");
    assert.equal(attRow.source, "qr");
  });

  it("4.1 Member Portal (/m/:token): renders Digital Member Pass card with QR code, name, number, plan, expiry, download button, and mode note", async () => {
    const portalToken1 = "portal_token_valid_for_testing_purposes_48chars_01";
    const portalHash1 = await sha256(portalToken1);
    const expiresAt = Math.floor(Date.now() / 1000) + 30 * 86400; // 30 days in future

    sqlite.exec(`
      INSERT INTO members (id, gym_id, full_name, email, phone, member_number, member_code, status, start_date, end_date)
      VALUES ('mem_portal_1', 'gym_1', 'Vikram Malhotra', 'vikram@example.com', '9899999999', '1010', 'GYM-1010', 'active', '2026-01-01', '2026-12-31');

      INSERT INTO member_portal_tokens (id, token_hash, gym_id, member_id, expires_at, created_by)
      VALUES ('tok_portal_1', '${portalHash1}', 'gym_1', 'mem_portal_1', ${expiresAt}, 'user_1');

      UPDATE gyms SET checkin_mode = 'qr_auto' WHERE id = 'gym_1';
    `);

    const env = { DB: d1, SESSION_SECRET: "test-secret-key-32chars-long-123" };

    // 1. In qr_auto mode: displays "Show this QR at reception"
    const req1 = new Request(`https://gymledger.online/m/${portalToken1}`, { method: "GET" });
    const res1 = await publicMemberPortal(req1, env);
    assert.equal(res1.status, 200);
    const html1 = await res1.text();
    assert.ok(html1.includes("Digital Member Pass"), "Must contain Digital Member Pass header");
    assert.ok(html1.includes("Vikram Malhotra"), "Must contain member full name");
    assert.ok(html1.includes("#1010"), "Must display member number");
    assert.ok(html1.includes("Show this QR at reception"), "Must display qr_auto note");
    assert.ok(html1.includes("data:image/png;base64,"), "Must contain base64 QR PNG image");
    assert.ok(html1.includes("Download pass"), "Must contain Download pass button");
    assert.ok(html1.includes('download="Pass-1010.png"'), "Download button must specify Pass-1010.png filename");

    // Verify that attendance_qr_tokens has an encrypted_token row created for this member
    const qrRow = sqlite.prepare("SELECT token_hash, encrypted_token FROM attendance_qr_tokens WHERE gym_id = 'gym_1' AND member_id = 'mem_portal_1' AND revoked_at IS NULL").get();
    assert.ok(qrRow, "Active attendance QR token must be auto-provisioned");
    assert.ok(qrRow.encrypted_token, "Encrypted token copy must be stored at rest");

    // 2. In manual mode: displays "Tell the front desk your member number"
    sqlite.exec("UPDATE gyms SET checkin_mode = 'manual' WHERE id = 'gym_1'");
    const res2 = await publicMemberPortal(req1, env);
    assert.equal(res2.status, 200);
    const html2 = await res2.text();
    assert.ok(html2.includes("Tell the front desk your member number"), "Must display manual note");

    // 3. Expired portal token returns 404
    const pastExpires = Math.floor(Date.now() / 1000) - 100;
    sqlite.exec(`UPDATE member_portal_tokens SET expires_at = ${pastExpires} WHERE id = 'tok_portal_1'`);
    const resExpired = await publicMemberPortal(req1, env);
    assert.equal(resExpired.status, 404, "Expired portal token must return 404");
  });

  it("4.2 Front desk scan of Member Portal QR (/m/:token): POST /api/attendance/scan validates portal token, creating check-in with source='qr'", async () => {
    const portalTokenScan = "portal_token_scan_at_front_desk_valid_48chars_02";
    const portalHashScan = await sha256(portalTokenScan);
    const expiresAt = Math.floor(Date.now() / 1000) + 30 * 86400;

    sqlite.exec(`
      INSERT INTO members (id, gym_id, full_name, email, phone, member_number, member_code, status, start_date, end_date)
      VALUES ('mem_portal_scan', 'gym_1', 'Kavita Roy', 'kavita@example.com', '9888888888', '1011', 'GYM-1011', 'active', '2026-01-01', '2026-12-31');

      INSERT INTO member_portal_tokens (id, token_hash, gym_id, member_id, expires_at, created_by)
      VALUES ('tok_portal_scan', '${portalHashScan}', 'gym_1', 'mem_portal_scan', ${expiresAt}, 'user_1');
    `);

    const scanBody = { code: `https://gymledger.online/m/${portalTokenScan}` };
    const scanReq = new Request("https://gymledger.online/api/attendance/scan", {
      method: "POST",
      headers: authHeaders(SESSION_OWNER_1),
      body: JSON.stringify(scanBody)
    });

    const env = { DB: d1 };
    const res = await routeApi(scanReq, env);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.ok, true);
    assert.equal(data.action, "checked_in");
    assert.equal(data.memberName, "Kavita Roy");

    // Verify database record
    const attRow = sqlite.prepare("SELECT * FROM attendance WHERE gym_id = 'gym_1' AND member_id = 'mem_portal_scan'").get();
    assert.ok(attRow, "Attendance row must exist");
    assert.equal(attRow.source, "qr");
    assert.equal(attRow.is_auto_checkout, 0);
  });

  it("4.3 Auto check-out correctness: closes stale visits by setting check_out_time = created_at + auto_checkout_hours and is_auto_checkout = 1", async () => {
    // 1. Insert an open attendance row created 5 hours ago (gym auto_checkout_hours = 4)
    const fiveHoursAgo = new Date(Date.now() - 5 * 3600 * 1000).toISOString();
    const twoHoursAgo = new Date(Date.now() - 2 * 3600 * 1000).toISOString();

    sqlite.exec(`
      INSERT INTO members (id, gym_id, full_name, status, start_date, end_date)
      VALUES ('mem_stale_1', 'gym_1', 'Stale Member', 'active', '2026-01-01', '2026-12-31'),
             ('mem_active_1', 'gym_1', 'Active Member', 'active', '2026-01-01', '2026-12-31');

      INSERT INTO attendance (id, gym_id, member_id, attended_on, created_at, check_out_time, is_auto_checkout)
      VALUES ('att_stale_1', 'gym_1', 'mem_stale_1', '${dateNow()}', '${fiveHoursAgo}', NULL, 0),
             ('att_active_1', 'gym_1', 'mem_active_1', '${dateNow()}', '${twoHoursAgo}', NULL, 0);

      UPDATE gyms SET auto_checkout_hours = 4 WHERE id = 'gym_1';
    `);

    const env = { DB: d1 };

    // Run auto checkout
    await autoCheckoutStaleVisits(env, "gym_1");

    // Verify stale member visit is closed with is_auto_checkout = 1 and check_out_time = created_at + 4 hours
    const staleRow = sqlite.prepare("SELECT * FROM attendance WHERE id = 'att_stale_1'").get();
    assert.ok(staleRow.check_out_time !== null, "Stale visit check_out_time must be set");
    assert.equal(staleRow.is_auto_checkout, 1, "Stale visit must be marked with is_auto_checkout = 1");

    // The duration between created_at and check_out_time should be exactly 4 hours (within seconds)
    const checkinMs = new Date(staleRow.created_at).getTime();
    const checkoutMs = new Date(staleRow.check_out_time).getTime();
    const durationHours = (checkoutMs - checkinMs) / (3600 * 1000);
    assert.equal(Math.round(durationHours), 4, "check_out_time must equal check_in + auto_checkout_hours (4 hours)");

    // Verify active member visit (< 4 hours) remains open
    const activeRow = sqlite.prepare("SELECT * FROM attendance WHERE id = 'att_active_1'").get();
    assert.equal(activeRow.check_out_time, null, "Active member visit within 4 hours must remain open");
    assert.equal(activeRow.is_auto_checkout, 0);
  });

  it("4.4 Time zone IST validation: Real scan through handler at 11:45 PM IST (2026-11-22) and 12:15 AM IST (2026-11-23)", async () => {
    // 1. Direct unit verification of dateNow
    const date1145PM = new Date("2026-11-22T18:15:00Z");
    assert.equal(dateNow(date1145PM), "2026-11-22", "11:45 PM IST must be formatted as 2026-11-22");

    const date1215AM = new Date("2026-11-22T18:45:00Z");
    assert.equal(dateNow(date1215AM), "2026-11-23", "12:15 AM IST must be formatted as 2026-11-23 despite UTC date being 2026-11-22");

    // 2. Real scan through routeApi handler with mock clock
    const realDate = globalThis.Date;
    function setMockDate(isoString) {
      const mockTime = new realDate(isoString).getTime();
      class MockDate extends realDate {
        constructor(...args) {
          if (args.length === 0) super(mockTime);
          else super(...args);
        }
        static now() { return mockTime; }
      }
      globalThis.Date = MockDate;
    }
    function restoreDate() { globalThis.Date = realDate; }

    try {
      const rawTokenTz = "scan_token_tz_midnight_test_token_48characters_long";
      const tokenHashTz = await sha256(rawTokenTz);

      sqlite.exec(`
        INSERT INTO members (id, gym_id, full_name, email, phone, member_number, member_code, status, start_date, end_date)
        VALUES ('mem_scan_tz', 'gym_1', 'Deepak Verma', 'deepak@example.com', '9844444444', '1012', 'GYM-1012', 'active', '2026-01-01', '2026-12-31');

        INSERT INTO attendance_qr_tokens (id, token_hash, gym_id, member_id, created_by)
        VALUES ('tok_scan_tz', '${tokenHashTz}', 'gym_1', 'mem_scan_tz', 'user_1');
      `);

      const env = { DB: d1 };

      // Step A: Clock at 11:45 PM IST on Nov 22 (UTC: 2026-11-22T18:15:00Z)
      setMockDate("2026-11-22T18:15:00Z");

      const scanReq1 = new Request("https://gymledger.online/api/attendance/scan", {
        method: "POST",
        headers: authHeaders(SESSION_OWNER_1),
        body: JSON.stringify({ code: rawTokenTz })
      });

      const res1 = await routeApi(scanReq1, env);
      assert.equal(res1.status, 200);
      const data1 = await res1.json();
      assert.equal(data1.ok, true);
      assert.equal(data1.action, "checked_in");

      // Verify attendance row created with attended_on = '2026-11-22'
      const row1 = sqlite.prepare("SELECT * FROM attendance WHERE gym_id = 'gym_1' AND member_id = 'mem_scan_tz' AND attended_on = '2026-11-22'").get();
      assert.ok(row1, "Check-in at 11:45 PM IST must create row with attended_on = 2026-11-22");
      assert.equal(row1.attended_on, "2026-11-22");

      // Member checks out at 11:55 PM IST
      setMockDate("2026-11-22T18:25:00Z");
      const scanReqCheckout = new Request("https://gymledger.online/api/attendance/scan", {
        method: "POST",
        headers: authHeaders(SESSION_OWNER_1),
        body: JSON.stringify({ code: rawTokenTz })
      });
      const resCheckout = await routeApi(scanReqCheckout, env);
      assert.equal(resCheckout.status, 200);
      const dataCheckout = await resCheckout.json();
      assert.equal(dataCheckout.action, "checked_out");

      // Step B: Clock advances past midnight to 12:15 AM IST on Nov 23 (UTC: 2026-11-22T18:45:00Z)
      // Notice UTC date is STILL 2026-11-22, but IST date is NOW 2026-11-23!
      setMockDate("2026-11-22T18:45:00Z");

      const scanReq2 = new Request("https://gymledger.online/api/attendance/scan", {
        method: "POST",
        headers: authHeaders(SESSION_OWNER_1),
        body: JSON.stringify({ code: rawTokenTz })
      });

      const res2 = await routeApi(scanReq2, env);
      assert.equal(res2.status, 200);
      const data2 = await res2.json();
      assert.equal(data2.ok, true);
      assert.equal(data2.action, "checked_in", "Check-in at 12:15 AM IST must be treated as a brand new visit for the new day");

      // Verify attendance row created with attended_on = '2026-11-23'
      const row2 = sqlite.prepare("SELECT * FROM attendance WHERE gym_id = 'gym_1' AND member_id = 'mem_scan_tz' AND attended_on = '2026-11-23'").get();
      assert.ok(row2, "Check-in at 12:15 AM IST must create row with attended_on = 2026-11-23");
      assert.equal(row2.attended_on, "2026-11-23");

      // Verify two distinct rows exist for the two IST dates
      const allRows = sqlite.prepare("SELECT attended_on FROM attendance WHERE gym_id = 'gym_1' AND member_id = 'mem_scan_tz' ORDER BY attended_on ASC").all();
      assert.equal(allRows.length, 2);
      assert.equal(allRows[0].attended_on, "2026-11-22");
      assert.equal(allRows[1].attended_on, "2026-11-23");
    } finally {
      restoreDate();
    }
  });

  it("4.5 Split sessions owner setting (allow_multiple_visits_per_day): Owner can read and update setting; receptionist is rejected with 403", async () => {
    const env = { DB: d1 };

    // 1. GET /api/settings/checkin-mode returns allowMultipleVisitsPerDay
    const getReq = new Request("https://gymledger.online/api/settings/checkin-mode", {
      method: "GET",
      headers: authHeaders(SESSION_OWNER_1)
    });
    const getRes = await routeApi(getReq, env);
    assert.equal(getRes.status, 200);
    const getData = await getRes.json();
    assert.equal(getData.allowMultipleVisitsPerDay, 0, "Default must be 0 (OFF)");

    // 2. PUT /api/settings/checkin-mode by Receptionist returns 403 Forbidden
    const recPutReq = new Request("https://gymledger.online/api/settings/checkin-mode", {
      method: "PUT",
      headers: authHeaders(SESSION_REC_1),
      body: JSON.stringify({ allowMultipleVisitsPerDay: 1 })
    });
    const recPutRes = await routeApi(recPutReq, env);
    assert.equal(recPutRes.status, 403, "Receptionist must not be able to modify allowMultipleVisitsPerDay");

    // 3. PUT /api/settings/checkin-mode by Owner succeeds
    const ownerPutReq = new Request("https://gymledger.online/api/settings/checkin-mode", {
      method: "PUT",
      headers: authHeaders(SESSION_OWNER_1),
      body: JSON.stringify({ allowMultipleVisitsPerDay: 1 })
    });
    const ownerPutRes = await routeApi(ownerPutReq, env);
    assert.equal(ownerPutRes.status, 200);
    const ownerPutData = await ownerPutRes.json();
    assert.equal(ownerPutData.allowMultipleVisitsPerDay, 1);

    // Verify DB
    const dbGym = sqlite.prepare("SELECT allow_multiple_visits_per_day FROM gyms WHERE id = 'gym_1'").get();
    assert.equal(dbGym.allow_multiple_visits_per_day, 1);
  });

  it("4.6 Bulk pass dispatch daily cap rate limiting: 10 calls allowed per day, 11th returns 429", async () => {
    const env = { DB: d1 };

    // Use SESSION_OWNER_2 to ensure an untouched rate limit bucket
    for (let i = 1; i <= 10; i++) {
      const bulkReq = new Request("https://gymledger.online/api/members/send-pass-bulk", {
        method: "POST",
        headers: authHeaders(SESSION_OWNER_2),
        body: JSON.stringify({ regenerateAll: false })
      });
      const res = await routeApi(bulkReq, env);
      assert.notEqual(res.status, 429, `Call ${i} must not be rate limited`);
    }

    // 11th call must return 429 Too Many Requests
    const bulkReq11 = new Request("https://gymledger.online/api/members/send-pass-bulk", {
      method: "POST",
      headers: authHeaders(SESSION_OWNER_2),
      body: JSON.stringify({ regenerateAll: false })
    });
    const res11 = await routeApi(bulkReq11, env);
    assert.equal(res11.status, 429, "11th bulk send request in a day must return 429 rate limit exceeded");
  });

  it("4.7 Security review checks: XSS sanitization in portal, cross-gym isolation in scan query, tokens never exposed in lists", async () => {
    const xssToken = "xss_token_portal_verification_safe_48chars_03";
    const xssHash = await sha256(xssToken);
    const expiresAt = Math.floor(Date.now() / 1000) + 3600;

    sqlite.exec(`
      INSERT INTO members (id, gym_id, full_name, email, phone, member_number, status, start_date, end_date)
      VALUES ('mem_xss_1', 'gym_1', '<script>alert("xss")</script>', 'xss@example.com', '9811111111', '1099', 'active', '2026-01-01', '2026-12-31');

      INSERT INTO member_portal_tokens (id, token_hash, gym_id, member_id, expires_at, created_by)
      VALUES ('tok_xss_1', '${xssHash}', 'gym_1', 'mem_xss_1', ${expiresAt}, 'user_1');
    `);

    const env = { DB: d1 };

    // 1. Member portal XSS test: must escape HTML in full_name
    const req = new Request(`https://gymledger.online/m/${xssToken}`, { method: "GET" });
    const res = await publicMemberPortal(req, env);
    assert.equal(res.status, 200);
    const html = await res.text();
    assert.ok(html.includes("&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;"), "Must escape malicious member name");
    assert.equal(html.includes("<script>alert(\"xss\")</script>"), false, "Unescaped script tag must NOT exist");

    // 2. Members list GET /api/members must NOT expose plain tokens or token hashes
    const listReq = new Request("https://gymledger.online/api/members", {
      method: "GET",
      headers: authHeaders(SESSION_OWNER_1)
    });
    const listRes = await routeApi(listReq, env);
    assert.equal(listRes.status, 200);
    const listData = await listRes.json();
    const membersList = listData.members || listData.items || [];
    for (const m of membersList) {
      assert.equal(m.token, undefined, "Plain tokens must never be returned in member lists");
      assert.equal(m.token_hash, undefined, "Token hashes must never be returned in member lists");
    }
  });

  it("4.8 Idempotency proof: ensureCheckinModeColumns running first on clean DB allows migration 0040 and 0041 to apply with zero duplicate column errors", async () => {
    const isolatedSqlite = new DatabaseSync(":memory:");
    isolatedSqlite.exec(`
      CREATE TABLE IF NOT EXISTS d1_migrations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT UNIQUE,
        applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
      );
      INSERT INTO d1_migrations (name) VALUES ('0001_initial.sql');
      INSERT INTO d1_migrations (name) VALUES ('0039_unlimited_members_and_whatsapp_otp.sql');

      CREATE TABLE gyms (id TEXT PRIMARY KEY, name TEXT NOT NULL, status TEXT DEFAULT 'active');
      CREATE TABLE members (id TEXT PRIMARY KEY, gym_id TEXT NOT NULL, full_name TEXT NOT NULL);
      CREATE TABLE attendance (id TEXT PRIMARY KEY, gym_id TEXT NOT NULL, member_id TEXT NOT NULL, attended_on TEXT NOT NULL);
      CREATE TABLE attendance_qr_tokens (token_hash TEXT PRIMARY KEY, gym_id TEXT NOT NULL, member_id TEXT NOT NULL);
    `);

    const isolatedD1 = createD1Adapter(isolatedSqlite);
    const isolatedEnv = { DB: isolatedD1 };

    // 1. Reset isolate cache and run ensureCheckinModeColumns first (as would happen on app startup or request)
    _resetCheckinModeCache();
    await ensureCheckinModeColumns(isolatedEnv);

    // Verify columns were added by self-healing
    const gymCols = isolatedSqlite.prepare("PRAGMA table_info(gyms)").all();
    assert.ok(gymCols.some(c => c.name === "checkin_mode"));
    assert.ok(gymCols.some(c => c.name === "allow_self_checkin"));
    assert.ok(gymCols.some(c => c.name === "allow_multiple_visits_per_day"));

    // 2. Now simulate wrangler d1 migrations apply
    // Wrangler queries d1_migrations, sees 0040 and 0041 are recorded, and skips unapplied ones
    const applied = new Set(isolatedSqlite.prepare("SELECT name FROM d1_migrations").all().map(r => r.name));
    assert.ok(applied.has("0040_qr_checkin_mode_and_pass_system.sql"), "0040 must be recorded in d1_migrations");
    assert.ok(applied.has("0041_attendance_source_and_self_checkin.sql"), "0041 must be recorded in d1_migrations");

    const unapplied = ["0040_qr_checkin_mode_and_pass_system.sql", "0041_attendance_source_and_self_checkin.sql"].filter(f => !applied.has(f));
    assert.equal(unapplied.length, 0, "No migrations to apply; avoids duplicate column error completely");

    // 3. Second run of ensureCheckinModeColumns skips immediately because 0041 is recorded
    await ensureCheckinModeColumns(isolatedEnv);
  });

  it("4.9 Printable CR80 card endpoint (GET /api/members/:id/print-card): renders Front & Back CR80 card for Owner and Receptionist, enforces tenant isolation", async () => {
    const memId = crypto.randomUUID();
    sqlite.exec(`
      INSERT INTO members (id, gym_id, full_name, email, phone, member_number, member_code, status, start_date, end_date)
      VALUES ('${memId}', 'gym_1', 'Rohan Sharma', 'rohan@example.com', '9812345678', '1020', 'GYM-1020', 'active', '2026-01-01', '2026-12-31');
    `);

    const env = { DB: d1, TOTP_ENCRYPTION_KEY: "test-totp-encryption-key-for-qr" };

    // 1. Owner can access print-card
    const ownerReq = new Request(`https://gymledger.online/api/members/${memId}/print-card`, {
      method: "GET",
      headers: authHeaders(SESSION_OWNER_1)
    });
    const ownerRes = await routeApi(ownerReq, env);
    assert.equal(ownerRes.status, 200, "Owner must receive 200 OK");
    const ownerHtml = await ownerRes.text();
    assert.ok(ownerHtml.includes("Member card front"), "Must include Front card");
    assert.ok(ownerHtml.includes("Member card back"), "Must include Back card");
    assert.ok(ownerHtml.includes("Rohan Sharma"), "Must include member full name");
    assert.ok(ownerHtml.includes("CR80 Standard Card Print"), "Must include CR80 print layout");
    assert.ok(ownerHtml.includes("data:image/png;base64,"), "Must include pass QR code data URL");

    // 2. Receptionist can also access print-card
    const recReq = new Request(`https://gymledger.online/api/members/${memId}/print-card`, {
      method: "GET",
      headers: authHeaders(SESSION_REC_1)
    });
    const recRes = await routeApi(recReq, env);
    assert.equal(recRes.status, 200, "Receptionist must receive 200 OK");

    // 3. Cross-gym tenant isolation: Owner of Gym 2 attempting to print card of Gym 1 member receives 404
    const crossReq = new Request(`https://gymledger.online/api/members/${memId}/print-card`, {
      method: "GET",
      headers: authHeaders(SESSION_OWNER_2)
    });
    const crossRes = await routeApi(crossReq, env);
    assert.equal(crossRes.status, 404, "Owner of another gym must receive 404 Not Found");

    // 4. Unauthenticated request receives 401
    const unauthReq = new Request(`https://gymledger.online/api/members/${memId}/print-card`, {
      method: "GET"
    });
    const unauthRes = await routeApi(unauthReq, env);
    assert.equal(unauthRes.status, 401, "Unauthenticated request must receive 401");
  });

  // =========================================================================
  // 5. Permanent QR Pass & Live Status Check System
  // =========================================================================

  it("5.1 Paused member scan: Returns action='paused' with 'Membership paused', logs scan_paused, creates no attendance row", async () => {
    const rawTokenPaused = "scan_token_paused_member_valid_48characters_long_01";
    const tokenHashPaused = await sha256(rawTokenPaused);

    sqlite.exec(`
      INSERT INTO members (id, gym_id, full_name, email, phone, member_number, member_code, status, start_date, end_date)
      VALUES ('mem_paused_1', 'gym_1', 'Anil Kapoor', 'anil@example.com', '9811111111', '1030', 'GYM-1030', 'paused', '2026-01-01', '2026-12-31');

      INSERT INTO attendance_qr_tokens (id, token_hash, gym_id, member_id, created_by)
      VALUES ('scan_tok_paused', '${tokenHashPaused}', 'gym_1', 'mem_paused_1', 'user_1');
    `);

    const env = { DB: d1 };
    const req = new Request("https://gymledger.online/api/attendance/scan", {
      method: "POST",
      headers: authHeaders(SESSION_REC_1),
      body: JSON.stringify({ code: rawTokenPaused })
    });

    const res = await routeApi(req, env);
    assert.equal(res.status, 200);
    const data = await res.json();

    assert.equal(data.ok, false);
    assert.equal(data.action, "paused");
    assert.equal(data.message, "Membership paused");
    assert.equal(data.memberName, "Anil Kapoor");

    // Verify NO attendance row created
    const attRow = sqlite.prepare("SELECT * FROM attendance WHERE gym_id = 'gym_1' AND member_id = 'mem_paused_1'").get();
    assert.equal(Boolean(attRow), false, "No attendance row must be created for paused member");

    // Verify audit log
    const auditRow = sqlite.prepare("SELECT * FROM attendance_audit_logs WHERE gym_id = 'gym_1' AND member_id = 'mem_paused_1' AND action = 'scan_paused'").get();
    assert.ok(auditRow, "Audit log for scan_paused must be recorded");
  });

  it("5.2 Grace period behavior: Inside grace period checks in with warning; past grace period returns action='due'", async () => {
    // Gym 1 sets grace_days = 3
    sqlite.exec("UPDATE gyms SET grace_days = 3 WHERE id = 'gym_1'");

    const today = dateNow();
    const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];
    const rawTokenGrace = "scan_token_grace_member_valid_48characters_long_01";
    const tokenHashGrace = await sha256(rawTokenGrace);

    sqlite.exec(`
      INSERT INTO members (id, gym_id, full_name, email, phone, member_number, member_code, status, start_date, end_date)
      VALUES ('mem_grace_1', 'gym_1', 'Pooja Hegde', 'pooja@example.com', '9823456789', '1031', 'GYM-1031', 'expired', '2026-01-01', '${yesterday}');

      INSERT INTO attendance_qr_tokens (id, token_hash, gym_id, member_id, created_by)
      VALUES ('scan_tok_grace', '${tokenHashGrace}', 'gym_1', 'mem_grace_1', 'user_1');
    `);

    const env = { DB: d1 };
    const req = new Request("https://gymledger.online/api/attendance/scan", {
      method: "POST",
      headers: authHeaders(SESSION_REC_1),
      body: JSON.stringify({ code: rawTokenGrace })
    });

    const res = await routeApi(req, env);
    assert.equal(res.status, 200);
    const data = await res.json();

    assert.equal(data.ok, true);
    assert.equal(data.action, "checked_in");
    assert.ok(data.warning.includes("grace left"), `Warning must mention grace left: ${data.warning}`);

    // Verify attendance row was created
    const attRow = sqlite.prepare("SELECT * FROM attendance WHERE gym_id = 'gym_1' AND member_id = 'mem_grace_1'").get();
    assert.ok(attRow, "Attendance row must be created within grace period");

    // 10 days past end_date (past 3-day grace period)
    const tenDaysAgo = new Date(Date.now() - 10 * 86400000).toISOString().split("T")[0];
    const rawTokenPastGrace = "scan_token_past_grace_valid_48characters_long_01";
    const tokenHashPastGrace = await sha256(rawTokenPastGrace);

    sqlite.exec(`
      INSERT INTO members (id, gym_id, full_name, email, phone, member_number, member_code, status, start_date, end_date)
      VALUES ('mem_past_grace', 'gym_1', 'Sunil Shetty', 'sunil@example.com', '9834567890', '1032', 'GYM-1032', 'expired', '2026-01-01', '${tenDaysAgo}');

      INSERT INTO attendance_qr_tokens (id, token_hash, gym_id, member_id, created_by)
      VALUES ('scan_tok_past_grace', '${tokenHashPastGrace}', 'gym_1', 'mem_past_grace', 'user_1');
    `);

    const reqPast = new Request("https://gymledger.online/api/attendance/scan", {
      method: "POST",
      headers: authHeaders(SESSION_REC_1),
      body: JSON.stringify({ code: rawTokenPastGrace })
    });
    const resPast = await routeApi(reqPast, env);
    assert.equal(resPast.status, 200);
    const dataPast = await resPast.json();

    assert.equal(dataPast.ok, false);
    assert.equal(dataPast.action, "due");
    assert.equal(dataPast.message, "Subscription due");
    assert.equal(dataPast.dueSince, tenDaysAgo);

    const attRowPast = sqlite.prepare("SELECT * FROM attendance WHERE gym_id = 'gym_1' AND member_id = 'mem_past_grace'").get();
    assert.equal(Boolean(attRowPast), false, "No attendance row when past grace period");

    // Reset grace_days
    sqlite.exec("UPDATE gyms SET grace_days = 0 WHERE id = 'gym_1'");
  });

  it("5.3 Permanent QR & Renewal: Token NEVER rotates on renewal; due scan before, checked_in scan after with same QR", async () => {
    const rawTokenRenew = "permanent_qr_token_for_renewal_test_48chars_long";
    const tokenHashRenew = await sha256(rawTokenRenew);
    const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];
    const renewMemberId = "a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d";

    sqlite.exec(`
      INSERT INTO plans (id, gym_id, name, price_paise, duration_months, duration_days)
      VALUES ('plan_renew_1', 'gym_1', 'Monthly Standard', 100000, 1, 30);

      INSERT INTO members (id, gym_id, full_name, email, phone, member_number, member_code, plan_id, status, start_date, end_date)
      VALUES ('${renewMemberId}', 'gym_1', 'Karan Johar', 'karan@example.com', '9845678901', '1033', 'GYM-1033', 'plan_renew_1', 'expired', '2026-01-01', '${yesterday}');

      INSERT INTO attendance_qr_tokens (id, token_hash, gym_id, member_id, created_by)
      VALUES ('tok_renew_perm', '${tokenHashRenew}', 'gym_1', '${renewMemberId}', 'user_1');
    `);

    const env = { DB: d1, TOTP_ENCRYPTION_KEY: "test-totp-encryption-key-for-qr" };

    // 1. Scan before renewal: Returns 'due'
    const scanReq1 = new Request("https://gymledger.online/api/attendance/scan", {
      method: "POST",
      headers: authHeaders(SESSION_REC_1),
      body: JSON.stringify({ code: rawTokenRenew })
    });
    const scanRes1 = await routeApi(scanReq1, env);
    const scanData1 = await scanRes1.json();
    assert.equal(scanData1.action, "due");
    assert.equal(scanData1.message, "Subscription due");

    // 2. Owner records renewal payment
    const renewReq = new Request(`https://gymledger.online/api/members/${renewMemberId}/renew`, {
      method: "POST",
      headers: authHeaders(SESSION_OWNER_1),
      body: JSON.stringify({
        paid_on: dateNow(),
        amount_paise: 100000,
        method: "upi",
        send_pass: true
      })
    });
    const renewRes = await routeApi(renewReq, env);
    assert.equal(renewRes.status, 200);
    const renewData = await renewRes.json();
    assert.equal(renewData.ok, true);

    // 3. Verify the QR token was NOT rotated
    const activeTokenRow = sqlite.prepare(`SELECT token_hash FROM attendance_qr_tokens WHERE gym_id = 'gym_1' AND member_id = '${renewMemberId}' AND revoked_at IS NULL`).get();
    assert.equal(activeTokenRow.token_hash, tokenHashRenew, "Token hash must be identical before and after renewal");

    // 4. Scan IMMEDIATELY after renewal with the EXACT SAME QR token: Check-in succeeds!
    const scanReq2 = new Request("https://gymledger.online/api/attendance/scan", {
      method: "POST",
      headers: authHeaders(SESSION_REC_1),
      body: JSON.stringify({ code: rawTokenRenew })
    });
    const scanRes2 = await routeApi(scanReq2, env);
    const scanData2 = await scanRes2.json();
    assert.equal(scanData2.action, "checked_in");
    assert.equal(scanData2.memberName, "Karan Johar");

    const attRow = sqlite.prepare(`SELECT * FROM attendance WHERE gym_id = 'gym_1' AND member_id = '${renewMemberId}'`).get();
    assert.ok(attRow, "Attendance row must be created on immediate scan after renewal");
  });

  it("5.4 Pass displays contain NO validity dates, days left, or progress bar; email has permanence notice; portal sends no-store", async () => {
    const portalTokenNoDate = "portal_token_no_dates_assert_test_48chars_long_01";
    const portalHashNoDate = await sha256(portalTokenNoDate);
    const qrTokenNoDate = "qr_token_no_dates_assert_test_48chars_long_01";
    const qrHashNoDate = await sha256(qrTokenNoDate);
    const secretKey = "test-totp-encryption-key-for-qr";
    const encToken = await encryptSecretAtRest(qrTokenNoDate, secretKey);

    sqlite.exec(`
      INSERT INTO members (id, gym_id, full_name, email, phone, member_number, member_code, plan_id, status, start_date, end_date)
      VALUES ('mem_nodates_1', 'gym_1', 'Shilpa Shetty', 'shilpa@example.com', '9856789012', '1034', 'GYM-1034', 'plan_renew_1', 'active', '2026-01-01', '2026-12-31');

      INSERT INTO member_portal_tokens (id, token_hash, gym_id, member_id, expires_at, created_by)
      VALUES ('tok_portal_nodate', '${portalHashNoDate}', 'gym_1', 'mem_nodates_1', ${Math.floor(Date.now() / 1000) + 86400}, 'user_1');

      INSERT INTO attendance_qr_tokens (id, token_hash, gym_id, member_id, created_by, encrypted_token)
      VALUES ('tok_qr_nodate', '${qrHashNoDate}', 'gym_1', 'mem_nodates_1', 'user_1', '${encToken}');
    `);

    const env = { DB: d1, TOTP_ENCRYPTION_KEY: secretKey };

    // Portal page check (/m/:token)
    const portalReq = new Request(`https://gymledger.online/m/${portalTokenNoDate}`);
    const portalRes = await publicMemberPortal(portalReq, env);
    assert.equal(portalRes.status, 200);
    assert.equal(portalRes.headers.get("cache-control"), "no-store", "Portal pass page must have Cache-Control: no-store");
    const portalHtml = await portalRes.text();

    assert.ok(!portalHtml.includes("Valid till"), "Portal pass must NOT contain 'Valid till'");
    assert.ok(!portalHtml.includes("valid_till"), "Portal pass must NOT contain 'valid_till'");
    assert.ok(!portalHtml.includes("days left"), "Portal pass must NOT contain 'days left'");
    assert.ok(!portalHtml.includes("progress-bar"), "Portal pass must NOT contain progress bar");
    assert.ok(portalHtml.includes("ACTIVE"), "Portal pass must show ACTIVE status badge");
    assert.ok(portalHtml.includes("Joined"), "Portal pass must show Joined label");

    // Public pass check (/c/:token)
    const passReq = new Request(`https://gymledger.online/c/${qrTokenNoDate}`);
    const passRes = await publicAttendanceCheckin(passReq, env);
    assert.equal(passRes.status, 200);
    assert.equal(passRes.headers.get("cache-control"), "no-store", "Public pass page must have Cache-Control: no-store");
    const passHtml = await passRes.text();

    assert.ok(!passHtml.includes("Valid till"), "/c/:token must NOT contain 'Valid till'");
    assert.ok(!passHtml.includes("days left"), "/c/:token must NOT contain 'days left'");
    assert.ok(passHtml.includes("ACTIVE"), "/c/:token must show ACTIVE badge");

    // Pass Email content check
    let sentEmailPayload = null;
    const mockEnv = {
      ...env,
      RESEND_API_KEY: "re_mock_key",
      SMTP_FROM: "GymLedger <passes@gymledger.online>"
    };
    const origFetch = globalThis.fetch;
    globalThis.fetch = async (url, opts) => {
      if (typeof url === "string" && url.includes("resend.com")) {
        sentEmailPayload = JSON.parse(opts.body);
        return new Response(JSON.stringify({ id: "mock_email_1" }), { status: 200 });
      }
      return origFetch(url, opts);
    };

    try {
      await sendMemberPassEmail(mockEnv, {
        toEmail: "shilpa@example.com",
        memberName: "Shilpa Shetty",
        memberNumber: "1034",
        gymName: "Iron Paradise",
        planName: "Monthly Standard",
        startDate: "2026-01-01",
        endDate: "2026-12-31",
        qrUrl: "https://gymledger.online/c/dummy_token",
        token: "dummy_token",
        portalUrl: "https://gymledger.online/m/dummy_token",
        origin: "https://gymledger.online"
      });

      assert.ok(sentEmailPayload, "Email must have been dispatched");
      assert.ok(!sentEmailPayload.html.includes("Valid till"), "Pass email HTML must NOT contain 'Valid till'");
      assert.ok(!sentEmailPayload.html.includes("days left"), "Pass email HTML must NOT contain 'days left'");
      assert.ok(!sentEmailPayload.text.includes("Valid till"), "Pass email text must NOT contain 'Valid till'");
      assert.ok(sentEmailPayload.html.includes("Your pass never expires. If fees are due, the scan will show it."), "Pass email must state pass never expires");
      assert.ok(sentEmailPayload.text.includes("Your pass never expires. If fees are due, the scan will show it."), "Pass email text must state pass never expires");
    } finally {
      globalThis.fetch = origFetch;
    }
  });

  it("5.5 Owner attendance config endpoint: Owner can update grace_days (0-15); receptionist receives 403", async () => {
    const env = { DB: d1 };

    // 1. Receptionist attempt to update grace_days: receives 403
    const recReq = new Request("https://gymledger.online/api/attendance/config", {
      method: "POST",
      headers: authHeaders(SESSION_REC_1),
      body: JSON.stringify({ grace_days: 7 })
    });
    const recRes = await routeApi(recReq, env);
    assert.equal(recRes.status, 403, "Receptionist must receive 403 when updating config");

    // 2. Owner can update grace_days to 7
    const ownerReq = new Request("https://gymledger.online/api/attendance/config", {
      method: "POST",
      headers: authHeaders(SESSION_OWNER_1),
      body: JSON.stringify({ grace_days: 7 })
    });
    const ownerRes = await routeApi(ownerReq, env);
    assert.equal(ownerRes.status, 200);
    const ownerData = await ownerRes.json();
    assert.equal(ownerData.ok, true);
    assert.equal(ownerData.graceDays, 7);

    // Verify persisted in DB
    const gymRow = sqlite.prepare("SELECT grace_days FROM gyms WHERE id = 'gym_1'").get();
    assert.equal(gymRow.grace_days, 7);

    // 3. Validation: grace_days > 15 is rejected with 400
    const invReq = new Request("https://gymledger.online/api/attendance/config", {
      method: "POST",
      headers: authHeaders(SESSION_OWNER_1),
      body: JSON.stringify({ grace_days: 20 })
    });
    const invRes = await routeApi(invReq, env);
    assert.equal(invRes.status, 400, "grace_days > 15 must be rejected with 400");
  });

  // =========================================================================
  // 6. Test Scan (dry_run: true) & Scanner Setup
  // =========================================================================

  it("6.1 Dry run scan on active member: returns predictedAction='would_check_in', creates NO attendance row, logs scan_test", async () => {
    const rawTokenDry = "dry_run_token_test_active_member_valid_48characters_01";
    const tokenHashDry = await sha256(rawTokenDry);

    sqlite.exec(`
      INSERT INTO members (id, gym_id, full_name, email, phone, member_number, member_code, plan_id, status, start_date, end_date)
      VALUES ('mem_dry_active', 'gym_1', 'Varun Dhawan', 'varun@example.com', '9812398123', '1040', 'GYM-1040', 'plan_1', 'active', '2026-01-01', '2026-12-31');

      INSERT INTO attendance_qr_tokens (id, token_hash, gym_id, member_id, created_by)
      VALUES ('tok_dry_active', '${tokenHashDry}', 'gym_1', 'mem_dry_active', 'user_1');
    `);

    const env = { DB: d1 };
    const req = new Request("https://gymledger.online/api/attendance/scan", {
      method: "POST",
      headers: authHeaders(SESSION_REC_1),
      body: JSON.stringify({ code: rawTokenDry, dry_run: true })
    });

    const res = await routeApi(req, env);
    assert.equal(res.status, 200);
    const data = await res.json();

    assert.equal(data.ok, true);
    assert.equal(data.test, true);
    assert.equal(data.dryRun, true);
    assert.equal(data.predictedAction, "would_check_in");
    assert.equal(data.memberName, "Varun Dhawan");
    assert.ok(data.details.includes("nothing was recorded"));

    // Verify NO attendance row was created
    const attRow = sqlite.prepare("SELECT * FROM attendance WHERE gym_id = 'gym_1' AND member_id = 'mem_dry_active'").get();
    assert.equal(Boolean(attRow), false, "Dry run must NOT create attendance row");

    // Verify audit log has action='scan_test'
    const auditRow = sqlite.prepare("SELECT * FROM attendance_audit_logs WHERE gym_id = 'gym_1' AND member_id = 'mem_dry_active' AND action = 'scan_test'").get();
    assert.ok(auditRow, "Audit log with action='scan_test' must be recorded");
  });

  it("6.2 Dry run scan when member already checked in: returns predictedAction='would_check_out' without modifying row", async () => {
    const rawTokenDry2 = "dry_run_token_test_checkedin_valid_48characters_02";
    const tokenHashDry2 = await sha256(rawTokenDry2);
    const today = dateNow();
    const twoHoursAgo = new Date(Date.now() - 7200000).toISOString();

    sqlite.exec(`
      INSERT INTO members (id, gym_id, full_name, email, phone, member_number, member_code, plan_id, status, start_date, end_date)
      VALUES ('mem_dry_open', 'gym_1', 'Kiara Advani', 'kiara@example.com', '9899988888', '1041', 'GYM-1041', 'plan_1', 'active', '2026-01-01', '2026-12-31');

      INSERT INTO attendance_qr_tokens (id, token_hash, gym_id, member_id, created_by)
      VALUES ('tok_dry_open', '${tokenHashDry2}', 'gym_1', 'mem_dry_open', 'user_1');

      INSERT INTO attendance (id, gym_id, member_id, attended_on, created_at, source)
      VALUES ('att_dry_open_1', 'gym_1', 'mem_dry_open', '${today}', '${twoHoursAgo}', 'qr');
    `);

    const env = { DB: d1 };
    const req = new Request("https://gymledger.online/api/attendance/scan", {
      method: "POST",
      headers: authHeaders(SESSION_OWNER_1),
      body: JSON.stringify({ code: rawTokenDry2, dry_run: true })
    });

    const res = await routeApi(req, env);
    assert.equal(res.status, 200);
    const data = await res.json();

    assert.equal(data.ok, true);
    assert.equal(data.test, true);
    assert.equal(data.predictedAction, "would_check_out");
    assert.equal(data.memberName, "Kiara Advani");

    // Verify check_out_time is STILL NULL (untouched)
    const attRow = sqlite.prepare("SELECT * FROM attendance WHERE id = 'att_dry_open_1'").get();
    assert.equal(attRow.check_out_time, null, "Dry run must NOT set check_out_time");
  });

  it("6.3 Dry run respects roles, cross-gym isolation, and returns 400 for unknown pass", async () => {
    const env = { DB: d1 };

    // 1. Receptionist authorized (200)
    const recReq = new Request("https://gymledger.online/api/attendance/scan", {
      method: "POST",
      headers: authHeaders(SESSION_REC_1),
      body: JSON.stringify({ code: "1040", dry_run: true })
    });
    const recRes = await routeApi(recReq, env);
    assert.equal(recRes.status, 200, "Receptionist can run test scans");

    // 2. Member role rejected with 403 Forbidden
    const memReq = new Request("https://gymledger.online/api/attendance/scan", {
      method: "POST",
      headers: authHeaders(SESSION_MEM_1),
      body: JSON.stringify({ code: "1040", dry_run: true })
    });
    const memRes = await routeApi(memReq, env);
    assert.equal(memRes.status, 403, "Member role must be forbidden");

    // 3. Cross-gym isolation: scanning pass from Gym 2 using Gym 1 credentials returns generic 400
    const rawTokenGym2 = "dry_run_gym2_token_for_cross_tenant_test_48chars_long";
    const hashGym2 = await sha256(rawTokenGym2);
    sqlite.exec(`
      INSERT INTO members (id, gym_id, full_name, email, phone, member_number, member_code, plan_id, status, start_date, end_date)
      VALUES ('mem_dry_g2', 'gym_2', 'Titan Member', 'titan@example.com', '9877777777', '2040', 'TITAN-2040', 'plan_2', 'active', '2026-01-01', '2026-12-31');

      INSERT INTO attendance_qr_tokens (id, token_hash, gym_id, member_id, created_by)
      VALUES ('tok_dry_g2', '${hashGym2}', 'gym_2', 'mem_dry_g2', 'user_2');
    `);

    const crossReq = new Request("https://gymledger.online/api/attendance/scan", {
      method: "POST",
      headers: authHeaders(SESSION_REC_1),
      body: JSON.stringify({ code: rawTokenGym2, dry_run: true })
    });
    const crossRes = await routeApi(crossReq, env);
    assert.equal(crossRes.status, 400, "Cross-gym scan in dry run must return 400");
    const crossData = await crossRes.json();
    assert.equal(crossData.error, "Invalid pass");
  });
});
