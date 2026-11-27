/**
 * QR Login for GymLedger (Cloudflare Workers + D1)
 *
 * Implements:
 * - POST /api/qr/generate: Generate random 24-byte id & 32-byte poll_secret, stores SHA-256(poll_secret) in D1.
 * - GET  /api/qr/info?t=: Device/location info for phone approval screen + login status check.
 * - POST /api/qr/approve: Approves session using credentials or existing phone cookie.
 * - POST /api/qr/poll: PC/TV polls every 2s, atomic consume on approval -> issues session token and cookie.
 * - cleanupQrLogins: Hourly cron garbage collection.
 */

const TTL_MS = 120_000;          // QR expires in 2 minutes (120s)
const APPROVED_GRACE_MS = 60_000; // 60 seconds grace after approval to consume session
const GEN_LIMIT_PER_MIN = 30;     // Max 30 QR generation requests per minute per IP (permits 10s auto-refresh + retries)
const SESSION_SECONDS = 60 * 60 * 24 * 30; // 30-day session
const PBKDF2_ITERATIONS = 100000;

// ---------- Encoding & Cryptography Helpers ----------
const enc = new TextEncoder();

function b64url(bytes) {
  let binary = "";
  for (const b of new Uint8Array(bytes)) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function unb64url(s) {
  let base64 = s.replace(/-/g, "+").replace(/_/g, "/");
  while (base64.length % 4) base64 += "=";
  const raw = atob(base64);
  return Uint8Array.from(raw, c => c.charCodeAt(0));
}

function randomToken(n) {
  return b64url(crypto.getRandomValues(new Uint8Array(n)));
}

async function sha256(s) {
  return b64url(await crypto.subtle.digest("SHA-256", enc.encode(s)));
}

function constantTimeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let out = 0;
  for (let i = 0; i < a.length; i++) out |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return out === 0;
}

async function passwordHash(password, salt, iterations = PBKDF2_ITERATIONS) {
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations, hash: "SHA-256" }, key, 256);
  return `pbkdf2$${iterations}$${btoa(String.fromCharCode(...salt))}$${b64url(bits)}`;
}

async function verifyPassword(password, stored) {
  try {
    const [kind, iterationsText, saltText, expected] = stored.split("$");
    if (kind !== "pbkdf2") return false;
    const iters = Number(iterationsText);
    if (!Number.isInteger(iters) || iters <= 0 || iters > 100000) return false;
    const saltBytes = Uint8Array.from(atob(saltText), c => c.charCodeAt(0));
    const actual = await passwordHash(password, saltBytes, iters);
    return constantTimeEqual(actual.split("$")[3], expected);
  } catch {
    return false;
  }
}

function sessionCookie(val, maxAge = SESSION_SECONDS, sameSite = "Lax", req = null) {
  const isProd = req && req.url && (req.url.includes("gymledger.online") || (req.headers && req.headers.get("host") && req.headers.get("host").includes("gymledger.online")));
  const d = isProd ? "; Domain=.gymledger.online" : "";
  const s = isProd ? "; Secure" : "";
  return `fl_session=${encodeURIComponent(val)}; Path=/; HttpOnly${s}; SameSite=${sameSite}; Max-Age=${maxAge}${d}`;
}

const json = (data, status = 200, extraHeaders = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json",
      "cache-control": "no-store, no-cache, must-revalidate",
      ...extraHeaders
    }
  });

function describeUA(ua = "") {
  const browser =
    /Edg\//.test(ua) ? "Edge" : /OPR\//.test(ua) ? "Opera" : /Chrome\//.test(ua) ? "Chrome" :
    /Firefox\//.test(ua) ? "Firefox" : /Safari\//.test(ua) ? "Safari" : /Electron/.test(ua) ? "Desktop App" : "Browser";
  const os =
    /Windows/.test(ua) ? "Windows" : /Android/.test(ua) ? "Android" : /iPhone|iPad/.test(ua) ? "iOS" :
    /Mac OS/.test(ua) ? "macOS" : /Linux/.test(ua) ? "Linux" : /SMART-TV|SmartTV|Tizen|WebOS/i.test(ua) ? "Android TV" : "";
  return [browser, os].filter(Boolean).join(" / ") || "Unknown device";
}

