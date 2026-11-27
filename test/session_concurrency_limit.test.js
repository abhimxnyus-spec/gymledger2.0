import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");

// Helper to simulate D1 mock database for sessions
function createMockD1() {
  const state = {
    rows: [],
    rowIdSeq: 1
  };

  return {
    get rows() { return state.rows; },
    prepare(query) {
      let bound = [];
      const stmt = {
        bind(...args) {
          bound = args;
          return stmt;
        },
        async run() {
          const q = query.trim();
          if (q.startsWith("DELETE FROM sessions WHERE id_hash = ? AND user_id = ?")) {
            const [idHash, userId] = bound;
            state.rows = state.rows.filter(r => !(r.id_hash === idHash && r.user_id === userId));
            return { success: true };
          }
          if (q.startsWith("DELETE FROM sessions WHERE user_id = ? AND expires_at <= ?")) {
            const [userId, expiresAt] = bound;
            state.rows = state.rows.filter(r => !(r.user_id === userId && r.expires_at <= expiresAt));
            return { success: true };
          }
          if (q.startsWith("DELETE FROM sessions WHERE id_hash = ?")) {
            const [idHash] = bound;
            state.rows = state.rows.filter(r => r.id_hash !== idHash);
            return { success: true };
          }
          if (q.startsWith("INSERT INTO sessions")) {
            const [id_hash, user_id, expires_at, created_at, ip_address, user_agent, last_active_at] = bound;
            state.rows.push({
              rowid: state.rowIdSeq++,
              id_hash,
              user_id,
              expires_at,
              created_at,
              ip_address,
              user_agent,
              last_active_at
            });
            return { success: true };
          }
          throw new Error("Unhandled run query: " + query);
        },
        async all() {
          const q = query.trim();
          if (q.includes("FROM sessions WHERE user_id = ? AND expires_at > ?")) {
            const [userId, now] = bound;
            const filtered = state.rows.filter(r => r.user_id === userId && r.expires_at > now);
            // Sort ORDER BY created_at DESC, rowid DESC
            filtered.sort((a, b) => {
              if (b.created_at !== a.created_at) {
                return b.created_at - a.created_at;
              }
              return b.rowid - a.rowid;
            });
            return { results: filtered.map(r => ({ ...r })) };
          }
          throw new Error("Unhandled all query: " + query);
        },
        async first() {
          const q = query.trim();
          if (q.includes("FROM sessions") && q.includes("id_hash = ?")) {
            const [idHash, now] = bound;
            const found = state.rows.find(r => r.id_hash === idHash && (!now || r.expires_at > now));
            return found || null;
          }
          return null;
        }
      };
      return stmt;
    }
  };
}

