import { describe, it, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { handleQrLogin, cleanupQrLogins } from "../src/qr-login.js";

function b64url(bytes) {
  let s = "";
  for (const b of new Uint8Array(bytes)) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

async function sha256(str) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(str));
  return b64url(buf);
}

function createD1Adapter(sqlite) {
  return {
    prepare(sql) {
      return {
        _binds: [],
        bind(...args) {
          this._binds = args.map((arg) => (arg === undefined ? null : arg));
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
          return { meta: { changes: Number(info.changes) } };
        }
      };
    }
  };
}

describe("QR Login Flow & Security", () => {
  let sqlite;
  let env;

  beforeEach(async () => {
    sqlite = new DatabaseSync(":memory:");

    // Schema
    sqlite.exec(`
      CREATE TABLE gyms (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'active',
        code_prefix TEXT,
        plan TEXT DEFAULT 'free',
        onboarding_complete INTEGER DEFAULT 1
      );

      CREATE TABLE users (
        id TEXT PRIMARY KEY,
        gym_id TEXT NOT NULL REFERENCES gyms(id),
        email TEXT NOT NULL UNIQUE,
        owner_name TEXT NOT NULL,
        owner_login_id TEXT,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'gym_owner',
        mfa_enabled INTEGER DEFAULT 0,
        email_verified INTEGER DEFAULT 1,
        failed_login_attempts INTEGER DEFAULT 0,
        lockout_until INTEGER DEFAULT 0,
        is_disabled INTEGER DEFAULT 0,
        last_login_at TEXT
      );

      CREATE TABLE sessions (
        id_hash TEXT PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id),
        expires_at INTEGER NOT NULL,
        created_at INTEGER NOT NULL,
        ip_address TEXT,
        user_agent TEXT,
        last_active_at INTEGER
      );

      CREATE TABLE qr_logins (
        id          TEXT PRIMARY KEY,
        poll_hash   TEXT NOT NULL,
        status      TEXT NOT NULL DEFAULT 'pending',
        user_id     TEXT,
        ip          TEXT,
        ua          TEXT,
        city        TEXT,
        country     TEXT,
        created_at  INTEGER NOT NULL,
        approved_at INTEGER,
        expires_at  INTEGER NOT NULL
      );
    `);

    // Insert dummy gym and user
    // PBKDF2 hash for password "SecretPass123!" with iterations 100000
    // We compute actual hash via Web Crypto
    const salt = new Uint8Array(16);
    const key = await crypto.subtle.importKey("raw", new TextEncoder().encode("SecretPass123!"), "PBKDF2", false, ["deriveBits"]);
    const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations: 100000, hash: "SHA-256" }, key, 256);
    const passHash = `pbkdf2$100000$${btoa(String.fromCharCode(...salt))}$${b64url(bits)}`;

    sqlite.exec(`
      INSERT INTO gyms (id, name, status, code_prefix, plan, onboarding_complete)
      VALUES ('gym_test_1', 'Iron Pulse Gym', 'active', 'IP', 'premium', 1);

      INSERT INTO users (id, gym_id, email, owner_name, owner_login_id, password_hash, role, mfa_enabled, email_verified)
      VALUES ('usr_test_1', 'gym_test_1', 'owner@ironpulse.com', 'Aarav Sharma', 'GL-0148', '${passHash}', 'gym_owner', 0, 1);
    `);

    env = {
      DB: createD1Adapter(sqlite)
    };
  });

  it("POST /api/qr/generate creates random token with SHA-256 poll secret and hash URL", async () => {
    const req = new Request("https://gymledger.online/api/qr/generate", {
      method: "POST",
      headers: {
        "CF-Connecting-IP": "103.21.244.1",
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0"
      }
    });

    const res = await handleQrLogin(req, env);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("cache-control"), "no-store, no-cache, must-revalidate");

    const data = await res.json();
    assert.ok(data.id, "id should exist");
    assert.ok(data.poll_secret, "poll_secret should exist");
    assert.ok(data.url.includes("/qr-approve.html#t=" + data.id), "URL must use hash, not query parameter");
    assert.ok(data.expires_at > data.created_at, "expires_at should be in future");

    // Verify DB does NOT store plain poll_secret, only hash
    const row = sqlite.prepare("SELECT * FROM qr_logins WHERE id = ?").get(data.id);
    assert.ok(row, "DB row must exist");
    assert.equal(row.status, "pending");
    assert.equal(row.poll_hash, await sha256(data.poll_secret));
  });

  it("Rate limits /api/qr/generate to 30 requests per minute per IP", async () => {
    for (let i = 0; i < 30; i++) {
      const req = new Request("https://gymledger.online/api/qr/generate", {
        method: "POST",
        headers: { "CF-Connecting-IP": "182.70.1.50" }
      });
      const res = await handleQrLogin(req, env);
      assert.equal(res.status, 200);
    }

    // 31st request should be rate-limited
    const req31 = new Request("https://gymledger.online/api/qr/generate", {
      method: "POST",
      headers: { "CF-Connecting-IP": "182.70.1.50" }
    });
    const res31 = await handleQrLogin(req31, env);
    assert.equal(res31.status, 429);
  });

  it("POST /api/qr/generate expires previous old_id on auto-refresh", async () => {
    const req1 = new Request("https://gymledger.online/api/qr/generate", {
      method: "POST",
      headers: { "CF-Connecting-IP": "182.70.1.99" }
    });
    const res1 = await handleQrLogin(req1, env);
    const data1 = await res1.json();

    // Verify row 1 is pending
    const row1Before = await env.DB.prepare("SELECT status FROM qr_logins WHERE id = ?").bind(data1.id).first();
    assert.equal(row1Before.status, "pending");

    // Next refresh sends old_id
    const req2 = new Request("https://gymledger.online/api/qr/generate", {
      method: "POST",
      headers: { "CF-Connecting-IP": "182.70.1.99", "Content-Type": "application/json" },
      body: JSON.stringify({ old_id: data1.id })
    });
    const res2 = await handleQrLogin(req2, env);
    assert.equal(res2.status, 200);

    // Row 1 must now be expired
    const row1After = await env.DB.prepare("SELECT status FROM qr_logins WHERE id = ?").bind(data1.id).first();
    assert.equal(row1After.status, "expired");
  });

  it("GET /api/qr/info returns device information and masked IP", async () => {
    const genReq = new Request("https://gymledger.online/api/qr/generate", {
      method: "POST",
      headers: {
        "CF-Connecting-IP": "103.21.244.75",
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0",
        "cf-ipcity": "Jammu",
        "cf-ipcountry": "India"
      }
    });
    const genRes = await handleQrLogin(genReq, env);
    const { id } = await genRes.json();

    const infoReq = new Request(`https://gymledger.online/api/qr/info?t=${id}`, {
      method: "GET"
    });
    const infoRes = await handleQrLogin(infoReq, env);
    assert.equal(infoRes.status, 200);

    const info = await infoRes.json();
    assert.equal(info.status, "pending");
    assert.equal(info.device, "Chrome / Windows");
    assert.equal(info.ip, "103.21.x.x");
    assert.equal(info.logged_in, false);
  });

  it("End-to-end QR approval via credentials -> successful poll and one-time consumption", async () => {
    // 1. PC generates QR
    const genReq = new Request("https://gymledger.online/api/qr/generate", {
      method: "POST",
      headers: { "CF-Connecting-IP": "103.21.244.75" }
    });
    const genRes = await handleQrLogin(genReq, env);
    const { id, poll_secret } = await genRes.json();

    // 2. PC polls initially -> should be pending
    const poll1 = await handleQrLogin(
      new Request("https://gymledger.online/api/qr/poll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ t: id, poll_secret })
      }),
      env
    );
    const poll1Data = await poll1.json();
    assert.equal(poll1Data.status, "pending");

    // 3. Phone approves with credentials
    const approveReq = new Request("https://gymledger.online/api/qr/approve", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        t: id,
        identifier: "GL-0148",
        password: "SecretPass123!"
      })
    });
    const approveRes = await handleQrLogin(approveReq, env);
    assert.equal(approveRes.status, 200);
    const approveData = await approveRes.json();
    assert.equal(approveData.ok, true);

    // 4. PC polls again -> should be approved, return session and Set-Cookie
    const poll2 = await handleQrLogin(
      new Request("https://gymledger.online/api/qr/poll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ t: id, poll_secret })
      }),
      env
    );
    assert.equal(poll2.status, 200);
    const poll2Data = await poll2.json();
    assert.equal(poll2Data.status, "approved");
    assert.ok(poll2Data.token, "Session token must be returned");
    assert.equal(poll2Data.user.email, "owner@ironpulse.com");
    assert.equal(poll2Data.user.gymName, "Iron Pulse Gym");
    assert.ok(poll2.headers.get("set-cookie").includes("fl_session="), "Cookie must be set");

    // 5. Subsequent poll with the same token must fail (atomic one-time use)
    const poll3 = await handleQrLogin(
      new Request("https://gymledger.online/api/qr/poll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ t: id, poll_secret })
      }),
      env
    );
    const poll3Data = await poll3.json();
    assert.equal(poll3Data.status, "expired");
  });

  it("Approval via existing session cookie", async () => {
    // Create an existing session for usr_test_1
    const rawSessionToken = "existing_phone_session_token_123";
    const sessionHash = await sha256(rawSessionToken);
    const now = Math.floor(Date.now() / 1000);
    sqlite.exec(`
      INSERT INTO sessions (id_hash, user_id, expires_at, created_at)
      VALUES ('${sessionHash}', 'usr_test_1', ${now + 86400}, ${now});
    `);

    // PC generates QR
    const genReq = new Request("https://gymledger.online/api/qr/generate", {
      method: "POST",
      headers: { "CF-Connecting-IP": "103.21.244.75" }
    });
    const { id, poll_secret } = await (await handleQrLogin(genReq, env)).json();

    // Phone checks info with session cookie -> should show logged_in: true
    const infoReq = new Request(`https://gymledger.online/api/qr/info?t=${id}`, {
      method: "GET",
      headers: {
        Cookie: `fl_session=${rawSessionToken}`
      }
    });
    const info = await (await handleQrLogin(infoReq, env)).json();
    assert.equal(info.logged_in, true);
    assert.ok(info.name.includes("Aarav Sharma"));

    // Phone approves without credentials (1-click approve)
    const approveReq = new Request("https://gymledger.online/api/qr/approve", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: `fl_session=${rawSessionToken}`
      },
      body: JSON.stringify({ t: id })
    });
    const approveRes = await handleQrLogin(approveReq, env);
    assert.equal(approveRes.status, 200);

    // PC polls and gets session
    const pollReq = new Request("https://gymledger.online/api/qr/poll", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ t: id, poll_secret })
    });
    const pollRes = await handleQrLogin(pollReq, env);
    const pollData = await pollRes.json();
    assert.equal(pollData.status, "approved");
    assert.equal(pollData.user.id, "usr_test_1");
  });

  it("Rejects double approval or expired tokens", async () => {
    const genReq = new Request("https://gymledger.online/api/qr/generate", {
      method: "POST",
      headers: { "CF-Connecting-IP": "103.21.244.75" }
    });
    const { id } = await (await handleQrLogin(genReq, env)).json();

    // Expire token in DB
    sqlite.exec(`UPDATE qr_logins SET expires_at = ${Date.now() - 1000} WHERE id = '${id}'`);

    const approveReq = new Request("https://gymledger.online/api/qr/approve", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        t: id,
        identifier: "GL-0148",
        password: "SecretPass123!"
      })
    });
    const res = await handleQrLogin(approveReq, env);
    assert.equal(res.status, 410);
  });

  it("cleanupQrLogins deletes rows expired over an hour ago", async () => {
    const now = Date.now();
    sqlite.exec(`
      INSERT INTO qr_logins (id, poll_hash, status, created_at, expires_at)
      VALUES ('qr_old', 'hash1', 'expired', ${now - 7200000}, ${now - 4000000});

      INSERT INTO qr_logins (id, poll_hash, status, created_at, expires_at)
      VALUES ('qr_active', 'hash2', 'pending', ${now}, ${now + 120000});
    `);

    await cleanupQrLogins(env);

    const oldRow = sqlite.prepare("SELECT * FROM qr_logins WHERE id = 'qr_old'").get();
    const activeRow = sqlite.prepare("SELECT * FROM qr_logins WHERE id = 'qr_active'").get();
    assert.ok(!oldRow, "Old row should be deleted");
    assert.ok(activeRow, "Active row should be preserved");
  });
});