const maskIp = (ip = "") => ip.replace(/(\d+\.\d+)\.\d+\.\d+/, "$1.x.x").replace(/(:[0-9a-f]+){4}$/i, ":x:x:x:x");

const getRow = (env, id) =>
  id ? env.DB.prepare("SELECT * FROM qr_logins WHERE id = ?").bind(id).first() : null;

// ---------- Auth System Adapters ----------

/** Phone par pehle se logged-in user check (via fl_session cookie). */
async function getSessionUser(request, env) {
  const cookieHeader = request.headers.get("Cookie") || "";
  const match = cookieHeader.match(/(?:^|;\s*)fl_session=([^;]+)/);
  if (!match) return null;
  const token = decodeURIComponent(match[1]);
  if (!token || token.length > 256) return null;

  const tokenHash = await sha256(token);
  const now = Math.floor(Date.now() / 1000);

  const row = await env.DB.prepare(`
    SELECT u.id, u.owner_login_id, u.gym_id, u.email, u.owner_name, u.role, u.is_disabled,
           g.name AS gym_name, g.status AS gym_status
    FROM sessions s
    JOIN users u ON u.id = s.user_id
    JOIN gyms g ON g.id = u.gym_id
    WHERE s.id_hash = ? AND s.expires_at > ?
  `).bind(tokenHash, now).first();

  if (!row || Number(row.is_disabled) === 1 || row.gym_status === "suspended") {
    return null;
  }

  return {
    id: row.id,
    name: row.owner_name || row.email,
    email: row.email,
    gym_name: row.gym_name,
    role: row.role || "gym_owner"
  };
}

/** Email/owner_login_id + password verification matching /api/auth/login logic. */
async function verifyCredentials(env, identifier, password, request) {
  const cleanIdent = String(identifier || "").trim();
  const cleanPass = String(password || "");
  if (!cleanIdent || !cleanPass || cleanPass.length > 128) return null;

  const row = await env.DB.prepare(`
    SELECT u.id, u.owner_login_id, u.gym_id, u.email, u.owner_name, u.password_hash, u.role,
           u.failed_login_attempts, u.lockout_until, u.is_disabled,
           g.name AS gym_name, g.status AS gym_status
    FROM users u JOIN gyms g ON g.id = u.gym_id
    WHERE u.owner_login_id = ? OR u.email = ? COLLATE NOCASE LIMIT 1
  `).bind(cleanIdent.toUpperCase(), cleanIdent.toLowerCase()).first();

  if (!row) return null;

  const nowSec = Math.floor(Date.now() / 1000);
  if (row.lockout_until && nowSec < Number(row.lockout_until)) {
    return null; // Locked out
  }
  if (Number(row.is_disabled) === 1 || row.gym_status === "suspended") {
    return null;
  }

  const valid = await verifyPassword(cleanPass, row.password_hash);
  if (!valid) {
    const attempts = Number(row.failed_login_attempts || 0) + 1;
    const newLockout = attempts >= 5 ? nowSec + (15 * 60) : 0;
    await env.DB.prepare("UPDATE users SET failed_login_attempts = ?, lockout_until = ? WHERE id = ?")
      .bind(attempts, newLockout, row.id).run().catch(() => {});
    return null;
  }

  // Clear failed attempts on valid login
  await env.DB.prepare("UPDATE users SET failed_login_attempts = 0, lockout_until = 0, last_login_at = datetime('now') WHERE id = ?")
    .bind(row.id).run().catch(() => {});

  return {
    id: row.id,
    name: row.owner_name || row.email,
    email: row.email,
    gym_name: row.gym_name,
    role: row.role || "gym_owner"
  };
}