test("Concurrent Session Limit: Enforce maximum 3 active sessions per account with FIFO eviction", async (t) => {
  const indexSrc = fs.readFileSync(path.join(rootDir, "src", "index.js"), "utf8");

  // Verify MAX_CONCURRENT_SESSIONS constant is defined as 3
  assert.match(indexSrc, /const\s+MAX_CONCURRENT_SESSIONS\s*=\s*3\s*;/);

  // Extract createSession function
  const createSessionMatch = indexSrc.match(/async\s+function\s+createSession\s*\([\s\S]*?\n\}\r?\n/);
  assert.ok(createSessionMatch, "createSession function must exist in src/index.js");

  // Construct isolated runtime for createSession
  const b64 = (arr) => Buffer.from(arr).toString("base64");
  const sha256 = async (str) => crypto.createHash("sha256").update(str).digest("hex");
  const getClientIp = (req) => req?.ip || "127.0.0.1";
  const str = (v, len) => String(v || "").slice(0, len);
  const cookieValue = (req, name) => {
    const c = req?.headers?.get?.("cookie") || req?.headers?.cookie || "";
    const m = c.match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));
    return m ? decodeURIComponent(m[1]) : null;
  };
  const SESSION_SECONDS = 30 * 86400;

  const fnBody = `
    ${createSessionMatch[0]}
    return createSession(userId, env, request, maxAgeSeconds);
  `;
  const runCreateSession = new Function(
    "userId", "env", "request", "maxAgeSeconds", "b64", "crypto", "sha256", "getClientIp", "str", "cookieValue", "SESSION_SECONDS", "MAX_CONCURRENT_SESSIONS",
    fnBody
  );

  const mockDb = createMockD1();
  const env = { DB: mockDb };
  const userId = "user_test_owner_123";

  // Step 1: 1st Device logs in
  const req1 = { ip: "1.1.1.1", headers: { get: () => "Device-1 / Firefox" } };
  const token1 = await runCreateSession(userId, env, req1, SESSION_SECONDS, b64, crypto, sha256, getClientIp, str, cookieValue, SESSION_SECONDS, 3);
  const hash1 = await sha256(token1);

  assert.equal(mockDb.rows.length, 1, "Should have 1 active session");
  assert.equal(mockDb.rows[0].id_hash, hash1);

  // Step 2: 2nd Device logs in
  const req2 = { ip: "1.1.1.2", headers: { get: () => "Device-2 / Chrome" } };
  const token2 = await runCreateSession(userId, env, req2, SESSION_SECONDS, b64, crypto, sha256, getClientIp, str, cookieValue, SESSION_SECONDS, 3);
  const hash2 = await sha256(token2);

  assert.equal(mockDb.rows.length, 2, "Should have 2 active sessions");

  // Step 3: 3rd Device logs in
  const req3 = { ip: "1.1.1.3", headers: { get: () => "Device-3 / Safari" } };
  const token3 = await runCreateSession(userId, env, req3, SESSION_SECONDS, b64, crypto, sha256, getClientIp, str, cookieValue, SESSION_SECONDS, 3);
  const hash3 = await sha256(token3);

  assert.equal(mockDb.rows.length, 3, "Should have 3 active sessions");
  const activeHashes3 = mockDb.rows.map(r => r.id_hash);
  assert.ok(activeHashes3.includes(hash1), "Device 1 must still be active");
  assert.ok(activeHashes3.includes(hash2), "Device 2 must still be active");
  assert.ok(activeHashes3.includes(hash3), "Device 3 must still be active");

  // Step 4: 4th Device logs in -> 1st Device MUST be logged out (evicted)!
  const req4 = { ip: "1.1.1.4", headers: { get: () => "Device-4 / Mobile App" } };
  const token4 = await runCreateSession(userId, env, req4, SESSION_SECONDS, b64, crypto, sha256, getClientIp, str, cookieValue, SESSION_SECONDS, 3);
  const hash4 = await sha256(token4);

  assert.equal(mockDb.rows.length, 3, "Maximum sessions must remain exactly 3");
  const activeHashes4 = mockDb.rows.map(r => r.id_hash);
  assert.ok(!activeHashes4.includes(hash1), "Device 1 (oldest) MUST be evicted/logged out!");
  assert.ok(activeHashes4.includes(hash2), "Device 2 must remain active");
  assert.ok(activeHashes4.includes(hash3), "Device 3 must remain active");
  assert.ok(activeHashes4.includes(hash4), "Device 4 (newest) must be active");

  // Step 5: 5th Device logs in -> 2nd Device MUST be logged out (evicted)!
  const req5 = { ip: "1.1.1.5", headers: { get: () => "Device-5 / Tablet" } };
  const token5 = await runCreateSession(userId, env, req5, SESSION_SECONDS, b64, crypto, sha256, getClientIp, str, cookieValue, SESSION_SECONDS, 3);
  const hash5 = await sha256(token5);

  assert.equal(mockDb.rows.length, 3, "Maximum sessions must still be 3");
  const activeHashes5 = mockDb.rows.map(r => r.id_hash);
  assert.ok(!activeHashes5.includes(hash2), "Device 2 (now oldest) MUST be evicted/logged out!");
  assert.ok(activeHashes5.includes(hash3), "Device 3 must remain active");
  assert.ok(activeHashes5.includes(hash4), "Device 4 must remain active");
  assert.ok(activeHashes5.includes(hash5), "Device 5 (newest) must be active");

  // Step 6: Re-authenticating on the SAME device (Device 5 sends fl_session=token5 in cookie)
  // should rotate Device 5 without kicking out Device 3 or Device 4
  const req5Rotate = {
    ip: "1.1.1.5",
    headers: {
      get: (h) => (h === "cookie" ? `fl_session=${token5}` : "Device-5 / Tablet")
    }
  };
  const token5Rotated = await runCreateSession(userId, env, req5Rotate, SESSION_SECONDS, b64, crypto, sha256, getClientIp, str, cookieValue, SESSION_SECONDS, 3);
  const hash5Rotated = await sha256(token5Rotated);

  assert.equal(mockDb.rows.length, 3, "Still exactly 3 active sessions after rotation");
  const activeHashesRotated = mockDb.rows.map(r => r.id_hash);
  assert.ok(activeHashesRotated.includes(hash3), "Device 3 should NOT be evicted when Device 5 rotates");
  assert.ok(activeHashesRotated.includes(hash4), "Device 4 should NOT be evicted when Device 5 rotates");
  assert.ok(activeHashesRotated.includes(hash5Rotated), "Device 5 rotated session must be active");
  assert.ok(!activeHashesRotated.includes(hash5), "Old token for Device 5 was rotated");
});