/** Issues an active session in the sessions table and returns user payload & cookie. */
async function issueSession(env, userId, request) {
  const token = randomToken(32);
  const tokenHash = await sha256(token);
  const now = Math.floor(Date.now() / 1000);
  const ip = request ? (request.headers.get("CF-Connecting-IP") || request.headers.get("x-real-ip") || "") : null;
  const userAgent = request ? (request.headers.get("user-agent") || "").slice(0, 250) : null;

  // Clean expired sessions
  await env.DB.prepare("DELETE FROM sessions WHERE user_id = ? AND expires_at <= ?").bind(userId, now).run().catch(() => {});

  // Enforce max 3 concurrent sessions (FIFO eviction)
  const existing = await env.DB.prepare(
    "SELECT id_hash FROM sessions WHERE user_id = ? AND expires_at > ? ORDER BY created_at DESC"
  ).bind(userId, now).all().catch(() => ({ results: [] }));
  const activeRows = existing?.results || [];
  if (activeRows.length >= 3) {
    for (const s of activeRows.slice(2)) {
      await env.DB.prepare("DELETE FROM sessions WHERE id_hash = ?").bind(s.id_hash).run().catch(() => {});
    }
  }

  // Insert active session
  await env.DB.prepare(
    "INSERT INTO sessions (id_hash, user_id, expires_at, created_at, ip_address, user_agent, last_active_at) VALUES (?, ?, ?, ?, ?, ?, ?)"
  ).bind(tokenHash, userId, now + SESSION_SECONDS, now, ip, userAgent, now).run();

  // Fetch full user details for frontend state
  const u = await env.DB.prepare(`
    SELECT u.id, u.owner_login_id, u.gym_id, u.email, u.owner_name, u.role, u.mfa_enabled, u.email_verified,
           g.name AS gym_name, g.status AS gym_status, g.code_prefix, g.plan, g.onboarding_complete
    FROM users u JOIN gyms g ON g.id = u.gym_id
    WHERE u.id = ?
  `).bind(userId).first();

  const userPayload = u ? {
    id: u.id,
    ownerLoginId: u.owner_login_id || null,
    gymId: u.gym_id,
    gymName: u.gym_name,
    ownerName: u.owner_name,
    email: u.email,
    role: u.role || "gym_owner",
    gymStatus: u.gym_status || "active",
    gymCodePrefix: u.code_prefix || null,
    mfaEnabled: Number(u.mfa_enabled) === 1,
    emailVerified: Number(u.email_verified) === 1,
    onboardingComplete: u.onboarding_complete === 1 || u.onboarding_complete === true,
    plan: u.plan || "free"
  } : { id: userId };

  return {
    token,
    user: userPayload,
    cookieHeader: sessionCookie(token, SESSION_SECONDS, "Lax", request)
  };
}

// ---------- Endpoints ----------

/** POST /api/qr/generate -> PC/TV requests a new QR code */
async function generate(request, env) {
  const now = Date.now();
  const ip = request.headers.get("CF-Connecting-IP") || request.headers.get("x-real-ip") || "";

  // IP-based rate limiting (30/min to accommodate 10s auto-refresh)
  const recent = await env.DB.prepare(
    "SELECT COUNT(*) AS c FROM qr_logins WHERE ip = ? AND created_at > ?"
  ).bind(ip, now - 60_000).first();
  if (recent && recent.c >= GEN_LIMIT_PER_MIN) {
    return json({ error: "rate_limited", message: "Too many QR requests. Please wait a moment." }, 429);
  }

  // If client sent old_id of previous refreshed QR, invalidate it immediately
  try {
    const text = await request.clone().text();
    if (text) {
      const parsed = JSON.parse(text);
      if (parsed && typeof parsed.old_id === "string") {
        await env.DB.prepare(
          "UPDATE qr_logins SET status = 'expired' WHERE id = ? AND status = 'pending'"
        ).bind(parsed.old_id).run();
      }
    }
  } catch (_) {}

  const id = randomToken(24);
  const pollSecret = randomToken(32);
  const pollHash = await sha256(pollSecret);

  const ua = (request.headers.get("User-Agent") || "").slice(0, 250);
  const city = request.cf?.city || request.headers.get("cf-ipcity") || "";
  const country = request.cf?.country || request.headers.get("cf-ipcountry") || "";

  await env.DB.prepare(
    `INSERT INTO qr_logins (id, poll_hash, status, ip, ua, city, country, created_at, expires_at)
     VALUES (?, ?, 'pending', ?, ?, ?, ?, ?, ?)`
  ).bind(
    id, pollHash, ip, ua, city, country, now, now + TTL_MS
  ).run();

  const origin = new URL(request.url).origin;
  return json({
    id,
    poll_secret: pollSecret, // Sent strictly to PC/TV in response, never in QR URL or plaintext DB
    url: `${origin}/qr-approve.html#t=${id}`, // Hash ensures token is never leaked to server access logs
    created_at: now,
    expires_at: now + TTL_MS
  });
}

/** GET /api/qr/info?t= -> Phone checks target PC/TV info & user login state */
async function info(request, env) {
  const t = new URL(request.url).searchParams.get("t");
  const row = await getRow(env, t);
  if (!row || row.status !== "pending" || row.expires_at < Date.now()) {
    return json({ status: "expired" });
  }

  const user = await getSessionUser(request, env);
  return json({
    status: "pending",
    device: describeUA(row.ua),
    city: row.city || "",
    country: row.country || "",
    ip: maskIp(row.ip),
    logged_in: !!user,
    name: user ? `${user.name} (${user.gym_name})` : null
  });
}

/** POST /api/qr/approve {t, identifier?, password?} -> Phone approves sign-in */
async function approve(request, env) {
  const body = await request.json().catch(() => null);
  if (!body?.t) return json({ error: "bad_request" }, 400);

  let user = null;
  if (body.password) {
    user = await verifyCredentials(env, String(body.identifier || ""), String(body.password), request);
    if (!user) return json({ error: "invalid_credentials" }, 401);
  } else {
    user = await getSessionUser(request, env);
    if (!user) return json({ error: "credentials_required" }, 401);
  }

  const now = Date.now();
  const res = await env.DB.prepare(
    `UPDATE qr_logins
     SET status = 'approved', user_id = ?, approved_at = ?
     WHERE id = ? AND status = 'pending' AND expires_at > ?`
  ).bind(user.id, now, body.t, now).run();

  if (!res.meta.changes) {
    return json({ error: "expired_or_used" }, 410);
  }

  return json({ ok: true });
}

/** POST /api/qr/poll {t, poll_secret} -> PC/TV polls; one-time atomic consume issues session */
async function poll(request, env) {
  const body = await request.json().catch(() => null);
  if (!body?.t || !body?.poll_secret) return json({ error: "bad_request" }, 400);

  const row = await getRow(env, body.t);
  if (!row) return json({ status: "expired" });

  const computedHash = await sha256(String(body.poll_secret));
  if (row.poll_hash !== computedHash) {
    return json({ status: "expired" });
  }

  const now = Date.now();
  if (row.status === "used") return json({ status: "expired" });
  if (row.status === "pending") {
    return json({ status: row.expires_at < now ? "expired" : "pending" });
  }
  if (now - (row.approved_at || 0) > APPROVED_GRACE_MS) {
    return json({ status: "expired" });
  }

  // Atomic one-time state change to 'used' (prevents replay or duplicate session issue)
  const res = await env.DB.prepare(
    "UPDATE qr_logins SET status = 'used' WHERE id = ? AND status = 'approved'"
  ).bind(row.id).run();

  if (!res.meta.changes) {
    return json({ status: "expired" });
  }

  const session = await issueSession(env, row.user_id, request);
  return json(
    { status: "approved", token: session.token, user: session.user },
    200,
    { "set-cookie": session.cookieHeader }
  );
}

// ---------- Router & Cron Handler ----------

export async function handleQrLogin(request, env) {
  const url = new URL(request.url);
  if (!url.pathname.startsWith("/api/qr/")) return null;

  const route = `${request.method} ${url.pathname}`;
  switch (route) {
    case "POST /api/qr/generate": return generate(request, env);
    case "GET /api/qr/info":      return info(request, env);
    case "POST /api/qr/approve":  return approve(request, env);
    case "POST /api/qr/poll":     return poll(request, env);
    default: return json({ error: "not_found" }, 404);
  }
}

/** Hourly cron: deletes expired rows */
export async function cleanupQrLogins(env) {
  const oneHourAgo = Date.now() - 3_600_000;
  await env.DB.prepare("DELETE FROM qr_logins WHERE expires_at < ?").bind(oneHourAgo).run().catch(() => {});
}
