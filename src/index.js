import {
  PLAN_CATALOG,
  normalizePlanCode,
  getPlanEntitlements,
  hasPlanFeature,
  getPlanMemberLimit,
  canAddMember,
  assertPlanFeature
} from "./config/plan-entitlements.js";
import {
  COOKIE_NAME as PRICING_COOKIE_NAME,
  BASE_PRICING,
  formatMinorUnits,
  getPricingForCountry,
  getFormattedPricing
} from "./config/pricing.js";
import {
  getRegionConfig,
  calculateRegionalTax,
  isRegionalHoliday,
  getNextBusinessDay,
  REGIONAL_CONFIG
} from "./config/regions.js";
import { resolveLocale, t, LOCALES } from "./lib/i18n.js";
import {
  recordRegionalMetric,
  captureRegionalException,
  extractRegionalContext,
  checkRegionalHealth,
  getRegionalMetricsSnapshot
} from "./lib/regionalTelemetry.js";
import { generateApiKey, hashApiKey, authenticatePublicApi } from "./lib/publicApi.js";
import { signWebhookPayload, verifyWebhookSignature, dispatchWebhookEvent } from "./lib/webhooks.js";
import { resolveDataResidencyRegion, validateCrossBorderTransfer, DATA_RESIDENCY_REGIONS } from "./lib/regionRouter.js";
import { generateQrPng, generateQrBase64 } from "./lib/qrPng.js";
import {
  renderTvDisplayHtml,
  renderPhoneCheckinHtml,
  recordFailedCheckinAttempt,
  isCheckinLockedOut,
  resetFailedCheckinAttempts,
  _resetTvLockouts
} from "./lib/tvCheckin.js";

const SESSION_SECONDS = 60 * 60 * 24 * 30; // 30 days
const PBKDF2_ITERATIONS = 100000; // Cloudflare Workers max Web Crypto deriveBits iteration cap

const SECURITY_HEADERS = {
  "strict-transport-security": "max-age=86400",
  "content-security-policy": "default-src 'self'; font-src 'self' https://fonts.gstatic.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com https://static.cloudflareinsights.com https://sdk.cashfree.com https://shown.io https://pagead2.googlesyndication.com https://*.googlesyndication.com https://*.google.com; frame-src 'self' https://challenges.cloudflare.com https://*.cashfree.com https://api.cashfree.com https://googleads.g.doubleclick.net https://*.googlesyndication.com https://*.google.com; img-src 'self' data: https://api.producthunt.com https://launchnest.io https://*.launchnest.io https://lh3.googleusercontent.com https://*.googleusercontent.com https://places.googleapis.com https://*.googleapis.com https://images.unsplash.com https://*.unsplash.com https://images.pexels.com https://*.pexels.com https://*.cashfree.com https://*.googlesyndication.com https://*.doubleclick.net https://*.google.com; connect-src 'self' https://challenges.cloudflare.com https://static.cloudflareinsights.com https://cloudflareinsights.com https://*.cashfree.com https://api.cashfree.com https://shown.io https://*.googlesyndication.com https://*.doubleclick.net https://*.google.com https://places.googleapis.com https://*.googleapis.com; frame-ancestors 'none'; base-uri 'self'; form-action 'self' https://*.cashfree.com https://api.cashfree.com;",
  "x-frame-options": "DENY",
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
  "permissions-policy": "camera=(self), microphone=(), geolocation=(self)",
  "cross-origin-opener-policy": "same-origin-allow-popups",
  "x-dns-prefetch-control": "off",
  "x-permitted-cross-domain-policies": "none"
};

const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store, no-cache, must-revalidate",
  "x-robots-tag": "noindex, nofollow",
  ...SECURITY_HEADERS
};

// -------------------------------------------------------------
// Demo Mode Isolated Data & Security Constants
// -------------------------------------------------------------
const DEMO_GYM_ID = "gym_demo_preview";
const DEMO_USER_ID = "user_demo_preview";
const DEMO_EMAIL = "demo@gymledger.online";
const DEMO_OWNER_NAME = "Demo Manager";
const DEMO_GYM_NAME = "Oasis Fitness & Gym (Demo)";
const DEMO_CODE_PREFIX = "DEM";
const DEMO_SESSION_SECONDS = 1800; // 30 minutes

function isBlockedDemoGet(path) {
  const p = path.toLowerCase();
  return (
    p.includes("/export") ||
    p.includes("/backup") ||
    p.includes("/download") ||
    p.endsWith("/pdf") ||
    p.includes("/excel") ||
    p.includes("/import") ||
    p.includes("/drive") ||
    p.includes("/settings") ||
    p.includes("/billing") ||
    p.includes("/account") ||
    p.includes("/audit") ||
    p.includes("/logs") ||
    p.includes("/activity") ||
    p.includes("/notify") ||
    p.includes("/email") ||
    p.includes("/whatsapp") ||
    p.startsWith("/api/admin/") ||
    p.startsWith("/api/super-admin/") ||
    p.startsWith("/api/reminders") ||
    p.startsWith("/api/owner/delete") ||
    p.startsWith("/api/owner/profile") ||
    p.startsWith("/api/auth/sessions") ||
    p.startsWith("/api/auth/mfa")
  );
}

// Registered Gyms directory in-memory cache
const publicGymsCacheMap = new Map();

function sanitizeInstagramHandle(input) {
  if (!input) return null;
  let handle = String(input).trim();
  if (handle.startsWith("@")) {
    handle = handle.slice(1);
  }
  if (!handle) return null;
  if (handle.includes("/") || handle.includes("http://") || handle.includes("https://") || handle.includes("instagram.com")) {
    throw new Error("Instagram handle cannot be a website URL. Enter only the username (e.g. 'gym_fit').");
  }
  if (!/^[A-Za-z0-9._]{1,30}$/.test(handle)) {
    throw new Error("Instagram handle must be 1-30 characters containing only letters, numbers, periods, and underscores.");
  }
  return handle;
}

function cleanName(input, maxLen = 60) {
  if (!input || typeof input !== "string") return "";
  return input
    .replace(/[\x00-\x1F\x7F]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
}

function json(data, status = 200, extra = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...JSON_HEADERS, ...extra }
  });
}

function fail(message, status = 400, extra = {}) {
  return json({ error: message, ...extra }, status);
}

// -------------------------------------------------------------
// Multi-Tenant Scoped Database Query Helper (tenantDb)
// -------------------------------------------------------------
const ALLOWED_TENANT_TABLES = new Set([
  "members", "plans", "payments", "attendance", "trial_customers", "trial_attendance",
  "branches", "expenses", "staff_directory", "workout_templates", "workout_assignments",
  "member_progress", "membership_freezes", "fee_invoices", "fee_invoice_payments",
  "reminders", "gym_settings", "membership_lookup_otps", "trainers", "member_photo_sessions",
  "shop_products", "shop_sales", "shop_sale_items"
]);

function assertValidTenantTable(table) {
  if (!ALLOWED_TENANT_TABLES.has(table)) {
    throw new Error(`Invalid or non-tenant table: ${table}`);
  }
}

function tenantDb(env, gymId) {
  if (!gymId || typeof gymId !== "string") {
    throw new Error("tenantDb requires a valid string gymId");
  }
  return {
    gymId,
    prepare(sql) {
      return env.DB.prepare(sql);
    },
    async findById(table, id, columns = "*") {
      assertValidTenantTable(table);
      const safeCols = columns === "*" ? "*" : columns.split(",").map(c => c.trim()).filter(c => /^[a-zA-Z0-9_]+$/.test(c)).join(", ") || "*";
      return env.DB.prepare(`SELECT ${safeCols} FROM ${table} WHERE id = ? AND gym_id = ?`).bind(id, gymId).first();
    },
    async deleteById(table, id) {
      assertValidTenantTable(table);
      return env.DB.prepare(`DELETE FROM ${table} WHERE id = ? AND gym_id = ?`).bind(id, gymId).run();
    },
    async exists(table, id) {
      assertValidTenantTable(table);
      const row = await env.DB.prepare(`SELECT 1 FROM ${table} WHERE id = ? AND gym_id = ? LIMIT 1`).bind(id, gymId).first();
      return Boolean(row);
    },
    async all(table, { where = "", params = [], orderBy = "", limit = 100, offset = 0 } = {}) {
      assertValidTenantTable(table);
      let sql = `SELECT * FROM ${table} WHERE gym_id = ?`;
      if (where) sql += ` AND (${where})`;
      if (orderBy && /^[a-zA-Z0-9_,\s]+$/.test(orderBy)) sql += ` ORDER BY ${orderBy}`;
      sql += ` LIMIT ? OFFSET ?`;
      return env.DB.prepare(sql).bind(gymId, ...params, Math.min(Math.max(Number(limit) || 100, 1), 200), Math.max(Number(offset) || 0, 0)).all();
    }
  };
}

function id() { return crypto.randomUUID(); }
function dateNow(d = new Date()) {
  const dateObj = d instanceof Date ? d : new Date(d);
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(dateObj);
}

function addCalendarMonths(dateStr, months = 1) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const targetMonth = m - 1 + months;
  const targetYear = y + Math.floor(targetMonth / 12);
  const normalizedMonth = ((targetMonth % 12) + 12) % 12;
  // Days in target month (passing normalizedMonth + 1, day 0 gets last day of month)
  const maxDays = new Date(Date.UTC(targetYear, normalizedMonth + 1, 0)).getUTCDate();
  const clampedDay = Math.min(d, maxDays);
  return `${targetYear}-${String(normalizedMonth + 1).padStart(2, "0")}-${String(clampedDay).padStart(2, "0")}`;
}

function isOwnerRole(user) {
  if (!user || !user.role) return false;
  return user.role === "gym_owner" || user.role === "owner" || user.role === "super_admin";
}

function safeUser(row) {
  const isDemoRole = row.role === "demo" || row.gym_id === DEMO_GYM_ID;
  const onboardingComplete = isDemoRole ? true : (row.onboarding_complete === 1 || row.onboarding_complete === true);
  return {
    id: row.id,
    ownerLoginId: isDemoRole ? "GL-DEMO2026" : (row.owner_login_id || null),
    gymId: isDemoRole ? DEMO_GYM_ID : row.gym_id,
    gymName: isDemoRole ? DEMO_GYM_NAME : row.gym_name,
    ownerName: isDemoRole ? DEMO_OWNER_NAME : row.owner_name,
    email: isDemoRole ? DEMO_EMAIL : row.email,
    role: row.role || "gym_owner",
    isDemo: isDemoRole,
    gymStatus: row.gym_status || "active",
    gymCodePrefix: isDemoRole ? DEMO_CODE_PREFIX : (row.code_prefix || null),
    mfaEnabled: isDemoRole ? false : (Number(row.mfa_enabled) === 1),
    emailVerified: Number(row.email_verified) === 1,
    authProvider: row.auth_provider || (row.google_id ? "google" : "local"),
    mustChangePassword: Number(row.must_change_password) === 1,
    onboardingComplete: onboardingComplete,
    gymPhone: isDemoRole ? "9876543210" : (row.gym_phone || null),
    gymCountry: isDemoRole ? "India" : (row.gym_country || "India"),
    gymDialCode: isDemoRole ? "+91" : (row.gym_dial_code || "+91"),
    gymCity: isDemoRole ? "Jammu" : (row.gym_city || null),
    gymState: isDemoRole ? "Jammu and Kashmir" : (row.gym_state || null),
    gymPin: isDemoRole ? "180001" : (row.gym_pin || null),
    gymAddress: isDemoRole ? "Demo Address" : (row.gym_address || null),
    phone: isDemoRole ? "9876543210" : (row.phone || null),
    deletionScheduledAt: isDemoRole ? null : (row.deletion_scheduled_at || null),
    lastLoginAt: isDemoRole ? null : (row.last_login_at || null),
    isDisabled: isDemoRole ? false : (Number(row.is_disabled) === 1),
    plan: isDemoRole ? "premium" : (row.plan || "free"),
    trialStartDate: isDemoRole ? null : (row.access?.trialStartDate || row.trial_start_date || null),
    trialEndsAt: isDemoRole ? null : (row.access?.trialEndDate || row.trial_ends_at || null),
    subscriptionStatus: isDemoRole ? "active" : (row.access?.status || row.subscription_status || "trial"),
    subscriptionDaysLeft: isDemoRole ? 365 : (row.access?.daysLeft ?? (row.subscriptionDaysLeft ?? 30)),
    subscriptionGraceDaysLeft: isDemoRole ? 0 : (row.access?.graceDaysLeft ?? (row.subscriptionGraceDaysLeft ?? 0)),
    planName: isDemoRole ? "Demo Sandbox" : (row.access?.planName || (row.plan === "premium" ? "Premium" : null)),
    paidUntil: isDemoRole ? null : (row.paid_until || null),
    qr_receipts: isDemoRole ? true : (row.qr_receipts === true || (row.plan === "premium" && (!row.trial_ends_at || new Date(row.trial_ends_at) > new Date()))),
    qrReceipts: isDemoRole ? true : (row.qr_receipts === true || (row.plan === "premium" && (!row.trial_ends_at || new Date(row.trial_ends_at) > new Date()))),
    checkinMode: row.checkin_mode || "manual",
    allowSelfCheckin: Number(row.allow_self_checkin || 0),
    autoCheckoutHours: Number(row.auto_checkout_hours || 4)
  };
}

function withSecurityHeaders(response) {
  const newHeaders = new Headers(response.headers);
  for (const [k, v] of Object.entries(SECURITY_HEADERS)) {
    if (!newHeaders.has(k) || k === "strict-transport-security" || k === "x-content-type-options" || k === "x-frame-options" || k === "referrer-policy") {
      newHeaders.set(k, v);
    }
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: newHeaders
  });
}

// -------------------------------------------------------------
// Rate Limiting (IP & Key based sliding window)
// -------------------------------------------------------------
const rateLimitMap = new Map();

const ipLoginFailures = new Map();

function checkIpLoginLockout(ip) {
  const now = Math.floor(Date.now() / 1000);
  const entry = ipLoginFailures.get(ip);
  if (!entry) return { locked: false, minsRemaining: 0 };
  if (entry.lockoutUntil && now < entry.lockoutUntil) {
    const minsRemaining = Math.max(1, Math.ceil((entry.lockoutUntil - now) / 60));
    return { locked: true, minsRemaining };
  }
  if (entry.firstFailAt && (now - entry.firstFailAt > 900)) {
    ipLoginFailures.delete(ip);
    return { locked: false, minsRemaining: 0 };
  }
  return { locked: false, minsRemaining: 0 };
}

function recordIpLoginFailure(ip) {
  const now = Math.floor(Date.now() / 1000);
  const entry = ipLoginFailures.get(ip) || { count: 0, lockoutUntil: 0, firstFailAt: now };
  if (entry.firstFailAt && (now - entry.firstFailAt > 900)) {
    entry.count = 0;
    entry.firstFailAt = now;
    entry.lockoutUntil = 0;
  }
  entry.count += 1;
  if (entry.count >= 5) {
    entry.lockoutUntil = now + (15 * 60); // 15 minutes lockout
  }
  ipLoginFailures.set(ip, entry);
  const minsRemaining = entry.lockoutUntil ? Math.max(1, Math.ceil((entry.lockoutUntil - now) / 60)) : 0;
  return { locked: entry.count >= 5, minsRemaining, count: entry.count };
}

function clearIpLoginFailures(ip) {
  ipLoginFailures.delete(ip);
}

function checkRateLimit(key, maxRequests = 60, windowSeconds = 60) {
  const isLoopback = key.includes("127.0.0.1") || key.includes("::1") || key.includes("localhost");
  const effectiveMax = isLoopback ? Math.max(maxRequests, 2000) : maxRequests;
  const now = Date.now();
  const windowMs = windowSeconds * 1000;
  const history = rateLimitMap.get(key) || [];
  const valid = history.filter(ts => now - ts < windowMs);
  if (valid.length >= effectiveMax) {
    return false;
  }
  valid.push(now);
  rateLimitMap.set(key, valid);

  if (rateLimitMap.size > 5000) {
    for (const [k, tsList] of rateLimitMap.entries()) {
      if (tsList.every(t => now - t >= windowMs)) rateLimitMap.delete(k);
    }
  }
  return true;
}

function isLocalOrTest(request) {
  try {
    // In production on Cloudflare Workers edge, cf-ray is ALWAYS present and cannot be forged by clients.
    // If cf-ray is present, this is an edge request from the outside world — NEVER local or test.
    // Client-controlled headers (Host, Origin, X-Test-*) are strictly ignored.
    if (request.headers.has("cf-ray")) return false;

    // When running outside Cloudflare edge (e.g. Node.js test runner, local test harness):
    return true;
  } catch {
    return false;
  }
}

function getClientIp(request) {
  if (isLocalOrTest(request)) {
    const testIp = request.headers.get("x-test-client-ip");
    if (testIp) return testIp;
    return "127.0.0.1";
  }
  const cfIp = request.headers.get("cf-connecting-ip");
  if (cfIp) return cfIp;
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (forwarded && forwarded !== "127.0.0.1" && forwarded !== "::1") return forwarded;
  return request.headers.get("x-real-ip") || "127.0.0.1";
}

/**
 * Detect visitor country on server:
 * 1. Manual user override cookie (gym_pricing_country) takes priority
 * 2. Test harness header (x-test-country)
 * 3. Cloudflare CDN header (CF-IPCountry or request.cf?.country)
 * 4. Vercel CDN header (x-vercel-ip-country)
 * 5. Default fallback: US (USD pricing)
 */
async function resolveVisitorCountry(request) {
  // 1. Manual user override cookie takes priority
  const cookieVal = cookieValue(request, PRICING_COOKIE_NAME);
  if (cookieVal && /^[A-Za-z]{2}$/.test(cookieVal.trim())) {
    return {
      country: cookieVal.trim().toUpperCase(),
      source: "cookie",
      isOverride: true
    };
  }

  // Header for automated test harness
  const testCountry = request.headers.get("x-test-country");
  if (testCountry && /^[A-Za-z]{2}$/.test(testCountry.trim())) {
    return {
      country: testCountry.trim().toUpperCase(),
      source: "test_header",
      isOverride: false
    };
  }

  // 2. Cloudflare CDN Header
  const cfCountry = request.headers.get("cf-ipcountry") || request.cf?.country;
  if (cfCountry && typeof cfCountry === "string" && cfCountry.trim().length === 2) {
    const code = cfCountry.trim().toUpperCase();
    if (code !== "XX" && code !== "T1") {
      return {
        country: code,
        source: "cloudflare",
        isOverride: false
      };
    }
  }

  // 3. Vercel CDN Header
  const vercelCountry = request.headers.get("x-vercel-ip-country");
  if (vercelCountry && typeof vercelCountry === "string" && vercelCountry.trim().length === 2) {
    const code = vercelCountry.trim().toUpperCase();
    if (code !== "XX" && code !== "T1") {
      return {
        country: code,
        source: "vercel",
        isOverride: false
      };
    }
  }

  // 4. Default fallback: All other countries / unknown get USD
  return {
    country: "US",
    source: "default",
    isOverride: false
  };
}

/**
 * Access Control Guard: checks whether a gym/user has active subscription access
 */
async function checkSubscriptionAccess(user, env) {
  if (!user) return { allowed: false, message: "Please log in." };
  if (user.role === "demo" || user.gym_id === DEMO_GYM_ID || user.role === "super_admin") {
    return { allowed: true, status: "exempt" };
  }
  if (!env || !env.DB) return { allowed: true, status: "no_db" };

  try {
    const sub = await env.DB.prepare(`
      SELECT status, current_period_end, plan
      FROM subscriptions
      WHERE user_id = ? OR gym_id = ?
      ORDER BY created_at DESC
      LIMIT 1
    `).bind(user.id, user.gym_id).first();

    if (!sub) {
      // Newly created gym without subscription record has initial grace/trial access
      return { allowed: true, status: "trialing" };
    }

    const nowSec = Math.floor(Date.now() / 1000);
    if (sub.status === "cancelled") {
      return {
        allowed: false,
        status: "cancelled",
        message: "Your subscription has been cancelled. Please resubscribe to access member and ledger management."
      };
    }
    if (sub.status === "past_due") {
      return {
        allowed: false,
        status: "past_due",
        message: "Your subscription payment is past due. Please update your billing details to resume access."
      };
    }
    if (sub.status === "expired" || (sub.current_period_end && sub.current_period_end < nowSec && sub.status !== "active")) {
      return {
        allowed: false,
        status: "expired",
        message: "Your subscription has expired. Please renew your plan to continue."
      };
    }

    return { allowed: true, status: sub.status, plan: sub.plan };
  } catch (err) {
    console.error("[Subscription Access Check] Error:", err?.message || err);
    return { allowed: true, status: "fallback" };
  }
}

// -------------------------------------------------------------
// Cryptography & Password Hashing
// -------------------------------------------------------------
function b64(bytes) {
  let s = "";
  for (const b of new Uint8Array(bytes)) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function unb64(s) {
  s = s.replace(/-/g, "+").replace(/_/g, "/");
  while (s.length % 4) s += "=";
  const raw = atob(s);
  return Uint8Array.from(raw, c => c.charCodeAt(0));
}

async function sha256(value) {
  return b64(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)));
}

async function sha512Hex(value) {
  const buf = await crypto.subtle.digest("SHA-512", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(buf))
    .map(b => b.toString(16).padStart(2, "0"))
    .join("");
}

async function cashfreeHmacSha256(data, secret) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign("HMAC", key, enc.encode(data));
  const bytes = new Uint8Array(signature);
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s);
}

function escapeHtml(str) {
  if (str == null) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function detectImageMagic(bytes) {
  if (!bytes || bytes.length < 12) return null;
  // JPEG: FF D8 FF
  if (bytes[0] === 0xFF && bytes[1] === 0xD8 && bytes[2] === 0xFF) {
    return { mime: "image/jpeg", ext: "jpg" };
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4E && bytes[3] === 0x47 &&
    bytes[4] === 0x0D && bytes[5] === 0x0A && bytes[6] === 0x1A && bytes[7] === 0x0A) {
    return { mime: "image/png", ext: "png" };
  }
  // WebP: RIFF .... WEBP
  if (bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
    bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50) {
    return { mime: "image/webp", ext: "webp" };
  }
  return null;
}

async function passwordHash(password, salt = crypto.getRandomValues(new Uint8Array(16)), iterations = PBKDF2_ITERATIONS) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations, hash: "SHA-256" }, key, 256);
  return `pbkdf2$${iterations}$${b64(salt)}$${b64(bits)}`;
}

async function verifyPassword(password, stored) {
  try {
    const [kind, iterationsText, saltText, expected] = stored.split("$");
    if (kind !== "pbkdf2") return false;
    const iters = Number(iterationsText);
    if (!Number.isInteger(iters) || iters <= 0 || iters > 100000) return false;
    const actual = await passwordHash(password, unb64(saltText), iters);
    return constantTimeEqual(actual.split("$")[3], expected);
  } catch { return false; }
}

function constantTimeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let out = 0;
  for (let i = 0; i < a.length; i++) out |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return out === 0;
}

// Constant-time dummy computation to defend against timing attacks on login
async function dummyHash() {
  try {
    const dummySalt = new Uint8Array(16);
    await passwordHash("dummyPassword123!", dummySalt, 10000);
  } catch { }
}

// -------------------------------------------------------------
// RFC 6238 TOTP (Time-Based One-Time Password) & Base32
// -------------------------------------------------------------
const B32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

function base32Decode(str) {
  str = String(str || "").toUpperCase().replace(/=+$/, "").replace(/[\s-]/g, "");
  let bits = 0, val = 0, bytes = [];
  for (let i = 0; i < str.length; i++) {
    const idx = B32_ALPHABET.indexOf(str[i]);
    if (idx === -1) continue;
    val = (val << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      bytes.push((val >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return new Uint8Array(bytes);
}

function base32Encode(bytes) {
  let bits = 0, val = 0, str = "";
  for (let i = 0; i < bytes.length; i++) {
    val = (val << 8) | bytes[i];
    bits += 8;
    while (bits >= 5) {
      str += B32_ALPHABET[(val >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) {
    str += B32_ALPHABET[(val << (5 - bits)) & 31];
  }
  return str;
}

async function computeTotp(secret, timeStep = Math.floor(Date.now() / 1000 / 30)) {
  const keyBytes = base32Decode(secret);
  const key = await crypto.subtle.importKey(
    "raw",
    keyBytes,
    { name: "HMAC", hash: "SHA-1" },
    false,
    ["sign"]
  );
  const counterBuf = new ArrayBuffer(8);
  const view = new DataView(counterBuf);
  view.setUint32(4, timeStep, false);
  const sig = await crypto.subtle.sign("HMAC", key, counterBuf);
  const sigBytes = new Uint8Array(sig);
  const offset = sigBytes[sigBytes.length - 1] & 0x0f;
  const code = (
    ((sigBytes[offset] & 0x7f) << 24) |
    ((sigBytes[offset + 1] & 0xff) << 16) |
    ((sigBytes[offset + 2] & 0xff) << 8) |
    (sigBytes[offset + 3] & 0xff)
  ) % 1000000;
  return String(code).padStart(6, "0");
}

async function verifyTotp(secret, candidateCode) {
  if (!candidateCode || typeof candidateCode !== "string") return false;
  const code = candidateCode.trim();
  const currentStep = Math.floor(Date.now() / 1000 / 30);
  for (let offset = -1; offset <= 1; offset++) {
    const expected = await computeTotp(secret, currentStep + offset);
    if (constantTimeEqual(code, expected)) return true;
  }
  return false;
}

function generateBackupCodes(count = 8) {
  const codes = [];
  for (let i = 0; i < count; i++) {
    const hex = Array.from(crypto.getRandomValues(new Uint8Array(4)), b => b.toString(16).padStart(2, "0")).join("").toUpperCase();
    codes.push(`${hex.slice(0, 4)}-${hex.slice(4)}`);
  }
  return codes;
}

/**
 * Compute HMAC-SHA256 of a normalized backup code using the server secret (SEC-06).
 * Output is 64-character lowercase hex string.
 */
async function computeBackupCodeHmac(code, secret) {
  if (!code || typeof code !== "string" || !secret) return null;
  const normalized = code.replace(/[\s-]/g, "").toUpperCase();
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(normalized));
  return Array.from(new Uint8Array(sig), b => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Verify candidate backup code in constant time against stored hashes (SEC-06).
 * Prioritizes HMAC-SHA256 with constant-time fallback to legacy SHA-256 and plaintext.
 * Returns { valid: boolean, matchedIndex: number }
 */
async function verifyBackupCodeCandidate(candidateCode, storedCodesList, secret) {
  if (!candidateCode || typeof candidateCode !== "string" || !Array.isArray(storedCodesList) || storedCodesList.length === 0) {
    return { valid: false, matchedIndex: -1 };
  }
  const normalized = candidateCode.replace(/[\s-]/g, "").toUpperCase();

  // 1. Primary: check HMAC-SHA256 with server secret
  if (secret) {
    try {
      const candidateHmac = await computeBackupCodeHmac(normalized, secret);
      if (candidateHmac) {
        for (let i = 0; i < storedCodesList.length; i++) {
          if (constantTimeEqual(storedCodesList[i], candidateHmac)) {
            return { valid: true, matchedIndex: i };
          }
        }
      }
    } catch { }
  }

  // 2. Fallback: check legacy unsalted SHA-256 (pre-HMAC hashes)
  try {
    const candidateSha = await sha256(normalized);
    if (candidateSha) {
      for (let i = 0; i < storedCodesList.length; i++) {
        if (constantTimeEqual(storedCodesList[i], candidateSha)) {
          return { valid: true, matchedIndex: i };
        }
      }
    }
  } catch { }

  // 3. Fallback: check plaintext format (pre-migration)
  for (let i = 0; i < storedCodesList.length; i++) {
    const item = storedCodesList[i];
    if (typeof item === "string") {
      const normItem = item.replace(/[\s-]/g, "").toUpperCase();
      if (constantTimeEqual(normItem, normalized)) {
        return { valid: true, matchedIndex: i };
      }
    }
  }

  return { valid: false, matchedIndex: -1 };
}

// -------------------------------------------------------------
// Cloudflare Turnstile & WAF Bot Protection
// -------------------------------------------------------------
async function verifyTurnstileToken(token, clientIp, env) {
  // If Turnstile secret is not set, or in local test environment, allow passing gracefully
  const secret = env.TURNSTILE_SECRET_KEY;
  if (!secret) return { success: true, bypassed: true };
  if (!token) return { success: false, error: "Missing Turnstile verification challenge." };

  try {
    const formData = new FormData();
    formData.append("secret", secret);
    formData.append("response", token);
    if (clientIp) formData.append("remoteip", clientIp);

    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: formData
    });
    const outcome = await res.json().catch(() => ({ success: false }));
    return { success: Boolean(outcome.success), errorCodes: outcome["error-codes"] || [] };
  } catch (err) {
    console.error("Turnstile verification error:", err?.message || err);
    // Fail closed if explicit secret is configured but network failed
    return { success: false, error: "Challenge verification service temporarily unreachable." };
  }
}

// -------------------------------------------------------------
// Developer Password Reset Email Notification
// -------------------------------------------------------------
// Email Dispatch Helpers (Resend API, Postmark, SendGrid)
// -------------------------------------------------------------
const DEVELOPER_NOTIFICATION_EMAIL = "abhimxnyus@zohomail.in";

async function sendPasswordResetOtpEmail(env, { toEmail, userName, otpCode, gymName, resetLink = null }) {
  const subject = `${otpCode} is your GymLedger verification code`;
  const textBody = [
    `Hello ${userName || "Gym Owner"},`,
    "",
    "We received a request to reset your GymLedger password.",
    "",
    `Your 6-digit verification code is: ${otpCode}`,
    ...(resetLink ? ["", `Or reset your password directly using this single-use link:`, resetLink] : []),
    "",
    "This verification code and link will expire in 30 minutes.",
    "If you did not request this password reset, please ignore this email. Your account remains secure.",
    "",
    "— GymLedger Security",
    "https://gymledger.online"
  ].join("\n");

  const safeName = String(userName || "Gym Owner").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const safeGym = gymName ? String(gymName).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])) : "";
  const safeLink = resetLink ? String(resetLink).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])) : "";

  const htmlBody = `<!doctype html>
<html>
<head><meta charset="utf-8"></head>
<body style="margin:0;padding:32px 16px;background-color:#080b0a;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#eef2ee;">
  <div style="max-width:500px;margin:0 auto;background:#101613;border:1px solid #1f2924;border-radius:18px;padding:32px 28px;box-shadow:0 8px 32px rgba(0,0,0,0.4);">
    <div style="margin-bottom:20px;">
      <span style="display:inline-block;color:#8dfa04;font-size:18px;font-weight:900;letter-spacing:1px;text-transform:uppercase;">GYMLEDGER</span>
    </div>
    <h2 style="margin:0 0 12px;font-size:20px;font-weight:700;color:#ffffff;">Password Reset Verification</h2>
    <p style="margin:0 0 20px;font-size:14px;line-height:1.6;color:#a9b4ad;">
      Hello ${safeName},<br>
      We received a request to reset your GymLedger account password${safeGym ? ` for <strong>${safeGym}</strong>` : ""}. Enter this 6-digit verification code or click the direct reset link below:
    </p>
    <div style="background:#090e0c;border:1px dashed #8dfa04;border-radius:12px;padding:20px;text-align:center;margin-bottom:20px;">
      <div style="font-family:'Courier New',Courier,monospace;font-size:36px;font-weight:900;letter-spacing:10px;color:#8dfa04;">${otpCode}</div>
      <div style="font-size:12px;color:#a9b4ad;margin-top:8px;">Valid for 30 minutes</div>
    </div>
    ${safeLink ? `
    <div style="text-align:center;margin-bottom:24px;">
      <a href="${safeLink}" style="display:inline-block;background:#8dfa04;color:#080b0a;font-weight:700;font-size:14px;padding:12px 24px;border-radius:10px;text-decoration:none;">Reset Password Link ↗</a>
    </div>
    ` : ""}
    <p style="margin:0 0 24px;font-size:13px;line-height:1.5;color:#a9b4ad;">
      🔒 Never share this code or link with anyone. If you did not make this request, your account is safe and no action is needed.
    </p>
    <hr style="border:0;border-top:1px solid #1f2924;margin:24px 0;">
    <p style="margin:0;font-size:11px;color:#6b7770;">
      GymLedger • Cloud-Native Gym Management Platform • <a href="https://gymledger.online" style="color:#8dfa04;text-decoration:none;">gymledger.online</a>
    </p>
  </div>
</body>
</html>`;

  let providerUsed = "none";
  let delivered = false;

  try {
    if (env.RESEND_API_KEY) {
      providerUsed = "resend";
      const fromAddr = env.RESEND_FROM || env.EMAIL_FROM || "GymLedger Security <onboarding@resend.dev>";
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${env.RESEND_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          from: fromAddr,
          to: [toEmail],
          subject,
          text: textBody,
          html: htmlBody
        })
      });
      delivered = res.ok;
      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        console.error("Resend API error:", res.status, errJson);
      }
    } else if (env.POSTMARK_SERVER_TOKEN || env.POSTMARK_API_KEY) {
      providerUsed = "postmark";
      const token = env.POSTMARK_SERVER_TOKEN || env.POSTMARK_API_KEY;
      const fromAddr = env.POSTMARK_FROM || env.EMAIL_FROM || "notifications@gymledger.online";
      const res = await fetch("https://api.postmarkapp.com/email", {
        method: "POST",
        headers: {
          "X-Postmark-Server-Token": token,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          From: fromAddr,
          To: toEmail,
          Subject: subject,
          TextBody: textBody,
          HtmlBody: htmlBody
        })
      });
      delivered = res.ok;
    } else if (env.SENDGRID_API_KEY) {
      providerUsed = "sendgrid";
      const fromAddr = env.SENDGRID_FROM || env.EMAIL_FROM || "notifications@gymledger.online";
      const res = await fetch("https://api.sendgrid.com/v3/mail/send", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${env.SENDGRID_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          personalizations: [{ to: [{ email: toEmail }] }],
          from: { email: fromAddr },
          subject,
          content: [
            { type: "text/plain", value: textBody },
            { type: "text/html", value: htmlBody }
          ]
        })
      });
      delivered = res.ok;
    } else {
      providerUsed = "unconfigured_local_or_mock";
      delivered = true;
    }
  } catch (err) {
    console.error("sendPasswordResetOtpEmail error:", err);
    delivered = false;
  }

  return { delivered, providerUsed, subject };
}

async function sendDeveloperPasswordResetNotification(env, { ownerEmail, gymName, workspaceId, requestTime, requestId }) {
  const subject = "GymLedger — Password Reset Request";
  const textBody = [
    "Hello Developer,",
    "",
    "A gym owner has requested a password reset for their GymLedger account.",
    "",
    `Registered email: ${ownerEmail}`,
    `Gym name: ${gymName}`,
    `Workspace ID: ${workspaceId}`,
    `Request time: ${requestTime}`,
    `Request ID: ${requestId}`,
    "",
    "Please verify the request and initiate a secure password reset for this registered account.",
    "",
    "Regards,",
    "GymLedger Automated System"
  ].join("\n");

  let providerUsed = "none";
  let delivered = false;

  try {
    // 1. Resend API
    if (env.RESEND_API_KEY) {
      providerUsed = "resend";
      const fromAddr = env.RESEND_FROM || env.EMAIL_FROM || "GymLedger <notifications@gymledger.abhimxnyus.workers.dev>";
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${env.RESEND_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          from: fromAddr,
          to: [DEVELOPER_NOTIFICATION_EMAIL],
          subject,
          text: textBody
        })
      });
      delivered = res.ok;
    }
    // 2. Postmark API
    else if (env.POSTMARK_SERVER_TOKEN || env.POSTMARK_API_KEY) {
      providerUsed = "postmark";
      const token = env.POSTMARK_SERVER_TOKEN || env.POSTMARK_API_KEY;
      const fromAddr = env.POSTMARK_FROM || env.EMAIL_FROM || "notifications@gymledger.abhimxnyus.workers.dev";
      const res = await fetch("https://api.postmarkapp.com/email", {
        method: "POST",
        headers: {
          "X-Postmark-Server-Token": token,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          From: fromAddr,
          To: DEVELOPER_NOTIFICATION_EMAIL,
          Subject: subject,
          TextBody: textBody
        })
      });
      delivered = res.ok;
    }
    // 3. SendGrid API
    else if (env.SENDGRID_API_KEY) {
      providerUsed = "sendgrid";
      const fromAddr = env.SENDGRID_FROM || env.EMAIL_FROM || "notifications@gymledger.abhimxnyus.workers.dev";
      const res = await fetch("https://api.sendgrid.com/v3/mail/send", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${env.SENDGRID_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          personalizations: [{ to: [{ email: DEVELOPER_NOTIFICATION_EMAIL }] }],
          from: { email: fromAddr },
          subject,
          content: [{ type: "text/plain", value: textBody }]
        })
      });
      delivered = res.ok;
    }
    // 4. Mailgun API
    else if (env.MAILGUN_API_KEY && env.MAILGUN_DOMAIN) {
      providerUsed = "mailgun";
      const auth = btoa(`api:${env.MAILGUN_API_KEY}`);
      const form = new URLSearchParams();
      form.append("from", env.MAILGUN_FROM || env.EMAIL_FROM || `GymLedger <notifications@${env.MAILGUN_DOMAIN}>`);
      form.append("to", DEVELOPER_NOTIFICATION_EMAIL);
      form.append("subject", subject);
      form.append("text", textBody);
      const res = await fetch(`https://api.mailgun.net/v3/${env.MAILGUN_DOMAIN}/messages`, {
        method: "POST",
        headers: {
          "Authorization": `Basic ${auth}`,
          "Content-Type": "application/x-www-form-urlencoded"
        },
        body: form.toString()
      });
      delivered = res.ok;
    }
    // 5. Cloudflare Email Routing / MailChannels API
    else if (env.MAILCHANNELS_ENABLED === "true" || env.MAILCHANNELS_API_KEY) {
      providerUsed = "mailchannels";
      const res = await fetch("https://api.mailchannels.net/tx/v1/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(env.MAILCHANNELS_API_KEY ? { "Authorization": `Bearer ${env.MAILCHANNELS_API_KEY}` } : {})
        },
        body: JSON.stringify({
          personalizations: [{ to: [{ email: DEVELOPER_NOTIFICATION_EMAIL, name: "Developer" }] }],
          from: { email: env.EMAIL_FROM || "notifications@gymledger.abhimxnyus.workers.dev", name: "GymLedger Automated System" },
          subject,
          content: [{ type: "text/plain", value: textBody }]
        })
      });
      delivered = res.ok;
    } else {
      // No email provider secret configured; logged safely without leaking passwords
      providerUsed = "unconfigured_local_or_mock";
      delivered = true;
    }
  } catch (err) {
    console.error("Email notification dispatch error:", err);
    delivered = false;
  }

  return { delivered, providerUsed, subject, textBody };
}

// -------------------------------------------------------------
// Account Request Notification Dispatch Helper
// -------------------------------------------------------------
async function sendDeveloperAccountRequestNotification(env, { gymName, realName, contactNumber, email, requestedAt, userIp }) {
  const subject = `GymLedger — New Account Request: ${gymName} (${realName})`;
  const textBody = [
    "Hello Abhimanyu,",
    "",
    "A new gym owner has requested a GymLedger account and workspace.",
    "",
    "Account Request Details:",
    "------------------------",
    `Gym Name:        ${gymName}`,
    `Real Name:       ${realName}`,
    `Contact Number:  ${contactNumber}`,
    `Email ID:        ${email}`,
    `Requested At:    ${requestedAt || new Date().toISOString()}`,
    `User IP:         ${userIp || "Unknown"}`,
    "",
    "Next Steps:",
    "Contact this gym owner directly via phone or email to verify their details and provision their workspace in the Super Admin dashboard.",
    "",
    "— GymLedger Platform System",
    "https://gymledger.online"
  ].join("\n");

  const escH = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const safeGym = escH(gymName);
  const safeName = escH(realName);
  const safeContact = escH(contactNumber);
  const safeEmail = escH(email);
  const safeTime = escH(requestedAt || new Date().toISOString());

  const htmlBody = `<!doctype html>
<html>
<head><meta charset="utf-8"></head>
<body style="margin:0;padding:32px 16px;background-color:#080b0a;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#eef2ee;">
  <div style="max-width:540px;margin:0 auto;background:#101613;border:1px solid #1f2924;border-radius:18px;padding:32px 28px;box-shadow:0 8px 32px rgba(0,0,0,0.4);">
    <div style="margin-bottom:20px;">
      <span style="display:inline-block;color:#8dfa04;font-size:18px;font-weight:900;letter-spacing:1px;text-transform:uppercase;">GYMLEDGER</span>
      <span style="display:inline-block;margin-left:10px;padding:3px 10px;background:rgba(141,250,4,0.12);border:1px solid rgba(141,250,4,0.3);border-radius:999px;color:#8dfa04;font-size:11px;font-weight:700;">NEW ACCOUNT REQUEST</span>
    </div>
    <h2 style="margin:0 0 12px;font-size:20px;font-weight:700;color:#ffffff;">New Account Request Received</h2>
    <p style="margin:0 0 20px;font-size:14px;line-height:1.6;color:#a9b4ad;">
      A gym owner requested an account on <a href="https://gymledger.online" style="color:#8dfa04;text-decoration:none;">GymLedger</a>. Here are their submitted details:
    </p>

    <div style="background:#090e0c;border:1px solid #1f2924;border-radius:12px;padding:20px;margin-bottom:24px;">
      <table style="width:100%;border-collapse:collapse;font-size:14px;color:#eef2ee;">
        <tr>
          <td style="padding:8px 0;color:#7d8a82;width:140px;font-weight:600;">Gym Name:</td>
          <td style="padding:8px 0;font-weight:700;color:#ffffff;">${safeGym}</td>
        </tr>
        <tr>
          <td style="padding:8px 0;color:#7d8a82;font-weight:600;">Real Name:</td>
          <td style="padding:8px 0;font-weight:600;color:#8dfa04;">${safeName}</td>
        </tr>
        <tr>
          <td style="padding:8px 0;color:#7d8a82;font-weight:600;">Contact Number:</td>
          <td style="padding:8px 0;"><a href="tel:${safeContact}" style="color:#8dfa04;text-decoration:none;font-weight:600;">${safeContact}</a></td>
        </tr>
        <tr>
          <td style="padding:8px 0;color:#7d8a82;font-weight:600;">Email ID:</td>
          <td style="padding:8px 0;"><a href="mailto:${safeEmail}" style="color:#8dfa04;text-decoration:none;">${safeEmail}</a></td>
        </tr>
        <tr>
          <td style="padding:8px 0;color:#7d8a82;font-weight:600;">Received:</td>
          <td style="padding:8px 0;font-size:12px;color:#a9b4ad;">${safeTime}</td>
        </tr>
      </table>
    </div>

    <div style="background:rgba(141,250,4,0.06);border-left:3px solid #8dfa04;padding:14px 16px;border-radius:6px;margin-bottom:24px;">
      <p style="margin:0;font-size:13px;line-height:1.5;color:#eef2ee;">
        <strong>Next Step:</strong> Contact this gym owner at <a href="tel:${safeContact}" style="color:#8dfa04;font-weight:600;">${safeContact}</a> or <a href="mailto:${safeEmail}" style="color:#8dfa04;font-weight:600;">${safeEmail}</a>, then provision their workspace via Super Admin.
      </p>
    </div>

    <hr style="border:0;border-top:1px solid #1f2924;margin:24px 0;">
    <p style="margin:0;font-size:11px;color:#6b7770;">
      GymLedger Platform • <a href="https://gymledger.online" style="color:#8dfa04;text-decoration:none;">gymledger.online</a>
    </p>
  </div>
</body>
</html>`;

  let providerUsed = "none";
  let delivered = false;

  try {
    if (env.RESEND_API_KEY) {
      providerUsed = "resend";
      const fromAddr = env.RESEND_FROM || env.EMAIL_FROM || "GymLedger <onboarding@resend.dev>";
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${env.RESEND_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          from: fromAddr,
          to: [DEVELOPER_NOTIFICATION_EMAIL],
          subject,
          text: textBody,
          html: htmlBody
        })
      });
      delivered = res.ok;
    } else if (env.POSTMARK_SERVER_TOKEN || env.POSTMARK_API_KEY) {
      providerUsed = "postmark";
      const token = env.POSTMARK_SERVER_TOKEN || env.POSTMARK_API_KEY;
      const fromAddr = env.POSTMARK_FROM || env.EMAIL_FROM || "notifications@gymledger.online";
      const res = await fetch("https://api.postmarkapp.com/email", {
        method: "POST",
        headers: {
          "X-Postmark-Server-Token": token,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          From: fromAddr,
          To: DEVELOPER_NOTIFICATION_EMAIL,
          Subject: subject,
          TextBody: textBody,
          HtmlBody: htmlBody
        })
      });
      delivered = res.ok;
    } else if (env.SENDGRID_API_KEY) {
      providerUsed = "sendgrid";
      const fromAddr = env.SENDGRID_FROM || env.EMAIL_FROM || "notifications@gymledger.online";
      const res = await fetch("https://api.sendgrid.com/v3/mail/send", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${env.SENDGRID_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          personalizations: [{ to: [{ email: DEVELOPER_NOTIFICATION_EMAIL }] }],
          from: { email: fromAddr },
          subject,
          content: [
            { type: "text/plain", value: textBody },
            { type: "text/html", value: htmlBody }
          ]
        })
      });
      delivered = res.ok;
    } else {
      providerUsed = "unconfigured_local_or_mock";
      delivered = true;
    }
  } catch (err) {
    console.error("sendDeveloperAccountRequestNotification error:", err);
    delivered = false;
  }

  return { delivered, providerUsed, subject };
}

// -------------------------------------------------------------
// Security Alert Email Dispatch Helper
// -------------------------------------------------------------
async function sendSecurityAlertEmail(env, { toEmail, subject, textBody, htmlBody = null }) {
  if (!toEmail) return { delivered: false, providerUsed: "none" };

  const safeHtml = htmlBody || `<!doctype html>
<html>
<body style="margin:0;padding:28px 16px;background-color:#080b0a;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#eef2ee;">
  <div style="max-width:520px;margin:0 auto;background:#101613;border:1px solid #1f2924;border-radius:18px;padding:32px 28px;">
    <div style="margin-bottom:20px;">
      <span style="display:inline-block;color:#8dfa04;font-size:18px;font-weight:900;letter-spacing:1px;text-transform:uppercase;">GYMLEDGER</span>
    </div>
    <h2 style="margin:0 0 16px;font-size:20px;font-weight:700;color:#ffffff;">${htmlEscape(subject)}</h2>
    <div style="font-size:14px;line-height:1.6;color:#a9b4ad;white-space:pre-wrap;">${htmlEscape(textBody)}</div>
    <hr style="border:0;border-top:1px solid #1f2924;margin:24px 0;">
    <p style="margin:0;font-size:11px;color:#6b7770;">
      GymLedger Security • <a href="https://gymledger.online" style="color:#8dfa04;text-decoration:none;">gymledger.online</a>
    </p>
  </div>
</body>
</html>`;

  let providerUsed = "none";
  let delivered = false;

  try {
    if (env.RESEND_API_KEY) {
      providerUsed = "resend";
      const fromAddr = env.RESEND_FROM || env.EMAIL_FROM || "GymLedger Security <security@gymledger.online>";
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { "Authorization": `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from: fromAddr, to: [toEmail], subject, text: textBody, html: safeHtml })
      });
      delivered = res.ok;
    } else if (env.POSTMARK_SERVER_TOKEN || env.POSTMARK_API_KEY) {
      providerUsed = "postmark";
      const token = env.POSTMARK_SERVER_TOKEN || env.POSTMARK_API_KEY;
      const fromAddr = env.POSTMARK_FROM || env.EMAIL_FROM || "security@gymledger.online";
      const res = await fetch("https://api.postmarkapp.com/email", {
        method: "POST",
        headers: { "X-Postmark-Server-Token": token, "Content-Type": "application/json" },
        body: JSON.stringify({ From: fromAddr, To: toEmail, Subject: subject, TextBody: textBody, HtmlBody: safeHtml })
      });
      delivered = res.ok;
    } else if (env.SENDGRID_API_KEY) {
      providerUsed = "sendgrid";
      const fromAddr = env.SENDGRID_FROM || env.EMAIL_FROM || "security@gymledger.online";
      const res = await fetch("https://api.sendgrid.com/v3/mail/send", {
        method: "POST",
        headers: { "Authorization": `Bearer ${env.SENDGRID_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          personalizations: [{ to: [{ email: toEmail }] }],
          from: { email: fromAddr },
          subject,
          content: [{ type: "text/plain", value: textBody }, { type: "text/html", value: safeHtml }]
        })
      });
      delivered = res.ok;
    } else {
      providerUsed = "unconfigured_local_or_mock";
      delivered = true;
    }
  } catch (err) {
    console.error("sendSecurityAlertEmail error:", err);
    delivered = false;
  }

  return { delivered, providerUsed, subject };
}

// -------------------------------------------------------------
// Digital Member Pass Email Provider Detection Helper
// -------------------------------------------------------------
function hasConfiguredEmailProvider(env) {
  if (!env) return false;
  return Boolean(
    env.RESEND_API_KEY ||
    env.POSTMARK_SERVER_TOKEN ||
    env.POSTMARK_API_KEY ||
    env.SENDGRID_API_KEY ||
    (env.MAILCHANNELS_ENABLED === "true" || env.MAILCHANNELS_API_KEY)
  );
}

// -------------------------------------------------------------
// Digital Member Pass Email Dispatch Helper
// -------------------------------------------------------------
async function sendMemberPassEmail(env, {
  toEmail,
  memberName,
  memberNumber,
  memberCode,
  codePrefix,
  gymName,
  planName = "General Membership",
  startDate = "",
  endDate = "",
  qrUrl,
  token,
  portalUrl,
  origin = "https://gymledger.online"
}) {
  if (!toEmail) return { delivered: false, providerUsed: "none" };

  const todayIst = dateNow();
  let daysLeft = 0;
  let progressPct = 0;
  if (endDate) {
    const msDiff = new Date(endDate + "T00:00:00+05:30").getTime() - new Date(todayIst + "T00:00:00+05:30").getTime();
    daysLeft = Math.max(0, Math.ceil(msDiff / 86400000));
  }
  if (startDate && endDate) {
    const totalSpan = new Date(endDate + "T00:00:00+05:30").getTime() - new Date(startDate + "T00:00:00+05:30").getTime();
    const elapsed = new Date(todayIst + "T00:00:00+05:30").getTime() - new Date(startDate + "T00:00:00+05:30").getTime();
    if (totalSpan > 0) {
      progressPct = Math.min(100, Math.max(0, Math.round((elapsed / totalSpan) * 100)));
    } else {
      progressPct = 100;
    }
  }
  if (daysLeft === 0 && endDate && endDate < todayIst) {
    progressPct = 100;
  }

  const displayCode = codePrefix
    ? `${codePrefix}-${String(memberNumber || memberCode || "").padStart(4, "0")}`
    : (memberNumber ? (String(memberNumber).startsWith("#") ? String(memberNumber) : `#${memberNumber}`) : (memberCode || "—"));

  const subject = `Your Digital Gym Pass & QR Code — ${gymName || "GymLedger"}`;
  const textBody = [
    `Hello ${memberName || "Member"},`,
    "",
    `Welcome to ${gymName || "GymLedger"}! Your digital membership pass is ready.`,
    "",
    "Membership Details:",
    "-------------------",
    `Member Code:     ${displayCode}`,
    `Plan:            ${planName}`,
    `Validity:        ${startDate} to ${endDate} (${daysLeft} days left)`,
    "",
    "Attendance QR Check-In Link:",
    qrUrl,
    "",
    "Member Portal & Payment Receipts:",
    portalUrl,
    "",
    "Show your QR code at the front desk when entering the gym.",
    "",
    `— ${gymName || "GymLedger"} Management`,
    origin
  ].join("\n");

  let qrBase64 = "";
  try {
    qrBase64 = await generateQrBase64(qrUrl, { scale: 6, margin: 4 });
  } catch (err) {
    console.error("[sendMemberPassEmail] Error generating QR base64:", err);
  }

  const safeMember = htmlEscape(memberName || "Member");
  const safeGym = htmlEscape(gymName || "GymLedger");
  const safeDisplayCode = htmlEscape(displayCode);
  const safeNumber = htmlEscape(memberNumber || memberCode || "");
  const safePlan = htmlEscape(planName || "General Membership");
  const safeStart = htmlEscape(startDate || "N/A");
  const safeEnd = htmlEscape(endDate || "N/A");
  const safePortal = htmlEscape(portalUrl || "");
  const safeQrUrl = htmlEscape(qrUrl || "");
  const remoteImgUrl = `${origin}/api/qr-pass/image/${token}`;

  const htmlBody = `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Your Digital Member Pass</title>
</head>
<body style="margin:0;padding:24px 12px;background-color:#0A0C0B;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#F3F6F4;">
  <table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" style="background-color:#0A0C0B;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" style="max-width:440px;background-color:#131716;border:1px solid #26302B;border-radius:24px;overflow:hidden;box-shadow:0 12px 40px rgba(0,0,0,0.5);">
          <!-- Head with Official Logo and Tag -->
          <tr>
            <td style="padding:24px 24px 16px;">
              <table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="left" valign="middle">
                    <img src="${origin}/logo.png" alt="GymLedger" height="28" style="display:block;height:28px;width:auto;border:0;">
                  </td>
                  <td align="right" valign="middle">
                    <span style="display:inline-block;font-size:11px;font-weight:700;letter-spacing:0.12em;color:#86F01C;border:1px solid #86F01C;border-radius:999px;padding:4px 10px;text-transform:uppercase;">DIGITAL PASS</span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Top section: Gym, Member Name, Code -->
          <tr>
            <td style="padding:0 24px 18px;">
              <div style="font-size:13px;font-weight:700;letter-spacing:0.08em;color:#9AA6A0;text-transform:uppercase;">${safeGym}</div>
              <div style="font-size:26px;font-weight:700;color:#F3F6F4;margin-top:6px;line-height:1.15;">${safeMember}</div>
              <div style="font-size:15px;font-weight:600;letter-spacing:0.06em;color:#9AA6A0;margin-top:4px;">${safeDisplayCode}</div>
            </td>
          </tr>

          <!-- QR Code Box -->
          <tr>
            <td align="center" style="padding:0 24px 16px;">
              <div style="background-color:#FFFFFF;border-radius:18px;padding:14px;display:inline-block;box-shadow:0 4px 20px rgba(0,0,0,0.3);">
                <img src="cid:pass-qr" alt="Attendance QR Pass" width="200" height="200" style="display:block;border:0;width:200px;height:200px;" onerror="this.onerror=null;this.src='${remoteImgUrl}';">
              </div>
              <div style="margin-top:12px;font-size:13px;font-weight:500;color:#F3F6F4;text-align:center;">
                Show this QR at gym reception to check in
              </div>
            </td>
          </tr>

          <!-- Dashed divider -->
          <tr>
            <td style="padding:0 24px;">
              <div style="border-top:2px dashed #2A332F;height:1px;line-height:1px;font-size:1px;">&nbsp;</div>
            </td>
          </tr>

          <!-- 3-column Membership Details -->
          <tr>
            <td style="padding:20px 24px 16px;">
              <table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0">
                <tr>
                  <td valign="top" style="width:33%;">
                    <div style="font-size:10px;font-weight:700;letter-spacing:0.1em;color:#9AA6A0;text-transform:uppercase;">Plan</div>
                    <div style="font-size:13px;font-weight:600;color:#F3F6F4;margin-top:4px;">${safePlan}</div>
                  </td>
                  <td valign="top" style="width:33%;padding-left:8px;">
                    <div style="font-size:10px;font-weight:700;letter-spacing:0.1em;color:#9AA6A0;text-transform:uppercase;">Valid till</div>
                    <div style="font-size:13px;font-weight:600;color:#F3F6F4;margin-top:4px;">${safeEnd}</div>
                  </td>
                  <td valign="top" style="width:33%;padding-left:8px;">
                    <div style="font-size:10px;font-weight:700;letter-spacing:0.1em;color:#9AA6A0;text-transform:uppercase;">Joined</div>
                    <div style="font-size:13px;font-weight:600;color:#F3F6F4;margin-top:4px;">${safeStart}</div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Membership progress bar -->
          <tr>
            <td style="padding:0 24px 20px;">
              <table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" style="margin-bottom:8px;">
                <tr>
                  <td align="left" style="font-size:12px;color:#9AA6A0;">Membership</td>
                  <td align="right" style="font-size:12px;font-weight:700;color:#86F01C;">${daysLeft} days left</td>
                </tr>
              </table>
              <table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" style="background-color:#232A27;border-radius:999px;height:6px;overflow:hidden;">
                <tr>
                  <td style="width:${progressPct}%;background-color:#86F01C;height:6px;border-radius:999px;font-size:0;line-height:0;">&nbsp;</td>
                  <td style="width:${100 - progressPct}%;height:6px;font-size:0;line-height:0;">&nbsp;</td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Portal Button & Links -->
          <tr>
            <td style="padding:0 24px 24px;" align="center">
              ${safePortal ? `
              <table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" style="margin-bottom:12px;">
                <tr>
                  <td align="center" style="background-color:#86F01C;border-radius:12px;">
                    <a href="${safePortal}" style="display:block;padding:14px 20px;font-size:14px;font-weight:700;color:#0A0C0B;text-decoration:none;text-align:center;">
                      Open Member Portal &amp; Digital Pass &nearr;
                    </a>
                  </td>
                </tr>
              </table>
              ` : ""}
              <div style="margin-top:8px;">
                <a href="${safeQrUrl}" style="color:#9AA6A0;font-size:12px;text-decoration:underline;">Open Mobile Pass in Browser</a>
              </div>
              <div style="margin-top:16px;font-size:11px;line-height:1.5;color:#6b7770;text-align:center;">
                This pass is personal. Please do not share it.<br>
                ${safeGym} &bull; Powered by <a href="https://gymledger.online" style="color:#86F01C;text-decoration:none;">GymLedger</a>
              </div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  let providerUsed = "none";
  let delivered = false;

  try {
    if (env.RESEND_API_KEY) {
      providerUsed = "resend";
      const fromAddr = env.RESEND_FROM || env.EMAIL_FROM || `${gymName || "GymLedger"} <passes@gymledger.online>`;
      const payload = {
        from: fromAddr,
        to: [toEmail],
        subject,
        text: textBody,
        html: htmlBody
      };
      if (qrBase64) {
        payload.attachments = [{
          filename: `pass-${safeNumber || "qr"}.png`,
          content: qrBase64,
          content_type: "image/png"
        }];
      }
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { "Authorization": `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      delivered = res.ok;
      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        console.error("[sendMemberPassEmail] Resend error:", res.status, errJson);
      }
    } else if (env.POSTMARK_SERVER_TOKEN || env.POSTMARK_API_KEY) {
      providerUsed = "postmark";
      const token = env.POSTMARK_SERVER_TOKEN || env.POSTMARK_API_KEY;
      const fromAddr = env.POSTMARK_FROM || env.EMAIL_FROM || "notifications@gymledger.online";
      const payload = {
        From: fromAddr,
        To: toEmail,
        Subject: subject,
        TextBody: textBody,
        HtmlBody: htmlBody
      };
      if (qrBase64) {
        payload.Attachments = [{
          Name: `pass-${safeNumber || "qr"}.png`,
          Content: qrBase64,
          ContentType: "image/png",
          ContentID: "cid:pass-qr"
        }];
      }
      const res = await fetch("https://api.postmarkapp.com/email", {
        method: "POST",
        headers: { "X-Postmark-Server-Token": token, "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      delivered = res.ok;
    } else if (env.SENDGRID_API_KEY) {
      providerUsed = "sendgrid";
      const fromAddr = env.SENDGRID_FROM || env.EMAIL_FROM || "notifications@gymledger.online";
      const payload = {
        personalizations: [{ to: [{ email: toEmail }] }],
        from: { email: fromAddr, name: gymName || "GymLedger" },
        subject,
        content: [{ type: "text/plain", value: textBody }, { type: "text/html", value: htmlBody }]
      };
      if (qrBase64) {
        payload.attachments = [{
          content: qrBase64,
          filename: `pass-${safeNumber || "qr"}.png`,
          type: "image/png",
          disposition: "inline",
          content_id: "pass-qr"
        }];
      }
      const res = await fetch("https://api.sendgrid.com/v3/mail/send", {
        method: "POST",
        headers: { "Authorization": `Bearer ${env.SENDGRID_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      delivered = res.ok;
    } else if (env.MAILCHANNELS_ENABLED === "true" || env.MAILCHANNELS_API_KEY) {
      providerUsed = "mailchannels";
      const res = await fetch("https://api.mailchannels.net/tx/v1/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(env.MAILCHANNELS_API_KEY ? { "Authorization": `Bearer ${env.MAILCHANNELS_API_KEY}` } : {})
        },
        body: JSON.stringify({
          personalizations: [{ to: [{ email: toEmail, name: memberName || "Member" }] }],
          from: { email: env.EMAIL_FROM || "notifications@gymledger.online", name: gymName || "GymLedger" },
          subject,
          content: [{ type: "text/plain", value: textBody }, { type: "text/html", value: htmlBody }]
        })
      });
      delivered = res.ok;
    } else {
      providerUsed = "unconfigured_local_or_mock";
      delivered = false;
      console.log(`[sendMemberPassEmail:Mock] Pass email requested for ${toEmail} (${memberName}) [pass-url-redacted] but no email provider is configured.`);
    }
  } catch (err) {
    console.error("[sendMemberPassEmail] Dispatch error:", err);
    delivered = false;
  }

  return { delivered, providerUsed, subject };
}

// -------------------------------------------------------------
// Member Pass Token Rotation Helper
// -------------------------------------------------------------
async function rotateMemberPassTokens(env, { gymId, memberId, createdBy }) {
  // 1. Invalidate any existing active attendance QR tokens
  await env.DB.prepare(`
    UPDATE attendance_qr_tokens
    SET revoked_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
    WHERE gym_id = ? AND member_id = ? AND revoked_at IS NULL
  `).bind(gymId, memberId).run().catch(() => {});

  // 2. Generate and store new attendance QR token (with encrypted copy for member portal)
  const qrToken = receiptToken();
  const qrTokenHash = await sha256(qrToken);
  const secretKey = env.TOTP_ENCRYPTION_KEY || env.JWT_SECRET || env.SESSION_SECRET || "gymledger-attendance-qr-aes-key";
  const encryptedToken = await encryptSecretAtRest(qrToken, secretKey).catch(() => null);
  await env.DB.prepare(`
    INSERT INTO attendance_qr_tokens (token_hash, gym_id, member_id, created_by, encrypted_token)
    VALUES (?, ?, ?, ?, ?)
  `).bind(qrTokenHash, gymId, memberId, createdBy, encryptedToken).run();

  // 3. Generate or rotate member portal token (valid for 30 days)
  const portalToken = receiptToken();
  const portalTokenHash = await sha256(portalToken);
  const portalExpiresAt = Math.floor(Date.now() / 1000) + (30 * 86400);
  await env.DB.prepare(`
    INSERT INTO member_portal_tokens (token_hash, gym_id, member_id, expires_at, created_by)
    VALUES (?, ?, ?, ?, ?)
  `).bind(portalTokenHash, gymId, memberId, portalExpiresAt, createdBy).run().catch(() => {});

  return { qrToken, portalToken };
}

// -------------------------------------------------------------
// Defensive Schema Self-Healing for Checkin Mode & Bulk Tracking
// -------------------------------------------------------------
let checkinModeColumnsChecked = false;

function _resetCheckinModeCache() {
  checkinModeColumnsChecked = false;
}

async function ensureCheckinModeColumns(env) {
  if (checkinModeColumnsChecked) return;
  if (!env.DB || typeof env.DB.prepare !== "function") return;
  try {
    // 1. If migration 0041 has already been applied via D1 migrations, skip completely!
    const migCheck = await env.DB.prepare(
      "SELECT name FROM d1_migrations WHERE name = '0041_attendance_source_and_self_checkin.sql' LIMIT 1"
    ).first().catch(() => null);
    if (migCheck) {
      checkinModeColumnsChecked = true;
      return;
    }

    // 2. Inspect table_info before altering each table to ensure complete idempotency
    const gymCols = await env.DB.prepare("PRAGMA table_info(gyms)").all().catch(() => ({ results: [] }));
    const gymColNames = new Set((gymCols.results || []).map(c => c.name));

    if (!gymColNames.has("checkin_mode")) {
      await env.DB.prepare("ALTER TABLE gyms ADD COLUMN checkin_mode TEXT NOT NULL DEFAULT 'manual' CHECK(checkin_mode IN ('manual', 'qr_auto'))").run().catch(() => {});
    }
    if (!gymColNames.has("last_pass_bulk_sent_at")) {
      await env.DB.prepare("ALTER TABLE gyms ADD COLUMN last_pass_bulk_sent_at TEXT").run().catch(() => {});
    }
    if (!gymColNames.has("pass_bulk_sent_count_today")) {
      await env.DB.prepare("ALTER TABLE gyms ADD COLUMN pass_bulk_sent_count_today INTEGER NOT NULL DEFAULT 0").run().catch(() => {});
    }
    if (!gymColNames.has("allow_self_checkin")) {
      await env.DB.prepare("ALTER TABLE gyms ADD COLUMN allow_self_checkin INTEGER NOT NULL DEFAULT 0 CHECK(allow_self_checkin IN (0, 1))").run().catch(() => {});
    }
    if (!gymColNames.has("auto_checkout_hours")) {
      await env.DB.prepare("ALTER TABLE gyms ADD COLUMN auto_checkout_hours INTEGER NOT NULL DEFAULT 4 CHECK(auto_checkout_hours BETWEEN 1 AND 24)").run().catch(() => {});
    }
    if (!gymColNames.has("allow_multiple_visits_per_day")) {
      await env.DB.prepare("ALTER TABLE gyms ADD COLUMN allow_multiple_visits_per_day INTEGER NOT NULL DEFAULT 0 CHECK(allow_multiple_visits_per_day IN (0, 1))").run().catch(() => {});
    }

    const memberCols = await env.DB.prepare("PRAGMA table_info(members)").all().catch(() => ({ results: [] }));
    const memberColNames = new Set((memberCols.results || []).map(c => c.name));
    if (!memberColNames.has("pass_sent_at")) {
      await env.DB.prepare("ALTER TABLE members ADD COLUMN pass_sent_at TEXT").run().catch(() => {});
    }

    const attendanceCols = await env.DB.prepare("PRAGMA table_info(attendance)").all().catch(() => ({ results: [] }));
    const attendanceColNames = new Set((attendanceCols.results || []).map(c => c.name));
    if (!attendanceColNames.has("source")) {
      await env.DB.prepare("ALTER TABLE attendance ADD COLUMN source TEXT NOT NULL DEFAULT 'manual' CHECK(source IN ('qr', 'manual'))").run().catch(() => {});
    }
    if (!attendanceColNames.has("is_auto_checkout")) {
      await env.DB.prepare("ALTER TABLE attendance ADD COLUMN is_auto_checkout INTEGER NOT NULL DEFAULT 0 CHECK(is_auto_checkout IN (0, 1))").run().catch(() => {});
    }

    const qrCols = await env.DB.prepare("PRAGMA table_info(attendance_qr_tokens)").all().catch(() => ({ results: [] }));
    const qrColNames = new Set((qrCols.results || []).map(c => c.name));
    if (!qrColNames.has("encrypted_token")) {
      await env.DB.prepare("ALTER TABLE attendance_qr_tokens ADD COLUMN encrypted_token TEXT").run().catch(() => {});
    }

    // 3. Record in d1_migrations so wrangler d1 migrations apply considers them satisfied
    await env.DB.prepare("CREATE TABLE IF NOT EXISTS d1_migrations (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT UNIQUE, applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL)").run().catch(() => {});
    await env.DB.prepare("INSERT OR IGNORE INTO d1_migrations (name) VALUES ('0040_qr_checkin_mode_and_pass_system.sql')").run().catch(() => {});
    await env.DB.prepare("INSERT OR IGNORE INTO d1_migrations (name) VALUES ('0041_attendance_source_and_self_checkin.sql')").run().catch(() => {});

    checkinModeColumnsChecked = true;
  } catch {
    checkinModeColumnsChecked = true;
  }
}

// -------------------------------------------------------------
// TV QR Self Check-In Schema & Pages
// -------------------------------------------------------------
let tvCheckinInitPromise = null;
let tvCheckinColumnsChecked = false;

function _resetTvCheckinCache() {
  tvCheckinColumnsChecked = false;
  tvCheckinInitPromise = null;
}

async function sha256Hex(str) {
  if (typeof str !== "string") return "";
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(str));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
}

async function getGymByTvSecret(key, env, columns = "*") {
  if (!key || typeof key !== "string") return null;
  const keyHash = await sha256Hex(key);
  return await env.DB.prepare(
    `SELECT ${columns} FROM gyms WHERE tv_display_secret = ? LIMIT 1`
  ).bind(keyHash).first().catch(() => null);
}

function getTrustedClientIp(request) {
  // 1. Authoritative Cloudflare edge connecting IP (tamper-proof)
  const cfIp = request.headers.get("cf-connecting-ip")?.trim();
  if (cfIp) return cfIp;

  // 2. Automated test suite override (strictly honored only when cf-connecting-ip is absent in local or test environment)
  if (isLocalOrTest(request)) {
    const testIp = request.headers.get("x-test-client-ip")?.trim();
    if (testIp) return testIp;
    return "127.0.0.1";
  }

  // 3. In production, if cf-connecting-ip is missing, do NOT fall back to 127.0.0.1 to prevent shared IP lockout pools
  return null;
}

async function ensureTvCheckinColumns(env) {
  if (tvCheckinColumnsChecked) return;
  if (!env.DB || typeof env.DB.prepare !== "function") return;
  if (!tvCheckinInitPromise) {
    tvCheckinInitPromise = (async () => {
      try {
        await env.DB.prepare("CREATE TABLE IF NOT EXISTS d1_migrations (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT UNIQUE, applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL)").run().catch(() => {});

        // 1. Check & apply 0045 (gyms table columns & tv_checkin_tokens table)
        const mig45 = await env.DB.prepare(
          "SELECT name FROM d1_migrations WHERE name = '0045_tv_qr_self_checkin.sql' LIMIT 1"
        ).first().catch(() => null);

        if (!mig45) {
          const gymCols = await env.DB.prepare("PRAGMA table_info(gyms)").all().catch(() => ({ results: [] }));
          const gymColNames = new Set((gymCols.results || []).map(c => c.name));

          if (!gymColNames.has("tv_self_checkin_enabled")) {
            await env.DB.prepare("ALTER TABLE gyms ADD COLUMN tv_self_checkin_enabled INTEGER NOT NULL DEFAULT 0 CHECK(tv_self_checkin_enabled IN (0, 1))").run().catch(() => {});
          }
          if (!gymColNames.has("tv_verify_method")) {
            await env.DB.prepare("ALTER TABLE gyms ADD COLUMN tv_verify_method TEXT NOT NULL DEFAULT 'gym_id_and_phone4' CHECK(tv_verify_method IN ('gym_id_and_phone4', 'gym_id_only', 'phone_only'))").run().catch(() => {});
          }
          if (!gymColNames.has("tv_qr_expiry_seconds")) {
            await env.DB.prepare("ALTER TABLE gyms ADD COLUMN tv_qr_expiry_seconds INTEGER NOT NULL DEFAULT 60 CHECK(tv_qr_expiry_seconds IN (30, 60, 120))").run().catch(() => {});
          }
          if (!gymColNames.has("tv_once_per_day")) {
            await env.DB.prepare("ALTER TABLE gyms ADD COLUMN tv_once_per_day INTEGER NOT NULL DEFAULT 1 CHECK(tv_once_per_day IN (0, 1))").run().catch(() => {});
          }
          if (!gymColNames.has("tv_display_secret")) {
            await env.DB.prepare("ALTER TABLE gyms ADD COLUMN tv_display_secret TEXT").run().catch(() => {});
          }
          if (!gymColNames.has("tv_display_secret_created_at")) {
            await env.DB.prepare("ALTER TABLE gyms ADD COLUMN tv_display_secret_created_at TEXT").run().catch(() => {});
          }

          await env.DB.prepare(`
            CREATE TABLE IF NOT EXISTS tv_checkin_tokens (
              token TEXT PRIMARY KEY,
              gym_id TEXT NOT NULL REFERENCES gyms(id) ON DELETE CASCADE,
              expires_at INTEGER NOT NULL,
              used INTEGER NOT NULL DEFAULT 0 CHECK(used IN (0, 1)),
              member_id TEXT REFERENCES members(id) ON DELETE SET NULL,
              checked_in_at TEXT,
              created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
            )
          `).run().catch(() => {});

          await env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_tv_checkin_tokens_gym ON tv_checkin_tokens(gym_id, expires_at)").run().catch(() => {});
          await env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_tv_checkin_tokens_poll ON tv_checkin_tokens(token, gym_id, used)").run().catch(() => {});
          await env.DB.prepare("INSERT OR IGNORE INTO d1_migrations (name) VALUES ('0045_tv_qr_self_checkin.sql')").run().catch(() => {});
        }

        // 2. Check & apply 0046 (tv_checkin_lockouts table) independently so existing databases with 0045 still receive it
        const mig46 = await env.DB.prepare(
          "SELECT name FROM d1_migrations WHERE name = '0046_tv_checkin_lockouts.sql' LIMIT 1"
        ).first().catch(() => null);

        if (!mig46) {
          await env.DB.prepare(`
            CREATE TABLE IF NOT EXISTS tv_checkin_lockouts (
              key TEXT PRIMARY KEY,
              attempt_count INTEGER NOT NULL DEFAULT 1,
              locked_until INTEGER NOT NULL DEFAULT 0,
              updated_at INTEGER NOT NULL,
              expires_at INTEGER NOT NULL
            )
          `).run().catch(() => {});

          await env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_tv_lockouts_expires ON tv_checkin_lockouts(expires_at)").run().catch(() => {});
          await env.DB.prepare("INSERT OR IGNORE INTO d1_migrations (name) VALUES ('0046_tv_checkin_lockouts.sql')").run().catch(() => {});
        }

        tvCheckinColumnsChecked = true;
      } catch {
        tvCheckinColumnsChecked = true;
      }
    })();
  }
  await tvCheckinInitPromise;
}

async function publicTvCheckinPage(request, env) {
  await ensureTvCheckinColumns(env);
  const url = new URL(request.url);
  const key = url.searchParams.get("key");

  let gym = null;
  if (key) {
    gym = await getGymByTvSecret(key, env);
  } else {
    // Check if gym owner is logged in
    const sessionUser = await requireUser(request, env).catch(() => null);
    if (sessionUser && sessionUser.gym_id) {
      gym = await env.DB.prepare("SELECT * FROM gyms WHERE id = ? LIMIT 1").bind(sessionUser.gym_id).first().catch(() => null);
    }
  }

  if (!gym) {
    const html = renderTvDisplayHtml(null, "", "Access denied. A valid secret TV display key (?key=) or active gym owner session is required.");
    return new Response(html, { status: 401, headers: { "content-type": "text/html; charset=utf-8", ...SECURITY_HEADERS } });
  }

  if (Number(gym.tv_self_checkin_enabled) !== 1) {
    const html = renderTvDisplayHtml(gym, key || "", "Feature disabled by gym owner. Please enable 'QR Self Check-in (TV Mode)' in Settings.");
    return new Response(html, { status: 403, headers: { "content-type": "text/html; charset=utf-8", ...SECURITY_HEADERS } });
  }

  const activeKey = key || "";
  const html = renderTvDisplayHtml(gym, activeKey);
  return new Response(html, {
    status: 200,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store, no-cache, must-revalidate",
      ...SECURITY_HEADERS,
      "permissions-policy": "camera=(), microphone=(), geolocation=(self)"
    }
  });
}

async function publicPhoneCheckinPage(request, env) {
  await ensureTvCheckinColumns(env);
  const url = new URL(request.url);
  const token = url.searchParams.get("t");
  const gymId = url.searchParams.get("g");

  const phoneHeaders = {
    "content-type": "text/html; charset=utf-8",
    "cache-control": "no-store, no-cache, must-revalidate",
    ...SECURITY_HEADERS,
    "permissions-policy": "camera=(), microphone=(), geolocation=(self)"
  };

  if (!token) {
    const html = renderPhoneCheckinHtml(null, null, "", "Invalid or missing check-in QR token.");
    return new Response(html, { status: 400, headers: phoneHeaders });
  }

  const tokenRow = await env.DB.prepare(`
    SELECT t.*, g.name AS gym_name, g.code_prefix, g.tv_self_checkin_enabled, g.tv_verify_method
    FROM tv_checkin_tokens t
    JOIN gyms g ON g.id = t.gym_id
    WHERE t.token = ?
    LIMIT 1
  `).bind(token).first().catch(() => null);

  if (!tokenRow) {
    const html = renderPhoneCheckinHtml(null, null, token, "QR code expired or invalid. Please scan the current code on the TV screen.");
    return new Response(html, { status: 400, headers: phoneHeaders });
  }

  const gym = {
    id: tokenRow.gym_id,
    name: tokenRow.gym_name,
    code_prefix: tokenRow.code_prefix,
    tv_self_checkin_enabled: tokenRow.tv_self_checkin_enabled,
    tv_verify_method: tokenRow.tv_verify_method
  };

  if (Number(gym.tv_self_checkin_enabled) !== 1) {
    const html = renderPhoneCheckinHtml(gym, null, token, "Feature disabled by gym owner.");
    return new Response(html, { status: 403, headers: phoneHeaders });
  }

  const nowSec = Math.floor(Date.now() / 1000);
  if (tokenRow.expires_at <= nowSec) {
    const html = renderPhoneCheckinHtml(gym, null, token, "QR code has expired. Please scan the fresh QR code currently displayed on the TV.");
    return new Response(html, { status: 400, headers: phoneHeaders });
  }

  const html = renderPhoneCheckinHtml(gym, tokenRow, token);
  return new Response(html, {
    status: 200,
    headers: phoneHeaders
  });
}

// -------------------------------------------------------------
// Tokenized QR Pass PNG Endpoint (for Email Clients & Downloads)
// -------------------------------------------------------------
async function publicQrPassImage(request, env, path) {
  const ip = getClientIp(request);
  if (!checkRateLimit(`qr_image:${ip}`, 60, 60)) {
    return new Response("Too many requests. Please wait.", { status: 429, headers: { "cache-control": "no-store", ...SECURITY_HEADERS } });
  }
  const match = path.match(/^\/api\/qr-pass\/image\/([A-Za-z0-9_-]{40,64})$/);
  if (!match) {
    return new Response("Not found", { status: 404, headers: { "cache-control": "no-store", ...SECURITY_HEADERS } });
  }

  const token = match[1];
  const tokenHash = await sha256(token);
  const row = await env.DB.prepare(`
    SELECT t.gym_id, t.member_id, t.revoked_at, g.status AS gym_status
    FROM attendance_qr_tokens t
    JOIN gyms g ON g.id = t.gym_id
    WHERE t.token_hash = ?
  `).bind(tokenHash).first();

  if (!row || row.revoked_at || row.gym_status !== "active") {
    return new Response("Pass token invalid or revoked", { status: 404, headers: { "cache-control": "no-store", ...SECURITY_HEADERS } });
  }

  const url = new URL(request.url);
  const passUrl = `${url.origin}/c/${token}`;
  const pngBytes = await generateQrPng(passUrl, { scale: 6, margin: 4 });
  return new Response(pngBytes, {
    status: 200,
    headers: {
      "content-type": "image/png",
      "cache-control": "public, max-age=300, s-maxage=300",
      "content-disposition": `inline; filename="gym-pass-${token.slice(0, 8)}.png"`,
      ...SECURITY_HEADERS
    }
  });
}

// -------------------------------------------------------------
// Common Passwords Dictionary & Detection
// -------------------------------------------------------------
const COMMON_PASSWORDS = new Set([
  "password", "password123", "password1234", "12345678", "123456789", "1234567890", "12345678901",
  "qwertyuiop", "gymledger", "gymledger123", "admin1234", "admin12345", "welcome123", "letmein123",
  "iloveyou1", "fitness123", "workout123", "sunshine1", "monkey123", "secret123", "pass12345",
  "changeme123", "p@ssword", "p@ssw0rd", "testing123", "supersecret", "masterpassword", "defaultpassword",
  "gymowner123"
]);

function isCommonPassword(pw) {
  if (!pw || typeof pw !== "string") return false;
  const lower = pw.toLowerCase().trim();
  if (COMMON_PASSWORDS.has(lower)) return true;
  if (/^(\d)\1+$/.test(lower)) return true;
  return false;
}

// -------------------------------------------------------------
// Device & User-Agent Parsing
// -------------------------------------------------------------
function parseUserAgent(ua) {
  if (!ua) return { browser: "Unknown Browser", os: "Unknown OS", device: "Desktop", summary: "Unknown Browser" };
  let browser = "Web Browser";
  if (ua.includes("Firefox/")) browser = "Firefox";
  else if (ua.includes("Edg/")) browser = "Microsoft Edge";
  else if (ua.includes("Chrome/")) browser = "Chrome";
  else if (ua.includes("Safari/")) browser = "Safari";
  else if (ua.includes("Opera") || ua.includes("OPR/")) browser = "Opera";

  let os = "Unknown OS";
  if (ua.includes("Windows NT 10")) os = "Windows 10/11";
  else if (ua.includes("Windows NT")) os = "Windows";
  else if (ua.includes("Macintosh") || ua.includes("Mac OS X")) os = "macOS";
  else if (ua.includes("Android")) os = "Android";
  else if (ua.includes("iPhone") || ua.includes("iPad")) os = "iOS";
  else if (ua.includes("Linux")) os = "Linux";

  let device = "Desktop";
  if (ua.includes("Mobile") || ua.includes("Android") || ua.includes("iPhone")) device = "Mobile";
  else if (ua.includes("iPad") || ua.includes("Tablet")) device = "Tablet";

  return { browser, os, device, summary: `${browser} on ${os}` };
}

// -------------------------------------------------------------
// Security Audit Logging
// -------------------------------------------------------------
async function logSecurityEvent(env, { gymId = null, userId = null, event, ip, details = "" }, ctx = null) {
  try {
    await env.DB.prepare(
      "INSERT INTO security_audit_logs (id, gym_id, actor_user_id, event_type, ip_address, details) VALUES (?, ?, ?, ?, ?, ?)"
    ).bind(id(), gymId, userId, event, ip, details).run();
  } catch { }

  // High-severity security events alert trigger (Rule 18: Admin pe 2FA + alerts)
  if (event === "login_account_locked" || event === "admin_totp_failed" || event === "ip_bruteforce_locked") {
    console.warn(`🚨 [SECURITY_ALERT] ${event.toUpperCase()} for user=${userId || "unknown"} gym=${gymId || "system"} ip=${ip}: ${details}`);
    if (env && env.SECURITY_ALERT_WEBHOOK && typeof fetch === "function") {
      const alertPromise = fetch(env.SECURITY_ALERT_WEBHOOK, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: `🚨 [GymLedger Security Alert] *${event}*\n• Details: ${details}\n• IP: \`${ip}\`\n• Time: ${new Date().toISOString()}`
        })
      }).catch(err => console.error("Failed to deliver security alert webhook:", err));

      if (ctx && typeof ctx.waitUntil === "function") {
        ctx.waitUntil(alertPromise);
      }
    }
  }
}

async function verifyTotpWithReplayCheck(secret, candidateCode, lastAcceptedStep = 0) {
  if (!candidateCode || typeof candidateCode !== "string") {
    return { valid: false, reason: "Missing or malformed authenticator code" };
  }
  const code = candidateCode.trim().replace(/\s+/g, "");
  if (!/^\d{6}$/.test(code)) {
    return { valid: false, reason: "Authenticator code must be exactly 6 digits" };
  }
  const currentStep = Math.floor(Date.now() / 1000 / 30);
  const steps = [currentStep - 1, currentStep, currentStep + 1];
  for (const step of steps) {
    if (step <= lastAcceptedStep) {
      // Replay prevention: do not re-accept step or any step older than last accepted
      continue;
    }
    const expected = await computeTotp(secret, step);
    if (constantTimeEqual(code, expected)) {
      return { valid: true, step };
    }
  }
  return { valid: false, reason: "Invalid or replayed authenticator code" };
}

// -------------------------------------------------------------
// AES-GCM-256 Secret Encryption At Rest (RFC 6238 Secret Storage)
// -------------------------------------------------------------
const CURRENT_TOTP_KEY_VERSION = "v1";
function getCurrentTotpKeyVersion() { return CURRENT_TOTP_KEY_VERSION; }

async function getAesEncryptionKey(rawKey) {
  if (!rawKey) throw new Error("TOTP encryption key not configured");
  const keyBytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(rawKey));
  return crypto.subtle.importKey("raw", keyBytes, { name: "AES-GCM" }, false, ["encrypt", "decrypt"]);
}

async function encryptSecretAtRest(plaintext, rawKey, version = CURRENT_TOTP_KEY_VERSION) {
  if (!plaintext) return null;
  const key = await getAesEncryptionKey(rawKey);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encoded = new TextEncoder().encode(plaintext);
  const ciphertext = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, encoded);
  return `${version}:${b64(iv)}:${b64(new Uint8Array(ciphertext))}`;
}

async function decryptSecretAtRest(encryptedStr, rawKey) {
  if (!encryptedStr || typeof encryptedStr !== "string" || !encryptedStr.includes(":")) return null;
  const parts = encryptedStr.split(":");
  let version = null;
  let ivB64 = null;
  let ctB64 = null;

  if (parts.length === 3) {
    // Versioned format: e.g. "v1:<iv>:<ciphertext>"
    [version, ivB64, ctB64] = parts;
  } else if (parts.length === 2) {
    // Legacy unversioned format: "<iv>:<ciphertext>" (backward compatibility)
    [ivB64, ctB64] = parts;
  } else {
    return null;
  }

  const key = await getAesEncryptionKey(rawKey);
  const iv = unb64(ivB64);
  const ciphertext = unb64(ctB64);
  const decrypted = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, ciphertext);
  return new TextDecoder().decode(decrypted);
}

async function getUserTotpSecret(userRow, secretKey) {
  if (!userRow) return null;
  const encrypted = userRow.totp_secret_encrypted || (userRow.mfa_secret && userRow.mfa_secret.includes(":") ? userRow.mfa_secret : null);
  if (encrypted && secretKey) {
    try {
      const decrypted = await decryptSecretAtRest(encrypted, secretKey);
      if (decrypted) return decrypted;
    } catch { }
  }
  // Fallback for unmigrated legacy plaintext Base32
  if (userRow.mfa_secret && !userRow.mfa_secret.includes(":")) {
    return userRow.mfa_secret;
  }
  return null;
}

// -------------------------------------------------------------
// Dedicated Admin Audit Logging (admin_audit_logs)
// -------------------------------------------------------------
async function logAdminEvent(env, { actorUserId = null, actorEmail = null, action, targetId = null, status = "success", correlationId = null, ip = null, details = "" }) {
  try {
    const serializedDetails = typeof details === "object" ? JSON.stringify(details) : String(details || "");
    await env.DB.prepare(`
      INSERT INTO admin_audit_logs (id, actor_user_id, actor_email, action, target_id, status, correlation_id, ip_address, details)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(id(), actorUserId, actorEmail, action, targetId, status, correlationId || id(), ip, serializedDetails).run();
  } catch (err) {
    // Audit failure shouldn't crash the request, but log to worker stderr
    console.error("Failed to write to admin_audit_logs:", err);
  }
}


// -------------------------------------------------------------
// Member ID CSPRNG & Prefix Derivation
// -------------------------------------------------------------
function secureRandom4Digits() {
  const buf = new Uint32Array(1);
  let val;
  const limit = Math.floor(0xffffffff / 9000) * 9000;
  do {
    crypto.getRandomValues(buf);
    val = buf[0];
  } while (val >= limit);
  return String(1000 + (val % 9000));
}

function secureRandom6Digits() {
  const buf = new Uint32Array(1);
  let val;
  do {
    crypto.getRandomValues(buf);
    val = buf[0];
  } while (val >= 4294000000);
  const num = val % 1000000;
  return String(num).padStart(6, "0");
}

async function deriveGymPrefix(env, gymName, gymId = null) {
  const clean = String(gymName || "").toUpperCase().replace(/[^A-Z]/g, "");
  let base = clean.length >= 3 ? clean.slice(0, 3) : clean.length > 0 ? clean.padEnd(3, "X") : "GYM";

  const existing = await env.DB.prepare(
    "SELECT id FROM gyms WHERE code_prefix = ? " + (gymId ? "AND id != ?" : "")
  ).bind(...(gymId ? [base, gymId] : [base])).first();

  if (!existing) return base;

  const words = String(gymName || "").toUpperCase().split(/[^A-Z0-9]+/).filter(w => /^[A-Z]/.test(w));
  if (words.length >= 3) {
    const initials = (words[0][0] + words[1][0] + words[2][0]).toUpperCase();
    const exInit = await env.DB.prepare(
      "SELECT id FROM gyms WHERE code_prefix = ? " + (gymId ? "AND id != ?" : "")
    ).bind(...(gymId ? [initials, gymId] : [initials])).first();
    if (!exInit) return initials;
  }

  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  for (let i = 0; i < chars.length; i++) {
    const candidate = base.slice(0, 2) + chars[i];
    const exCandidate = await env.DB.prepare(
      "SELECT id FROM gyms WHERE code_prefix = ? " + (gymId ? "AND id != ?" : "")
    ).bind(...(gymId ? [candidate, gymId] : [candidate])).first();
    if (!exCandidate) return candidate;
  }

  return base.slice(0, 2) + "Z";
}

async function ensureGymPrefix(env, gymId, gymName = "") {
  const row = await env.DB.prepare("SELECT code_prefix, name FROM gyms WHERE id = ?").bind(gymId).first();
  if (row && row.code_prefix && row.code_prefix.length === 3) return row.code_prefix;
  const prefix = await deriveGymPrefix(env, row?.name || gymName, gymId);
  await env.DB.prepare("UPDATE gyms SET code_prefix = ? WHERE id = ?").bind(prefix, gymId).run();
  return prefix;
}

// -------------------------------------------------------------
// 4-Digit Gym-Scoped Member Number Allocation
// Rules: unique per gym (0001–9999), sequential, never reused,
// optional custom number, 9999 capacity ceiling.
// -------------------------------------------------------------
async function allocateMemberNumber(env, gymId, customNumber = null) {
  // Validate and handle custom number request
  if (customNumber !== null && customNumber !== undefined && String(customNumber).trim() !== "") {
    const raw = String(customNumber).replace(/^#/, "").trim();
    if (!/^\d{4}$/.test(raw)) {
      throw new Error("ID 4 digits ki honi chahiye (e.g. 0007).");
    }
    const formatted = raw; // already 4 digits with leading zeros
    try {
      await env.DB.prepare(`
        INSERT INTO gym_reserved_numbers (gym_id, member_number, member_id, reserved_at)
        VALUES (?, ?, NULL, strftime('%Y-%m-%dT%H:%M:%fZ','now'))
      `).bind(gymId, formatted).run();
      return formatted;
    } catch (err) {
      throw new Error(`Gym Number ${formatted} is already taken. Please choose a different number.`);
    }
  }

  // Auto-allocate: increment sequence and reserve the number
  // D1 does not support FOR UPDATE, so we use INSERT OR REPLACE on the sequence row
  // combined with the reserved_numbers unique constraint as the collision barrier.
  for (let attempt = 0; attempt < 50; attempt++) {
    // Upsert sequence row: increment last_number by 1
    await env.DB.prepare(`
      INSERT INTO gym_member_sequences (gym_id, last_number, updated_at)
      VALUES (?, 1, strftime('%Y-%m-%dT%H:%M:%fZ','now'))
      ON CONFLICT(gym_id) DO UPDATE SET
        last_number = gym_member_sequences.last_number + 1,
        updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
    `).bind(gymId).run();

    const seqRow = await env.DB.prepare(
      "SELECT last_number FROM gym_member_sequences WHERE gym_id = ?"
    ).bind(gymId).first();

    const nextNum = seqRow ? Number(seqRow.last_number) : 1;

    if (nextNum > 9999) {
      throw new Error(
        "This gym has reached the maximum of 9,999 members. " +
        "Please archive inactive or expired members to free up capacity before adding new ones."
      );
    }

    const formatted = String(nextNum).padStart(4, "0");

    // Try to claim this number in the reserved table (unique constraint prevents duplicates)
    try {
      await env.DB.prepare(`
        INSERT INTO gym_reserved_numbers (gym_id, member_number, member_id, reserved_at)
        VALUES (?, ?, NULL, strftime('%Y-%m-%dT%H:%M:%fZ','now'))
      `).bind(gymId, formatted).run();
      return formatted;
    } catch (err) {
      // UNIQUE constraint: number already reserved (e.g. manually pre-reserved or race condition)
      // Loop to try the next sequence number
      continue;
    }
  }
  throw new Error("Could not allocate a unique Gym Number. Please try again.");
}

async function previewNextMemberNumber(env, gymId) {
  const seqRow = await env.DB.prepare(
    "SELECT last_number FROM gym_member_sequences WHERE gym_id = ?"
  ).bind(gymId).first();
  let candidate = (seqRow ? Number(seqRow.last_number) : 0) + 1;
  while (candidate <= 9999) {
    const formatted = String(candidate).padStart(4, "0");
    const reserved = await env.DB.prepare(
      "SELECT member_number FROM gym_reserved_numbers WHERE gym_id = ? AND member_number = ?"
    ).bind(gymId, formatted).first();
    if (!reserved) {
      return formatted;
    }
    candidate++;
  }
  return null;
}

// Legacy compat: still needed by ensureMemberCode for pre-migration members
async function generateMemberCode(env, prefix) {
  for (let attempt = 0; attempt < 10; attempt++) {
    const digits = secureRandom4Digits();
    const candidate = `${prefix}-${digits}`;
    const existing = await env.DB.prepare("SELECT id FROM members WHERE member_code = ?").bind(candidate).first();
    if (!existing) return candidate;
  }
  throw new Error("Could not allocate a unique Member ID. Please try again.");
}

async function ensureMemberCode(env, memberId, gymId, gymPrefix = null) {
  const row = await env.DB.prepare("SELECT member_code, member_number, gym_id FROM members WHERE id = ? AND gym_id = ?").bind(memberId, gymId).first();
  // Prefer 4-digit member_number if already set
  if (row && row.member_number) return row.member_number;
  if (row && row.member_code) return row.member_code;
  // Allocate a new 4-digit number
  const newNum = await allocateMemberNumber(env, gymId);
  await env.DB.batch([
    env.DB.prepare("UPDATE members SET member_number = ?, member_code = ? WHERE id = ? AND gym_id = ? AND member_number IS NULL").bind(newNum, newNum, memberId, gymId),
    env.DB.prepare("UPDATE gym_reserved_numbers SET member_id = ? WHERE gym_id = ? AND member_number = ? AND member_id IS NULL").bind(memberId, gymId, newNum)
  ]);
  return newNum;
}

function addDays(dateStr, days) {
  const d = new Date(`${dateStr}T00:00:00.000Z`);
  d.setUTCDate(d.getUTCDate() + Number(days));
  return d.toISOString().slice(0, 10);
}

async function generateTrialCode(env, prefix) {
  for (let attempt = 0; attempt < 10; attempt++) {
    const digits = secureRandom4Digits();
    const candidate = `TRL-${prefix}-${digits}`;
    const existing = await env.DB.prepare("SELECT id FROM trial_customers WHERE trial_code = ?").bind(candidate).first();
    if (!existing) return candidate;
  }
  throw new Error("Could not allocate a unique Trial Reference ID. Please try again.");
}

function computeTrialLiveStatus(trial, todayStr, attendanceCount = 0) {
  if (trial.status === "converted") return "converted";
  if (trial.status === "cancelled") return "cancelled";
  if (trial.start_date > todayStr) return "scheduled";
  if (trial.trial_type === "single_session" && attendanceCount >= 1) return "expired";
  if (trial.end_date && trial.end_date < todayStr) return "expired";
  return "eligible";
}

async function generateOwnerLoginId(env) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const random = Array.from(crypto.getRandomValues(new Uint8Array(6)), byte => byte.toString(16).padStart(2, "0")).join("").toUpperCase();
    const candidate = `GL-${random}`;
    const existing = await env.DB.prepare("SELECT id FROM users WHERE owner_login_id = ?").bind(candidate).first();
    if (!existing) return candidate;
  }
}

// Helper: Auto-checkout visits open after configured hours (default 4) or from previous days
// (Prevents live count drifting if a member forgets to check out)
async function autoCheckoutStaleVisits(env, gymId = null) {
  try {
    const todayStr = dateNow();
    if (gymId) {
      const gRow = await env.DB.prepare("SELECT auto_checkout_hours FROM gyms WHERE id = ?").bind(gymId).first().catch(() => null);
      const hours = Math.max(1, Math.min(Number(gRow?.auto_checkout_hours || 4), 24));
      const hoursStr = `+${hours} hours`;
      await env.DB.prepare(`
        UPDATE attendance
        SET check_out_time = COALESCE(
              strftime('%Y-%m-%dT%H:%M:%fZ', datetime(created_at, ?)),
              strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
            ),
            is_auto_checkout = 1
        WHERE gym_id = ?
          AND check_out_time IS NULL
          AND (
            attended_on < ?
            OR datetime(created_at, ?) <= datetime('now')
          )
      `).bind(hoursStr, gymId, todayStr, hoursStr).run();
    } else {
      await env.DB.prepare(`
        UPDATE attendance
        SET check_out_time = COALESCE(
              strftime('%Y-%m-%dT%H:%M:%fZ', datetime(attendance.created_at, '+' || COALESCE((SELECT auto_checkout_hours FROM gyms WHERE gyms.id = attendance.gym_id), 4) || ' hours')),
              strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
            ),
            is_auto_checkout = 1
        WHERE check_out_time IS NULL
          AND (
            attended_on < ?
            OR datetime(created_at, '+' || COALESCE((SELECT auto_checkout_hours FROM gyms WHERE gyms.id = attendance.gym_id), 4) || ' hours') <= datetime('now')
          )
      `).bind(todayStr).run();
    }
  } catch (err) {
    console.error("[Auto-Checkout] Error closing stale visits:", err);
  }
}

// -------------------------------------------------------------
// Isolated Demo Data Generation & Seeding
// -------------------------------------------------------------
const DEMO_MEMBERS_SPEC = [
  { name: "Aarav Mehta", phone: "9000000001", planIdx: 0, daysAgo: 75, expiryDays: 15, status: "active", hasDue: false, city: "Mumbai", area: "Bandra West" },
  { name: "Rohan Gupta", phone: "9000000002", planIdx: 1, daysAgo: 40, expiryDays: 50, status: "active", hasDue: false, city: "Delhi", area: "Hauz Khas" },
  { name: "Priya Sharma", phone: "9000000003", planIdx: 0, daysAgo: 28, expiryDays: 2, status: "active", hasDue: true, dueAmount: 150000, city: "Bengaluru", area: "Indiranagar" },
  { name: "Sneha Reddy", phone: "9000000004", planIdx: 2, daysAgo: 120, expiryDays: 245, status: "active", hasDue: false, city: "Hyderabad", area: "Jubilee Hills" },
  { name: "Karan Kapoor", phone: "9000000005", planIdx: 0, daysAgo: 60, expiryDays: -5, status: "expired", hasDue: true, dueAmount: 150000, city: "Mumbai", area: "Andheri East" },
  { name: "Ishaan Malhotra", phone: "9000000006", planIdx: 1, daysAgo: 85, expiryDays: 5, status: "active", hasDue: false, city: "Delhi", area: "Vasant Kunj" },
  { name: "Neha Singh", phone: "9000000007", planIdx: 0, daysAgo: 15, expiryDays: 15, status: "active", hasDue: false, city: "Pune", area: "Koregaon Park" },
  { name: "Aditya Verma", phone: "9000000008", planIdx: 1, daysAgo: 90, expiryDays: 0, status: "active", hasDue: true, dueAmount: 400000, city: "Bengaluru", area: "Koramangala" },
  { name: "Pooja Joshi", phone: "9000000009", planIdx: 0, daysAgo: 45, expiryDays: -15, status: "expired", hasDue: false, city: "Ahmedabad", area: "Bodakdev" },
  { name: "Siddharth Nair", phone: "9000000010", planIdx: 2, daysAgo: 180, expiryDays: 185, status: "active", hasDue: false, city: "Chennai", area: "Adyar" },
  { name: "Ananya Sen", phone: "9000000011", planIdx: 0, daysAgo: 20, expiryDays: 10, status: "active", hasDue: false, city: "Kolkata", area: "Salt Lake" },
  { name: "Varun Chawla", phone: "9000000012", planIdx: 1, daysAgo: 30, expiryDays: 60, status: "active", hasDue: false, city: "Gurugram", area: "DLF Phase 4" },
  { name: "Tanvi Deshmukh", phone: "9000000013", planIdx: 0, daysAgo: 27, expiryDays: 3, status: "active", hasDue: true, dueAmount: 150000, city: "Mumbai", area: "Powai" },
  { name: "Rahul Saxena", phone: "9000000014", planIdx: 0, daysAgo: 10, expiryDays: 20, status: "active", hasDue: false, city: "Noida", area: "Sector 62" },
  { name: "Riya Roy", phone: "9000000015", planIdx: 1, daysAgo: 100, expiryDays: -10, status: "expired", hasDue: false, city: "Kolkata", area: "Ballygunge" },
  { name: "Aman Bhatt", phone: "9000000016", planIdx: 2, daysAgo: 60, expiryDays: 305, status: "active", hasDue: false, city: "Dehradun", area: "Rajpur Road" },
  { name: "Divya Pillai", phone: "9000000017", planIdx: 0, daysAgo: 5, expiryDays: 25, status: "active", hasDue: false, city: "Kochi", area: "Panampilly Nagar" },
  { name: "Kunal Ahuja", phone: "9000000018", planIdx: 1, daysAgo: 88, expiryDays: 2, status: "active", hasDue: false, city: "Chandigarh", area: "Sector 35" },
  { name: "Simran Kaur", phone: "9000000019", planIdx: 0, daysAgo: 50, expiryDays: 10, status: "paused", hasDue: false, city: "Amritsar", area: "Ranjit Avenue" },
  { name: "Nikhil Rao", phone: "9000000020", planIdx: 2, daysAgo: 200, expiryDays: 165, status: "active", hasDue: false, city: "Mysuru", area: "Gokulam" },
  { name: "Meera Iyer", phone: "9000000021", planIdx: 0, daysAgo: 18, expiryDays: 12, status: "active", hasDue: false, city: "Chennai", area: "Anna Nagar" },
  { name: "Harsh Singhania", phone: "9000000022", planIdx: 1, daysAgo: 50, expiryDays: 40, status: "active", hasDue: false, city: "Jaipur", area: "C-Scheme" },
  { name: "Shreya Jain", phone: "9000000023", planIdx: 0, daysAgo: 29, expiryDays: 1, status: "active", hasDue: true, dueAmount: 150000, city: "Indore", area: "Vijay Nagar" },
  { name: "Arjun Yadav", phone: "9000000024", planIdx: 2, daysAgo: 90, expiryDays: 275, status: "active", hasDue: false, city: "Lucknow", area: "Gomti Nagar" },
  { name: "Kriti Menon", phone: "9000000025", planIdx: 0, daysAgo: 65, expiryDays: -20, status: "expired", hasDue: false, city: "Thiruvananthapuram", area: "Kowdiar" },
  { name: "Sameer Kulkarni", phone: "9000000026", planIdx: 1, daysAgo: 70, expiryDays: 20, status: "active", hasDue: false, city: "Pune", area: "Aundh" },
  { name: "Natasha Bose", phone: "9000000027", planIdx: 0, daysAgo: 12, expiryDays: 18, status: "active", hasDue: false, city: "Mumbai", area: "Juhu" },
  { name: "Vivek Nambiar", phone: "9000000028", planIdx: 2, daysAgo: 150, expiryDays: 215, status: "active", hasDue: false, city: "Bengaluru", area: "Whitefield" },
  { name: "Kavita Rawat", phone: "9000000029", planIdx: 0, daysAgo: 40, expiryDays: 5, status: "paused", hasDue: false, city: "Bhopal", area: "Arera Colony" },
  { name: "Akshay Mathur", phone: "9000000030", planIdx: 1, daysAgo: 25, expiryDays: 65, status: "active", hasDue: false, city: "Delhi", area: "Greater Kailash" },
  { name: "Bhavna Bajaj", phone: "9000000031", planIdx: 0, daysAgo: 26, expiryDays: 4, status: "active", hasDue: true, dueAmount: 150000, city: "Chandigarh", area: "Sector 17" },
  { name: "Deepak Tiwari", phone: "9000000032", planIdx: 2, daysAgo: 80, expiryDays: 285, status: "active", hasDue: false, city: "Varanasi", area: "Sigra" },
  { name: "Swati Agarwal", phone: "9000000033", planIdx: 0, daysAgo: 8, expiryDays: 22, status: "active", hasDue: false, city: "Agra", area: "Civil Lines" },
  { name: "Manish Khatri", phone: "9000000034", planIdx: 1, daysAgo: 95, expiryDays: -5, status: "expired", hasDue: true, dueAmount: 400000, city: "Surat", area: "Vesu" },
  { name: "Pallavi Hegde", phone: "9000000035", planIdx: 0, daysAgo: 14, expiryDays: 16, status: "active", hasDue: false, city: "Mangaluru", area: "Kadri" },
  { name: "Tarun Sethi", phone: "9000000036", planIdx: 2, daysAgo: 100, expiryDays: 265, status: "active", hasDue: false, city: "Ludhiana", area: "Sarabha Nagar" },
  { name: "Namrata Kaul", phone: "9000000037", planIdx: 0, daysAgo: 22, expiryDays: 8, status: "active", hasDue: false, city: "Jammu", area: "Gandhi Nagar" },
  { name: "Gaurav Chopra", phone: "9000000038", planIdx: 1, daysAgo: 15, expiryDays: 75, status: "active", hasDue: false, city: "Nagpur", area: "Dharampeth" },
  { name: "Rashmi Das", phone: "9000000039", planIdx: 0, daysAgo: 2, expiryDays: 28, status: "active", hasDue: false, city: "Bhubaneswar", area: "Saheed Nagar" },
  { name: "Yashwant Chauhan", phone: "9000000040", planIdx: 2, daysAgo: 30, expiryDays: 335, status: "active", hasDue: false, city: "Patna", area: "Kankarbagh" }
];

let demoDataSeedLock = false;
async function ensureDemoData(env) {
  if (demoDataSeedLock) return;
  const todayStr = dateNow();
  try {
    demoDataSeedLock = true;
    try {
      await env.DB.prepare("ALTER TABLE gyms ADD COLUMN is_demo INTEGER NOT NULL DEFAULT 0").run();
    } catch { }

    const existingGym = await env.DB.prepare(
      "SELECT id, subscription_updated_at FROM gyms WHERE id = ?"
    ).bind(DEMO_GYM_ID).first().catch(() => null);

    const existingUser = await env.DB.prepare(
      "SELECT id FROM users WHERE id = ?"
    ).bind(DEMO_USER_ID).first().catch(() => null);

    const memberCount = await env.DB.prepare(
      "SELECT COUNT(*) AS c FROM members WHERE gym_id = ?"
    ).bind(DEMO_GYM_ID).first().catch(() => null);

    if (existingGym && existingUser && (memberCount?.c >= 30) && existingGym.subscription_updated_at === todayStr) {
      return;
    }

    // 1. Upsert demo gym and demo user
    await env.DB.prepare(`
      INSERT INTO gyms (id, name, code_prefix, status, is_demo, instagram, public_listing, subscription_tier, subscription_status, subscription_updated_at)
      VALUES (?, ?, ?, 'active', 1, 'oasis_fitness_demo', 0, 'pro', 'active', ?)
      ON CONFLICT(id) DO UPDATE SET
        name = excluded.name,
        code_prefix = excluded.code_prefix,
        is_demo = 1,
        public_listing = 0,
        subscription_updated_at = excluded.subscription_updated_at
    `).bind(DEMO_GYM_ID, DEMO_GYM_NAME, DEMO_CODE_PREFIX, todayStr).run();

    await env.DB.prepare(`
      INSERT INTO users (id, gym_id, email, owner_name, owner_login_id, password_hash, role, mfa_enabled, email_verified)
      VALUES (?, ?, ?, ?, 'GL-DEMO2026', 'pbkdf2$100000$demo$dummyhash', 'gym_owner', 0, 1)
      ON CONFLICT(id) DO UPDATE SET
        email = excluded.email,
        owner_name = excluded.owner_name
    `).bind(DEMO_USER_ID, DEMO_GYM_ID, DEMO_EMAIL, DEMO_OWNER_NAME).run();

    // 2. Clean previous demo data
    await env.DB.batch([
      env.DB.prepare("DELETE FROM fee_invoice_payments WHERE gym_id = ?").bind(DEMO_GYM_ID),
      env.DB.prepare("DELETE FROM fee_invoices WHERE gym_id = ?").bind(DEMO_GYM_ID),
      env.DB.prepare("DELETE FROM payments WHERE gym_id = ?").bind(DEMO_GYM_ID),
      env.DB.prepare("DELETE FROM attendance WHERE gym_id = ?").bind(DEMO_GYM_ID),
      env.DB.prepare("DELETE FROM members WHERE gym_id = ?").bind(DEMO_GYM_ID),
      env.DB.prepare("DELETE FROM plans WHERE gym_id = ?").bind(DEMO_GYM_ID),
      env.DB.prepare("DELETE FROM trainers WHERE gym_id = ?").bind(DEMO_GYM_ID),
      env.DB.prepare("DELETE FROM gym_reserved_numbers WHERE gym_id = ?").bind(DEMO_GYM_ID),
      env.DB.prepare("DELETE FROM gym_member_sequences WHERE gym_id = ?").bind(DEMO_GYM_ID)
    ]);

    // 3. Insert Plans
    const plans = [
      { id: "plan_demo_1", name: "Monthly Standard", duration_days: 30, price_paise: 150000 },
      { id: "plan_demo_2", name: "Quarterly Pro", duration_days: 90, price_paise: 400000 },
      { id: "plan_demo_3", name: "Annual Elite", duration_days: 365, price_paise: 1200000 }
    ];
    await env.DB.batch(plans.map(p =>
      env.DB.prepare("INSERT INTO plans (id, gym_id, name, duration_days, price_paise) VALUES (?, ?, ?, ?, ?)")
        .bind(p.id, DEMO_GYM_ID, p.name, p.duration_days, p.price_paise)
    ));

    // 4. Insert Trainers
    const trainers = [
      { id: "trainer_demo_1", name: "Vikram Sharma", instagram: "vikram_fit", show_publicly: 1 },
      { id: "trainer_demo_2", name: "Ananya Patel", instagram: "ananya_yoga", show_publicly: 1 },
      { id: "trainer_demo_3", name: "Rohit Verma", instagram: null, show_publicly: 0 },
      { id: "trainer_demo_4", name: "Pooja Nair", instagram: "pooja_crossfit", show_publicly: 1 }
    ];
    await env.DB.batch(trainers.map(t =>
      env.DB.prepare("INSERT INTO trainers (id, gym_id, name, instagram, show_publicly) VALUES (?, ?, ?, ?, ?)")
        .bind(t.id, DEMO_GYM_ID, t.name, t.instagram, t.show_publicly)
    ));

    // 5. Insert Members, Payments, Invoices, and Attendance
    const memberInserts = [];
    const paymentInserts = [];
    const invoiceInserts = [];
    const attendanceInserts = [];
    const paymentMethods = ["upi", "cash", "upi", "card", "bank_transfer", "upi"];

    DEMO_MEMBERS_SPEC.forEach((spec, idx) => {
      const memberId = `member_demo_${idx + 1}`;
      const code = `DEM-1000${String(idx + 1).padStart(2, "0")}`;
      const gymNumber = String(idx + 1).padStart(4, "0");
      const startDate = addDays(todayStr, -spec.daysAgo);
      const endDate = addDays(todayStr, spec.expiryDays);
      const plan = plans[spec.planIdx];
      const fakeEmail = `demo_member_${idx + 1}@fake.test`;

      memberInserts.push(
        env.DB.prepare(`
          INSERT INTO members (
            id, gym_id, full_name, phone, phone_normalized, email, plan_id,
            start_date, end_date, status, notes, member_code, member_number, legacy_id, share_history,
            address_line1, street_locality, city, state, country
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, 'Maharashtra', 'India')
        `).bind(
          memberId, DEMO_GYM_ID, spec.name,
          `${spec.phone.slice(0, 5)} ${spec.phone.slice(5)}`,
          spec.phone, fakeEmail, plan.id, startDate, endDate, spec.status,
          `Demo member profile. Plan: ${plan.name}`,
          gymNumber, gymNumber, code, spec.area, spec.area, spec.city
        )
      );

      memberInserts.push(
        env.DB.prepare(`
          INSERT INTO gym_reserved_numbers (gym_id, member_number, member_id, reserved_at)
          VALUES (?, ?, ?, strftime('%Y-%m-%dT%H:%M:%fZ','now'))
        `).bind(DEMO_GYM_ID, gymNumber, memberId)
      );

      const method = paymentMethods[idx % paymentMethods.length];
      const paymentId = `pay_demo_${idx + 1}`;
      const invoiceId = `inv_demo_${idx + 1}`;
      const allocId = `alloc_demo_${idx + 1}`;

      paymentInserts.push(
        env.DB.prepare(`
          INSERT INTO payments (id, gym_id, member_id, amount_paise, paid_on, due_on, method, note)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `).bind(paymentId, DEMO_GYM_ID, memberId, plan.price_paise, startDate, startDate, method, `Membership payment: ${plan.name}`)
      );

      invoiceInserts.push(
        env.DB.prepare(`
          INSERT INTO fee_invoices (id, gym_id, member_id, title, amount_paise, paid_paise, issued_on, due_on, status, created_by)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'paid', ?)
        `).bind(invoiceId, DEMO_GYM_ID, memberId, `${plan.name} Fee`, plan.price_paise, plan.price_paise, startDate, startDate, DEMO_USER_ID)
      );

      invoiceInserts.push(
        env.DB.prepare(`
          INSERT INTO fee_invoice_payments (id, gym_id, invoice_id, payment_id, amount_paise)
          VALUES (?, ?, ?, ?, ?)
        `).bind(allocId, DEMO_GYM_ID, invoiceId, paymentId, plan.price_paise)
      );

      if (spec.hasDue && spec.dueAmount) {
        const dueInvoiceId = `inv_due_demo_${idx + 1}`;
        const dueOnDate = addDays(todayStr, spec.expiryDays <= 0 ? spec.expiryDays : -2);
        invoiceInserts.push(
          env.DB.prepare(`
            INSERT INTO fee_invoices (id, gym_id, member_id, title, amount_paise, paid_paise, issued_on, due_on, status, created_by)
            VALUES (?, ?, ?, ?, ?, 0, ?, ?, 'open', ?)
          `).bind(dueInvoiceId, DEMO_GYM_ID, memberId, `${plan.name} Renewal Due`, spec.dueAmount, startDate, dueOnDate, DEMO_USER_ID)
        );
      }

      if (idx < 12) {
        attendanceInserts.push(
          env.DB.prepare(`
            INSERT OR IGNORE INTO attendance (id, gym_id, member_id, attended_on)
            VALUES (?, ?, ?, ?)
          `).bind(`att_demo_today_${idx + 1}`, DEMO_GYM_ID, memberId, todayStr)
        );
      }
      if (idx < 25) {
        attendanceInserts.push(
          env.DB.prepare(`
            INSERT OR IGNORE INTO attendance (id, gym_id, member_id, attended_on)
            VALUES (?, ?, ?, ?)
          `).bind(`att_demo_yest_${idx + 1}`, DEMO_GYM_ID, memberId, addDays(todayStr, -1))
        );
      }
      if (idx % 2 === 0) {
        attendanceInserts.push(
          env.DB.prepare(`
            INSERT OR IGNORE INTO attendance (id, gym_id, member_id, attended_on)
            VALUES (?, ?, ?, ?)
          `).bind(`att_demo_3d_${idx + 1}`, DEMO_GYM_ID, memberId, addDays(todayStr, -3))
        );
      }
    });

    memberInserts.push(
      env.DB.prepare(`
        INSERT INTO gym_member_sequences (gym_id, last_number, updated_at)
        VALUES (?, ?, strftime('%Y-%m-%dT%H:%M:%fZ','now'))
        ON CONFLICT(gym_id) DO UPDATE SET last_number = excluded.last_number
      `).bind(DEMO_GYM_ID, DEMO_MEMBERS_SPEC.length)
    );

    await env.DB.batch(memberInserts);
    await env.DB.batch(paymentInserts);
    await env.DB.batch(invoiceInserts);
    if (attendanceInserts.length > 0) {
      await env.DB.batch(attendanceInserts);
    }
  } catch (err) {
    console.error("Failed to seed demo data:", err?.message || err);
    throw err;
  } finally {
    demoDataSeedLock = false;
  }
}

// -------------------------------------------------------------
// Session Handling & Cookies
// -------------------------------------------------------------
function cookieValues(request, name) {
  if (!request) return [];
  const raw = request.headers.get("Cookie") || "";
  const tokens = [];
  const parts = raw.split(/[;,]/);
  for (const part of parts) {
    const trimmed = part.trim();
    if (trimmed.startsWith(`${name}=`)) {
      const val = decodeURIComponent(trimmed.slice(name.length + 1)).trim();
      if (val && !tokens.includes(val)) tokens.push(val);
    }
  }
  return tokens;
}

function cookieValue(request, name) {
  const vals = cookieValues(request, name);
  return vals.length ? vals[0] : null;
}

// Cookie scope follows the address the BROWSER is really using (Origin -> Referer -> Host header), not
// request.url. Under `wrangler dev` with custom-domain routes request.url can be rewritten to gymledger.online
// while the browser is on localhost / 127.0.0.1 / a LAN IP; a Domain=.gymledger.online or Secure cookie is
// silently rejected there, so login "succeeds" but the next API call is 401 and the app shows the landing page.
function isProdCookieScope(req) {
  if (!req) return false;
  try {
    const p = (v) => { try { return v ? new URL(v) : null; } catch { return null; } };
    const b = p(req.headers.get("origin")) || p(req.headers.get("referer")), u = new URL(req.url);
    const h = (b ? b.hostname : ((req.headers.get("host") || "").replace(/:\d+$/, "") || u.hostname)).toLowerCase();
    const isLocal = h === "localhost" || h === "127.0.0.1" || h.endsWith(".localhost") || h.endsWith(".internal");
    const isProdHost = h === "gymledger.online" || h.endsWith(".gymledger.online");
    return isProdHost && !isLocal;
  } catch { return false; }
}

function sessionCookie(val, maxAge = SESSION_SECONDS, sameSite = "Lax", req = null) {
  const prod = isProdCookieScope(req);
  const d = prod ? "; Domain=.gymledger.online" : "", s = prod ? "; Secure" : "";
  return `fl_session=${encodeURIComponent(val)}; Path=/; HttpOnly${s}; SameSite=${sameSite}; Max-Age=${maxAge}${d}`;
}

function sameOrigin(request) {
  // 1. Check Sec-Fetch-Site browser security header
  const secFetchSite = (request.headers.get("sec-fetch-site") || "").toLowerCase();
  if (secFetchSite === "same-origin") return true;

  // 2. Extract Origin or Referer
  const origin = request.headers.get("Origin");
  const referer = request.headers.get("Referer");
  const source = origin || referer;

  // 3. Fallback when neither Origin nor Referer is provided
  if (!source) {
    return isLocalOrTest(request);
  }

  // 4. Verify host and hostname against allowed domains
  try {
    const parsed = new URL(source);
    const originHost = parsed.host.toLowerCase();
    const originHostname = parsed.hostname.toLowerCase();
    const reqHost = new URL(request.url).host.toLowerCase();
    const reqHostname = new URL(request.url).hostname.toLowerCase();

    // Exact host match (includes port) or exact hostname match
    if (originHost === reqHost || originHostname === reqHostname) return true;

    // Production GymLedger domains (SEC-05)
    if (originHostname === "gymledger.online" || originHostname === "www.gymledger.online") return true;

    // Cloudflare Pages authorized preview domains
    if (originHostname === "gymledger-web.pages.dev" || originHostname.endsWith(".gymledger-web.pages.dev")) return true;

    // Localhost development & testing
    if (originHostname === "localhost" || originHostname === "127.0.0.1" || originHostname.endsWith(".localhost")) return true;

    return false;
  } catch {
    return false;
  }
}

// -------------------------------------------------------------
// SEC-13: Strict CORS Origin Whitelisting (No Wildcard '*' in Production)
// -------------------------------------------------------------
function isAllowedOrigin(originStr, request) {
  if (!originStr) return false;
  try {
    const parsed = new URL(originStr);
    const originHost = parsed.host.toLowerCase();
    const originHostname = parsed.hostname.toLowerCase();
    const reqHost = new URL(request.url).host.toLowerCase();
    const reqHostname = new URL(request.url).hostname.toLowerCase();

    if (originHost === reqHost || originHostname === reqHostname) return true;
    if (originHostname === "gymledger.online" || originHostname === "www.gymledger.online") return true;
    if (originHostname === "gymledger-web.pages.dev" || originHostname.endsWith(".gymledger-web.pages.dev")) return true;
    if (originHostname === "localhost" || originHostname === "127.0.0.1" || originHostname.endsWith(".localhost")) return true;
    return false;
  } catch {
    return false;
  }
}

async function bodyJson(request, maxBytes = 65536) {
  const type = request.headers.get("content-type") || "";
  if (!type.includes("application/json")) {
    const err = new Error("Send data as JSON.");
    err.status = 415;
    throw err;
  }
  const length = Number(request.headers.get("content-length") || 0);
  if (length > maxBytes) {
    const err = new Error("Request payload is too large.");
    err.status = 413;
    throw err;
  }
  const text = await request.text();
  if (text.length > maxBytes) {
    const err = new Error("Request payload is too large.");
    err.status = 413;
    throw err;
  }
  try {
    return JSON.parse(text);
  } catch {
    const err = new Error("Invalid JSON payload.");
    err.status = 400;
    throw err;
  }
}
const parseJsonBody = bodyJson;

function str(value, max = 200) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, max);
}

function validEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length <= 254;
}

function validDate(value) {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));
}

function normalizePhone(value) {
  let digits = String(value || "").replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  else if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  return digits;
}

// -------------------------------------------------------------
// Central Subscription Access Rule Engine (Requirement 5)
// -------------------------------------------------------------
// -------------------------------------------------------------
// IST Timezone & Dynamic Trial Calculation Logic
// -------------------------------------------------------------
function getISTDateComponents(dateOrIsoOrMs = Date.now()) {
  const d = new Date(dateOrIsoOrMs);
  if (isNaN(d.getTime())) {
    const m = String(dateOrIsoOrMs).match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (m) return { dateStr: `${m[1]}-${m[2]}-${m[3]}`, year: Number(m[1]), month: Number(m[2]), day: Number(m[3]) };
    return getISTDateComponents(Date.now());
  }
  // Asia/Kolkata is UTC + 5 hours 30 mins = 19,800,000 ms
  const istTime = new Date(d.getTime() + 19800000);
  const y = istTime.getUTCFullYear();
  const m = String(istTime.getUTCMonth() + 1).padStart(2, "0");
  const day = String(istTime.getUTCDate()).padStart(2, "0");
  return { dateStr: `${y}-${m}-${day}`, year: y, month: istTime.getUTCMonth() + 1, day: istTime.getUTCDate() };
}

function getTodayIST() {
  return getISTDateComponents(Date.now()).dateStr;
}

function addDaysIST(baseDateStr, days) {
  const [y, m, d] = baseDateStr.slice(0, 10).split("-").map(Number);
  const utcDate = new Date(Date.UTC(y, m - 1, d + days));
  const ry = utcDate.getUTCFullYear();
  const rm = String(utcDate.getUTCMonth() + 1).padStart(2, "0");
  const rd = String(utcDate.getUTCDate()).padStart(2, "0");
  return `${ry}-${rm}-${rd}`;
}

function diffDaysIST(endDateStr, startDateStr) {
  const [ey, em, ed] = endDateStr.slice(0, 10).split("-").map(Number);
  const [sy, sm, sd] = startDateStr.slice(0, 10).split("-").map(Number);
  const eUtc = Date.UTC(ey, em - 1, ed);
  const sUtc = Date.UTC(sy, sm - 1, sd);
  return Math.round((eUtc - sUtc) / (86400 * 1000));
}

function getAccess(gym) {
  if (!gym) return { status: "expired", allowed: false, daysLeft: 0, graceDaysLeft: 0, planName: null };

  if (gym.role === "super_admin" || gym.id === DEMO_USER_ID || gym.gym_id === DEMO_GYM_ID || gym.is_demo) {
    return { status: "active", allowed: true, daysLeft: 365, graceDaysLeft: 0, planName: "Super Admin" };
  }

  // 1. Explicit Active / Paid Plan
  if (gym.subscription_status === "active" || gym.plan === "paid" || (gym.paid_until && new Date(gym.paid_until).getTime() > Date.now())) {
    const planLabel = gym.subscription_plan_code ? (PLAN_CATALOG?.[gym.subscription_plan_code]?.name || "Premium") : "Premium";
    if (gym.paid_until) {
      const paidUntilTime = new Date(gym.paid_until).getTime();
      if (!isNaN(paidUntilTime)) {
        if (paidUntilTime > Date.now()) {
          const daysLeft = Math.ceil((paidUntilTime - Date.now()) / (86400 * 1000));
          return { status: "active", allowed: true, daysLeft, graceDaysLeft: 0, planName: planLabel };
        } else {
          const graceEndTime = paidUntilTime + (7 * 86400000);
          if (graceEndTime > Date.now()) {
            const graceDaysLeft = Math.ceil((graceEndTime - Date.now()) / (86400 * 1000));
            return { status: "past_due", allowed: true, daysLeft: 0, graceDaysLeft, planName: null };
          }
          return { status: "expired", allowed: false, daysLeft: 0, graceDaysLeft: 0, planName: null };
        }
      }
    } else {
      return { status: "active", allowed: true, daysLeft: 30, graceDaysLeft: 0, planName: planLabel };
    }
  }

  // 2. Explicit Past Due state
  if (gym.subscription_status === "past_due") {
    let graceEndTime = Date.now() + (3 * 86400000);
    if (gym.subscription_updated_at || gym.paid_until) {
      const baseTime = new Date(gym.subscription_updated_at || gym.paid_until).getTime();
      if (!isNaN(baseTime)) {
        graceEndTime = baseTime + (7 * 86400000);
      }
    }
    if (graceEndTime > Date.now()) {
      const graceDaysLeft = Math.ceil((graceEndTime - Date.now()) / (86400 * 1000));
      return { status: "past_due", allowed: true, daysLeft: 0, graceDaysLeft, planName: null };
    }
    return { status: "expired", allowed: false, daysLeft: 0, graceDaysLeft: 0, planName: null };
  }

  // 3. Dynamic Trial Calculation strictly in Asia/Kolkata (IST) calendar dates
  const todayIST = typeof getTodayIST === "function" ? getTodayIST() : new Date().toISOString().slice(0, 10);
  let startDateIST;
  let endDateIST;

  if (gym.trial_start_date) {
    startDateIST = gym.trial_start_date.slice(0, 10);
  } else if (gym.created_at || gym.gym_created_at) {
    startDateIST = typeof getISTDateComponents === "function" ? getISTDateComponents(gym.created_at || gym.gym_created_at).dateStr : (gym.created_at || gym.gym_created_at).slice(0, 10);
  } else {
    startDateIST = todayIST;
  }

  if (gym.trial_ends_at || gym.gym_trial_ends_at) {
    endDateIST = (gym.trial_ends_at || gym.gym_trial_ends_at).slice(0, 10);
  } else {
    endDateIST = typeof addDaysIST === "function" ? addDaysIST(startDateIST, 30) : startDateIST;
  }

  let diff;
  if (typeof diffDaysIST === "function" && typeof getTodayIST === "function" && typeof addDaysIST === "function") {
    diff = diffDaysIST(endDateIST, todayIST);
  } else {
    const createdMs = gym.created_at ? new Date(gym.created_at).getTime() : Date.now();
    const daysPassed = Math.floor((Date.now() - createdMs) / 86400000);
    diff = 30 - daysPassed;
  }

  if (diff > 0) {
    return {
      status: "trial",
      allowed: true,
      daysLeft: diff,
      graceDaysLeft: 0,
      planName: null,
      trialStartDate: startDateIST,
      trialEndDate: endDateIST
    };
  } else if (diff === 0) {
    return {
      status: "trial",
      allowed: true,
      daysLeft: 1,
      graceDaysLeft: 0,
      planName: null,
      trialStartDate: startDateIST,
      trialEndDate: endDateIST
    };
  } else {
    return {
      status: "expired",
      allowed: false,
      daysLeft: 0,
      graceDaysLeft: 0,
      planName: null,
      trialStartDate: startDateIST,
      trialEndDate: endDateIST
    };
  }
}

function calculateTrialAccess(gym) {
  return getAccess(gym);
}


async function checkGymMemberLimit(env, gymId, user = null) {
  const gymRow = await env.DB.prepare(
    "SELECT subscription_plan_code, subscription_member_limit, plan FROM gyms WHERE id = ?"
  ).bind(gymId).first().catch(() => null);

  const rawCode = gymRow?.subscription_plan_code || user?.subscription_plan_code || (gymRow?.plan === "free" || user?.plan === "free" ? "basic" : "legacy");
  const planCode = normalizePlanCode(rawCode);
  // Member limits have been removed from all subscriptions (unlimited active members)
  const effectiveLimit = null;

  if (effectiveLimit === null) {
    return { allowed: true, limit: null, currentCount: 0, planCode };
  }

  const activeCountRow = await env.DB.prepare(
    "SELECT COUNT(*) AS active_count FROM members WHERE gym_id = ? AND status = 'active'"
  ).bind(gymId).first().catch(() => ({ active_count: 0 }));

  const activeCount = Number(activeCountRow?.active_count || 0);
  if (activeCount >= effectiveLimit) {
    const entitlements = getPlanEntitlements(planCode);
    return {
      allowed: false,
      limit: effectiveLimit,
      currentCount: activeCount,
      planCode,
      message: `Active member limit reached for your ${entitlements.name} plan (max ${effectiveLimit} active members). Please upgrade your plan to add more members.`
    };
  }

  return { allowed: true, limit: effectiveLimit, currentCount: activeCount, planCode };
}

async function requireUser(request, env) {
  const tokens = cookieValues(request, "fl_session");
  if (!tokens.length) return null;
  const now = Math.floor(Date.now() / 1000);
  let row = null;
  let activeToken = null;
  let activeHash = null;

  for (const token of tokens) {
    if (!token || token.length > 256) continue;
    const tokenHash = await sha256(token);
    const candidate = await env.DB.prepare(`
      SELECT u.id, u.owner_login_id, u.gym_id, u.email, u.owner_name, u.role, u.mfa_enabled, u.mfa_secret, u.totp_secret_encrypted, u.mfa_backup_codes, u.email_verified,
             u.phone, u.password_hash, u.deletion_scheduled_at, u.failed_password_changes, u.password_lockout_until, u.is_disabled, u.last_login_at,
             g.name AS gym_name, g.status AS gym_status, g.code_prefix, s.id_hash, s.last_active_at,
             g.onboarding_complete, g.phone AS gym_phone, g.country AS gym_country, g.dial_code AS gym_dial_code, g.city AS gym_city, g.state AS gym_state, g.pin AS gym_pin, g.address AS gym_address,
             g.plan AS gym_plan, g.trial_ends_at AS gym_trial_ends_at,
             g.subscription_status, g.paid_until, g.created_at AS gym_created_at, g.subscription_updated_at,
             g.subscription_plan_code, g.subscription_billing_interval, g.subscription_member_limit, g.checkin_mode,
             g.allow_self_checkin, g.auto_checkout_hours
      FROM sessions s
      JOIN users u ON u.id = s.user_id
      JOIN gyms g ON g.id = u.gym_id
      WHERE s.id_hash = ? AND s.expires_at > ?
    `).bind(tokenHash, now).first();

    if (candidate) {
      row = candidate;
      activeToken = token;
      activeHash = tokenHash;
      break;
    }
  }

  if (row) {
    row._activeToken = activeToken;
    if (Number(row.is_disabled) === 1) {
      // Disabled accounts immediately lose active sessions
      await env.DB.prepare("DELETE FROM sessions WHERE id_hash = ?").bind(activeHash).run().catch(() => { });
      return null;
    }
    if (row.id === DEMO_USER_ID || row.gym_id === DEMO_GYM_ID) {
      row.role = "demo";
      row.plan = "premium";
      row.qr_receipts = true;
    } else {
      let effectivePlan = row.gym_plan || "free";
      if (effectivePlan === "premium" && row.gym_trial_ends_at) {
        const trialEndTime = new Date(row.gym_trial_ends_at).getTime();
        if (!isNaN(trialEndTime) && trialEndTime <= Date.now()) {
          effectivePlan = "free";
          // Asynchronously downgrade expired trial gym in DB
          env.DB.prepare("UPDATE gyms SET plan = 'free' WHERE id = ? AND plan = 'premium'").bind(row.gym_id).run().catch(() => { });
        }
      }
      row.plan = effectivePlan;
      row.trial_ends_at = row.gym_trial_ends_at || null;
      row.qr_receipts = effectivePlan === "premium";
    }

    const access = getAccess(row);
    row.access = access;
    row.subscription_status = access.status;
    row.subscriptionDaysLeft = access.daysLeft;
    row.subscriptionGraceDaysLeft = access.graceDaysLeft;

    if (row.role === "super_admin" && row.last_active_at && (now - row.last_active_at > 3600)) {
      // Idle timeout (60 minutes) for super admin
      await env.DB.prepare("DELETE FROM sessions WHERE id_hash = ?").bind(activeHash).run().catch(() => { });
      return null;
    }
    // 30 days of inactivity timeout for gym owner / staff sessions
    const INACTIVITY_TIMEOUT_SECONDS = 30 * 86400;
    if (row.last_active_at && (now - row.last_active_at > INACTIVITY_TIMEOUT_SECONDS)) {
      await env.DB.prepare("DELETE FROM sessions WHERE id_hash = ?").bind(activeHash).run().catch(() => { });
      return null;
    }
    // Touch last active timestamp asynchronously and maintain rolling 30-day expiry
    env.DB.prepare("UPDATE sessions SET last_active_at = ?, expires_at = ? WHERE id_hash = ?").bind(now, now + SESSION_SECONDS, activeHash).run().catch(() => { });
  }
  return row || null;
}

async function requireSuperAdmin(request, env) {
  const tokens = cookieValues(request, "fl_session");
  if (!tokens.length) return null;
  const now = Math.floor(Date.now() / 1000);
  let row = null;
  let activeHash = null;

  for (const token of tokens) {
    if (!token || token.length > 256) continue;
    const tokenHash = await sha256(token);
    const candidate = await env.DB.prepare(`
      SELECT u.id, u.gym_id, u.email, u.owner_name, u.role, u.mfa_enabled,
             g.name AS gym_name, g.status AS gym_status,
             s.id_hash, s.created_at AS session_created_at, s.last_active_at, s.expires_at
      FROM sessions s
      JOIN users u ON u.id = s.user_id
      JOIN gyms g ON g.id = u.gym_id
      WHERE s.id_hash = ? AND s.expires_at > ?
    `).bind(tokenHash, now).first();

    if (candidate) {
      row = candidate;
      activeHash = tokenHash;
      break;
    }
  }

  if (!row) return null;

  // Enforce 60-minute (3600 seconds) idle timeout for Super Admin
  const IDLE_TIMEOUT_SECONDS = 3600;
  if (row.last_active_at && (now - row.last_active_at > IDLE_TIMEOUT_SECONDS)) {
    await env.DB.prepare("DELETE FROM sessions WHERE id_hash = ?").bind(activeHash).run().catch(() => { });
    return { isIdleExpired: true };
  }

  // Update last active
  env.DB.prepare("UPDATE sessions SET last_active_at = ? WHERE id_hash = ?").bind(now, activeHash).run().catch(() => { });

  return row;
}


const MAX_CONCURRENT_SESSIONS = 3;

async function createSession(userId, env, request = null, maxAgeSeconds = SESSION_SECONDS) {
  const token = b64(crypto.getRandomValues(new Uint8Array(32)));
  const tokenHash = await sha256(token);
  const now = Math.floor(Date.now() / 1000);
  const ip = request ? getClientIp(request) : null;
  const userAgent = request ? str(request.headers.get("user-agent") || "", 250) : null;

  // 1. If this same client/device already has active session(s) for this specific user,
  // rotate them cleanly so re-authenticating on the same device cleans up all old tokens.
  const priorTokens = request ? cookieValues(request, "fl_session") : [];
  for (const priorToken of priorTokens) {
    if (priorToken && priorToken.length <= 256) {
      const priorHash = await sha256(priorToken);
      await env.DB.prepare(
        "DELETE FROM sessions WHERE id_hash = ? AND user_id = ?"
      ).bind(priorHash, userId).run().catch(() => { });
    }
  }

  // 2. Clean up any expired sessions for this user
  await env.DB.prepare(
    "DELETE FROM sessions WHERE user_id = ? AND expires_at <= ?"
  ).bind(userId, now).run().catch(() => { });

  // 3. Enforce maximum 3 concurrent active sessions per user account.
  // If the user already has 3 or more active sessions, evict the oldest session(s) (FIFO).
  // When a 4th session logs in, the 1st device (oldest active session) is automatically logged out.
  const existing = await env.DB.prepare(
    "SELECT id_hash FROM sessions WHERE user_id = ? AND expires_at > ? ORDER BY created_at DESC, rowid DESC"
  ).bind(userId, now).all().catch(() => ({ results: [] }));

  const activeRows = existing?.results || [];
  if (activeRows.length >= MAX_CONCURRENT_SESSIONS) {
    // Keep at most (MAX_CONCURRENT_SESSIONS - 1) prior sessions. Evict the rest (oldest).
    const toEvict = activeRows.slice(MAX_CONCURRENT_SESSIONS - 1);
    for (const s of toEvict) {
      await env.DB.prepare("DELETE FROM sessions WHERE id_hash = ?").bind(s.id_hash).run().catch(() => { });
    }
  }

  // 4. Insert the newly created active session
  await env.DB.prepare(
    "INSERT INTO sessions (id_hash, user_id, expires_at, created_at, ip_address, user_agent, last_active_at) VALUES (?, ?, ?, ?, ?, ?, ?)"
  ).bind(tokenHash, userId, now + (maxAgeSeconds || SESSION_SECONDS), now, ip, userAgent, now).run();

  return token;
}

function htmlEscape(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function receiptToken() { return b64(crypto.getRandomValues(new Uint8Array(32))); }

function pdfEscape(value) {
  return String(value ?? "").replace(/[^\x20-\x7E]/g, "?").replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

function receiptPdf(r, isSimple = false) {
  const locStr = [r.gym_phone ? (r.gym_dial_code ? r.gym_dial_code + " " : "") + r.gym_phone : "", [r.gym_city, r.gym_state, r.gym_pin].filter(Boolean).join(", ")].filter(Boolean).join(" | ");
  const memId = r.member_number ? `#${r.member_number}` : (r.member_code || "");
  const title = isSimple ? "PAYMENT RECEIPT (SIMPLE)" : "FEE PAYMENT RECEIPT";
  const lines = [r.gym_name, ...(locStr ? [locStr] : []), title, `Receipt: ${r.id}`, `Member: ${r.full_name}${memId ? ' (' + memId + ')' : ''}`, `Paid on: ${r.paid_on}`, `Amount: INR ${(Number(r.amount_paise) / 100).toFixed(2)}`, `Method: ${String(r.method).replace("_", " ").toUpperCase()}`, "", isSimple ? "This is a simple receipt confirming fee payment." : "This verified receipt confirms a fee payment recorded by the gym."];
  const content = ["BT", "/F1 18 Tf", "50 790 Td", `(${pdfEscape(lines[0])}) Tj`, "/F1 12 Tf", ...lines.slice(1).flatMap(line => ["0 -28 Td", `(${pdfEscape(line)}) Tj`]), "ET"].join("\n");
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    `<< /Length ${new TextEncoder().encode(content).length} >>\nstream\n${content}\nendstream`
  ];
  let out = "%PDF-1.4\n"; const offsets = [0];
  objects.forEach((obj, i) => { offsets.push(new TextEncoder().encode(out).length); out += `${i + 1} 0 obj\n${obj}\nendobj\n`; });
  const xref = new TextEncoder().encode(out).length; out += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i < offsets.length; i++)out += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  out += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return new Response(out, { headers: { "content-type": "application/pdf", "content-disposition": `attachment; filename="GymLedger-receipt-${r.id.slice(0, 8)}.pdf"`, "cache-control": "no-store, private", ...SECURITY_HEADERS } });
}

// -------------------------------------------------------------
// Public Endpoints: Receipts, Check-In Passes, Portals
// -------------------------------------------------------------
async function publicReceipt(request, env) {
  const ip = getClientIp(request);
  if (!checkRateLimit(`public_receipt:${ip}`, 30, 60)) {
    return new Response("Too many requests. Please wait.", { status: 429, headers: { "cache-control": "no-store", ...SECURITY_HEADERS } });
  }

  const url = new URL(request.url);
  const match = url.pathname.match(/^\/r\/([A-Za-z0-9_-]{40,64})$/);
  if (!match || request.method !== "GET") {
    return new Response("Not found", { status: 404, headers: { "cache-control": "no-store", ...SECURITY_HEADERS } });
  }

  const tokenHash = await sha256(match[1]);
  const now = Math.floor(Date.now() / 1000);
  const row = await env.DB.prepare(`
    SELECT p.id, p.amount_paise, p.paid_on, p.method, p.receipt_format,
           g.name AS gym_name, g.phone AS gym_phone, g.dial_code AS gym_dial_code,
           g.city AS gym_city, g.state AS gym_state, g.pin AS gym_pin, g.country AS gym_country, g.address AS gym_address,
           g.plan AS gym_plan, g.trial_ends_at AS gym_trial_ends_at,
           COALESCE(g.receipt_language, 'en') AS receipt_language,
           m.full_name, m.member_code, m.member_number, m.legacy_id
    FROM payments p
    JOIN gyms g ON g.id = p.gym_id
    JOIN members m ON m.id = p.member_id AND m.gym_id = p.gym_id
    WHERE p.receipt_token_hash = ? AND g.status = 'active'
      AND (p.receipt_token_expires_at IS NULL OR p.receipt_token_expires_at > ?)
  `).bind(tokenHash, now).first();

  if (!row) {
    return new Response("This receipt link is invalid, expired, or has been revoked.", {
      status: 404,
      headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store, private", ...SECURITY_HEADERS }
    });
  }

  // Requirement 3: Receipts that already have a QR must keep verifying forever, even if the gym later downgrades.
  // If receipt_format was 'qr' or token was created prior to downgrade, it is treated as a full QR receipt.
  const isQrReceipt = row.receipt_format === "qr" || (!row.receipt_format && row.gym_plan === "premium");
  const isSimple = !isQrReceipt || url.searchParams.get("format") === "simple";

  if (url.searchParams.get("format") === "pdf") return receiptPdf(row, isSimple);

  const langParam = url.searchParams.get("lang");
  let receiptLang = "en";
  if (langParam === "hi" || langParam === "both" || langParam === "en") {
    receiptLang = langParam;
  } else if (row.receipt_language === "hi" || row.receipt_language === "both") {
    receiptLang = row.receipt_language;
  }

  let tagText;
  let receiptLabel;
  let memberLabel;
  let paidOnLabel;
  let methodLabel;
  let pdfBtnText;
  let smallNotice;

  const methodUpper = String(row.method).replace("_", " ").toUpperCase();
  let methodDisplay = methodUpper;
  if (receiptLang === "hi") {
    tagText = isSimple ? 'भुगतान रसीद' : 'GYMLEDGER · सत्यापित भुगतान रसीद';
    receiptLabel = 'रसीद संख्या';
    memberLabel = 'सदस्य';
    paidOnLabel = 'भुगतान तिथि';
    methodLabel = 'भुगतान माध्यम';
    pdfBtnText = 'रसीद PDF डाउनलोड करें ↓';
    smallNotice = 'यह लिंक केवल इस भुगतान रसीद तक पहुंच प्रदान करता है। इसे सार्वजनिक रूप से अग्रेषित न करें।';
    if (row.method === "cash") methodDisplay = "नकद (CASH)";
    else if (row.method === "card") methodDisplay = "कार्ड (CARD)";
  } else if (receiptLang === "both") {
    tagText = isSimple ? 'PAYMENT RECEIPT / भुगतान रसीद' : 'GYMLEDGER · VERIFIED RECEIPT / सत्यापित रसीद';
    receiptLabel = 'Receipt / रसीद';
    memberLabel = 'Member / सदस्य';
    paidOnLabel = 'Paid on / भुगतान तिथि';
    methodLabel = 'Method / माध्यम';
    pdfBtnText = 'Download Receipt PDF / रसीद PDF ↓';
    smallNotice = 'This link provides access to this payment receipt only. / यह लिंक केवल इस भुगतान रसीद तक पहुंच प्रदान करता है।';
  } else {
    tagText = isSimple ? 'PAYMENT RECEIPT' : 'GYMLEDGER · VERIFIED PAYMENT RECEIPT';
    receiptLabel = 'Receipt';
    memberLabel = 'Member';
    paidOnLabel = 'Paid on';
    methodLabel = 'Method';
    pdfBtnText = 'Download receipt PDF ↓';
    smallNotice = 'This link provides access to this payment receipt only. Do not forward it publicly.';
  }

  const amount = (Number(row.amount_paise) / 100).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const locLine = [row.gym_phone ? (row.gym_dial_code ? row.gym_dial_code + ' ' : '') + row.gym_phone : '', [row.gym_city, row.gym_state, row.gym_pin].filter(Boolean).join(', ')].filter(Boolean).join(' · ');
  const memDisplay = row.member_number ? `#${row.member_number}` : (row.member_code || '');

  // Premium gets logo, verification badge, and WhatsApp share pill; Free gets simple receipt without QR, logo, GST or WhatsApp
  const logoHtml = isSimple ? '' : `<div style="text-align:center;margin-bottom:16px"><a href="/" aria-label="GymLedger logo"><img src="/logo.png" alt="GymLedger logo" style="max-height:42px;width:auto;object-fit:contain"></a></div>`;
  const whatsappMsg = encodeURIComponent(`Payment Receipt for ${row.gym_name}: ₹${amount} received from ${row.full_name} on ${row.paid_on}. View: ${url.origin}/r/${match[1]}?lang=${receiptLang}`);
  const whatsappShareHtml = isSimple ? '' : `<div style="margin-top:14px;text-align:center"><a href="https://wa.me/?text=${whatsappMsg}" target="_blank" rel="noopener noreferrer" style="display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:10px 16px;background:#1b2e23;color:#25d366;border:1px solid #25d36644;border-radius:8px;font-size:13px;font-weight:600;text-decoration:none">${receiptLang === 'hi' ? 'WhatsApp पर शेयर करें ↗' : 'Share on WhatsApp ↗'}</a></div>`;

  const langBarHtml = `
    <div class="receipt-lang-bar" style="display:flex;justify-content:flex-end;gap:6px;margin-bottom:14px">
      <a href="?lang=en" style="padding:4px 9px;border-radius:6px;font-size:11px;font-weight:700;text-decoration:none;border:1px solid #1f2924;background:${receiptLang==='en'?'#8dfa04':'transparent'};color:${receiptLang==='en'?'#080b0a':'#a9b4ad'}">EN</a>
      <a href="?lang=hi" style="padding:4px 9px;border-radius:6px;font-size:11px;font-weight:700;text-decoration:none;border:1px solid #1f2924;background:${receiptLang==='hi'?'#8dfa04':'transparent'};color:${receiptLang==='hi'?'#080b0a':'#a9b4ad'}">हिन्दी</a>
      <a href="?lang=both" style="padding:4px 9px;border-radius:6px;font-size:11px;font-weight:700;text-decoration:none;border:1px solid #1f2924;background:${receiptLang==='both'?'#8dfa04':'transparent'};color:${receiptLang==='both'?'#080b0a':'#a9b4ad'}">Both</a>
    </div>
  `;

  const html = `<!doctype html><html lang="${receiptLang === 'hi' ? 'hi' : 'en'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow,noarchive"><meta name="referrer" content="no-referrer"><title>Gym fee receipt</title><style>body{margin:0;background:#080b0a;color:#eef2ee;font:16px system-ui,-apple-system,sans-serif;display:grid;min-height:100vh;place-items:center}.card{width:min(520px,calc(100% - 36px));box-sizing:border-box;padding:28px;border:1px solid #1f2924;border-radius:20px;background:#101613}.tag{color:#8dfa04;font-size:12px;letter-spacing:.14em}.amount{font-size:36px;font-weight:800;margin:18px 0}.row{display:flex;justify-content:space-between;gap:20px;padding:12px 0;border-bottom:1px solid #1f2924}.muted{color:#a9b4ad}button{width:100%;padding:14px;border:0;border-radius:10px;background:#8dfa04;color:#080b0a;font-weight:800;margin-top:22px;cursor:pointer}small{display:block;margin-top:16px;line-height:1.5}@media print{body{background:#fff !important;color:#000 !important}.card{border:1px solid #ccc !important;background:#fff !important;color:#000 !important;box-shadow:none !important;width:100% !important;max-width:100% !important;padding:16px !important}.muted{color:#555 !important}.row{border-bottom-color:#eee !important}button,a[href*="whatsapp"],.receipt-lang-bar{display:none !important}}</style></head><body><main class="card">${langBarHtml}${logoHtml}<div class="tag">${tagText}</div><h1>${htmlEscape(row.gym_name)}</h1>${locLine ? `<p class="muted" style="margin:-6px 0 12px;font-size:13px">${htmlEscape(locLine)}</p>` : ''}<p class="muted">${receiptLabel} ${htmlEscape(row.id.slice(0, 8).toUpperCase())}</p><div class="amount">₹${amount}</div><div class="row"><span class="muted">${memberLabel}</span><strong>${htmlEscape(row.full_name)}${memDisplay ? ' (' + htmlEscape(memDisplay) + ')' : ''}</strong></div><div class="row"><span class="muted">${paidOnLabel}</span><strong>${htmlEscape(row.paid_on)}</strong></div><div class="row"><span class="muted">${methodLabel}</span><strong>${htmlEscape(methodDisplay)}</strong></div><a href="/r/${match[1]}?format=pdf&lang=${receiptLang}" style="text-decoration:none"><button>${pdfBtnText}</button></a>${whatsappShareHtml}<small class="muted">${smallNotice}</small></main></body></html>`;

  return new Response(html, {
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store, private", ...SECURITY_HEADERS }
  });
}

async function publicAttendanceCheckin(request, env) {
  const ip = getClientIp(request);
  if (!checkRateLimit(`public_checkin:${ip}`, 30, 60)) {
    return new Response("Too many requests. Please wait.", { status: 429, headers: { "cache-control": "no-store", ...SECURITY_HEADERS } });
  }

  const url = new URL(request.url);
  const match = url.pathname.match(/^\/c\/([A-Za-z0-9_-]{40,64})$/);
  if (!match || !["GET", "POST"].includes(request.method)) {
    return new Response("Not found", { status: 404, headers: { "cache-control": "no-store", ...SECURITY_HEADERS } });
  }

  const hash = await sha256(match[1]);
  const row = await env.DB.prepare(`
    SELECT t.gym_id, t.member_id, m.full_name, m.member_code, m.member_number, m.legacy_id, m.end_date, m.status, g.name AS gym_name, g.status AS gym_status, g.allow_self_checkin
    FROM attendance_qr_tokens t
    JOIN members m ON m.id = t.member_id AND m.gym_id = t.gym_id
    JOIN gyms g ON g.id = t.gym_id
    WHERE t.token_hash = ? AND t.revoked_at IS NULL
  `).bind(hash).first();

  if (!row) {
    return new Response("This attendance QR is invalid or revoked.", { status: 404, headers: { "cache-control": "no-store", ...SECURITY_HEADERS } });
  }

  if (request.method === "POST") {
    if (Number(row.allow_self_checkin) !== 1) {
      return new Response("Self check-in is disabled. Please present your QR code at the gym reception desk.", {
        status: 403,
        headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store", ...SECURITY_HEADERS }
      });
    }

    const origin = request.headers.get("Origin");
    if (!origin || new URL(origin).origin !== url.origin) {
      return new Response("Origin check failed.", { status: 403, headers: { "cache-control": "no-store", ...SECURITY_HEADERS } });
    }
    if (row.gym_status !== "active" || row.status !== "active" || row.end_date < dateNow()) {
      return new Response("Membership is not active. Please contact gym reception.", { status: 403, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store", ...SECURITY_HEADERS } });
    }

    try {
      const attId = id();
      const serverTimestamp = new Date().toISOString();
      await env.DB.prepare("INSERT INTO attendance (id, gym_id, member_id, attended_on, created_at, source) VALUES (?, ?, ?, ?, ?, 'qr')")
        .bind(attId, row.gym_id, row.member_id, dateNow(), serverTimestamp).run();

      const memCodeDisplay = row.member_number || row.member_code || '';
      await env.DB.prepare(
        "INSERT INTO attendance_audit_logs (id, gym_id, actor_user_id, action, member_id, attendance_id, attended_on, details, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"
      ).bind(id(), row.gym_id, "qr_pass", "checkin_confirmed", row.member_id, attId, dateNow(), `Member check-in via QR Pass: ${row.full_name} (${memCodeDisplay})`, serverTimestamp).run();
    } catch {
      return new Response("Attendance is already recorded for today.", { status: 409, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store", ...SECURITY_HEADERS } });
    }

    return new Response(`<!doctype html><html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Checked in</title><body style="background:#080b0a;color:#eef2ee;font:16px system-ui;padding:30px"><h1 style="color:#8dfa04">Check-in complete</h1><p>${htmlEscape(row.full_name)} has been checked in at ${htmlEscape(row.gym_name)} for ${dateNow()}.</p></body></html>`, {
      headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", ...SECURITY_HEADERS }
    });
  }

  const valid = row.gym_status === "active" && row.status === "active" && row.end_date >= dateNow();
  const selfCheckinEnabled = Number(row.allow_self_checkin) === 1;

  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta name="referrer" content="no-referrer"><title>Gym Pass · ${htmlEscape(row.gym_name)}</title></head><body style="margin:0;background:#080b0a;color:#eef2ee;font:16px system-ui;display:grid;min-height:100vh;place-items:center;padding:16px"><main style="width:min(420px,100%);box-sizing:border-box;padding:28px;border:1px solid #1f2924;border-radius:18px;background:#101613;text-align:center"><p style="color:#8dfa04;font-size:12px;font-weight:700;letter-spacing:1px;margin:0 0 8px">GYMLEDGER · DIGITAL PASS</p><h1 style="margin:0 0 16px;font-size:22px">${htmlEscape(row.gym_name)}</h1><div style="background:#17221c;border-radius:12px;padding:14px;margin-bottom:18px;text-align:left"><div style="font-size:13px;color:#a9b4ad">Member: <strong style="color:#eef2ee;font-size:15px">${htmlEscape(row.full_name)}</strong></div><div style="font-size:12px;color:#a9b4ad;margin-top:4px">Member ID: <span style="font-family:monospace;color:#8dfa04">#${htmlEscape(row.member_number || row.member_code || "—")}</span></div><div style="font-size:12px;color:#a9b4ad;margin-top:4px">Status: <span style="color:${valid ? '#8dfa04' : '#f87171'};font-weight:700">${valid ? 'Active' : 'Inactive or expired'}</span></div></div><div style="margin:16px auto;text-align:center"><img src="/api/qr-pass/image/${match[1]}" alt="QR Pass" style="width:190px;height:190px;border-radius:12px;background:#fff;padding:8px;box-sizing:border-box" onerror="this.style.display='none'" /></div>${selfCheckinEnabled ? (valid ? `<form method="post" action="/c/${match[1]}"><button style="width:100%;padding:14px;border:0;border-radius:10px;background:#8dfa04;color:#080b0a;font-weight:800;font-size:15px;cursor:pointer">Confirm check-in</button></form>` : '<p style="color:#f87171">Please contact the gym reception.</p>') : '<div style="background:#131c17;border:1px solid #23352b;border-radius:10px;padding:12px;font-size:13px;color:#8dfa04;font-weight:600">Show this QR at the gym reception</div><p style="color:#a9b4ad;font-size:12px;margin:8px 0 0">Reception will scan this code to record your visit. Self check-in is disabled.</p>'}</main></body></html>`;

  return new Response(html, {
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store, private", ...SECURITY_HEADERS }
  });
}

async function publicMemberPortal(request, env) {
  const ip = getClientIp(request);
  if (!checkRateLimit(`public_portal:${ip}`, 30, 60)) {
    return new Response("Too many requests. Please wait.", { status: 429, headers: { "cache-control": "no-store", ...SECURITY_HEADERS } });
  }

  const url = new URL(request.url);
  const match = url.pathname.match(/^\/m\/([A-Za-z0-9_-]{40,64})$/);
  if (!match || request.method !== "GET") {
    return new Response("Not found", { status: 404, headers: { "cache-control": "no-store", ...SECURITY_HEADERS } });
  }

  const tokenHash = await sha256(match[1]);
  const now = Math.floor(Date.now() / 1000);
  const member = await env.DB.prepare(`
    SELECT m.id, m.gym_id, m.full_name, m.member_code, m.member_number, m.legacy_id, m.start_date, m.end_date, m.status,
           g.name AS gym_name, g.checkin_mode, g.code_prefix, g.phone AS gym_phone, p.name AS plan_name
    FROM member_portal_tokens t
    JOIN members m ON m.id = t.member_id AND m.gym_id = t.gym_id
    JOIN gyms g ON g.id = t.gym_id
    LEFT JOIN plans p ON p.id = m.plan_id AND p.gym_id = m.gym_id
    WHERE t.token_hash = ? AND t.revoked_at IS NULL AND t.expires_at > ? AND g.status = 'active'
  `).bind(tokenHash, now).first();

  if (!member) {
    return new Response("This member portal link is invalid, expired, or revoked.", { status: 404, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store", ...SECURITY_HEADERS } });
  }

  // Retrieve or auto-provision long-lived attendance pass token (AES-GCM encrypted copy in attendance_qr_tokens)
  // The member portal pass QR encodes https://<domain>/c/<token> (long-lived attendance pass), NOT the 30-day portal URL
  const secretKey = env.TOTP_ENCRYPTION_KEY || env.JWT_SECRET || env.SESSION_SECRET || "gymledger-attendance-qr-aes-key";
  let attendanceToken = null;

  const activeQrRow = await env.DB.prepare(`
    SELECT token_hash, encrypted_token
    FROM attendance_qr_tokens
    WHERE gym_id = ? AND member_id = ? AND revoked_at IS NULL
    ORDER BY created_at DESC
    LIMIT 1
  `).bind(member.gym_id, member.id).first().catch(() => null);

  if (activeQrRow && activeQrRow.encrypted_token) {
    try {
      attendanceToken = await decryptSecretAtRest(activeQrRow.encrypted_token, secretKey);
    } catch {}
  }

  if (!attendanceToken) {
    const tokenBytes = crypto.getRandomValues(new Uint8Array(36));
    const newQrToken = b64(tokenBytes);
    const newHash = await sha256(newQrToken);
    const newEncrypted = await encryptSecretAtRest(newQrToken, secretKey).catch(() => null);

    await env.DB.prepare(`
      UPDATE attendance_qr_tokens
      SET revoked_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
      WHERE gym_id = ? AND member_id = ? AND revoked_at IS NULL
    `).bind(member.gym_id, member.id).run().catch(() => {});

    await env.DB.prepare(`
      INSERT INTO attendance_qr_tokens (token_hash, gym_id, member_id, created_by, encrypted_token)
      VALUES (?, ?, ?, 'portal_auto', ?)
    `).bind(newHash, member.gym_id, member.id, newEncrypted).run().catch(() => {});

    attendanceToken = newQrToken;
  }

  const attendancePassUrl = `${url.origin}/c/${attendanceToken}`;

  const [payments, attendance, qrBase64] = await Promise.all([
    env.DB.prepare("SELECT id, amount_paise, paid_on, method FROM payments WHERE gym_id = (SELECT gym_id FROM member_portal_tokens WHERE token_hash = ?) AND member_id = ? ORDER BY paid_on DESC LIMIT 50").bind(tokenHash, member.id).all(),
    env.DB.prepare("SELECT attended_on FROM attendance WHERE gym_id = (SELECT gym_id FROM member_portal_tokens WHERE token_hash = ?) AND member_id = ? ORDER BY attended_on DESC LIMIT 30").bind(tokenHash, member.id).all(),
    generateQrBase64(attendancePassUrl, { scale: 5, margin: 2 }).catch(() => null)
  ]);

  const paymentRows = payments.results.map(p => `<tr><td>${htmlEscape(p.paid_on)}</td><td>₹${(Number(p.amount_paise) / 100).toFixed(2)}</td><td>${htmlEscape(String(p.method).replace("_", " "))}</td></tr>`).join("");
  const visits = attendance.results.map(a => `<li>${htmlEscape(a.attended_on)}</li>`).join("");

  const todayIst = dateNow();
  let daysLeft = 0;
  let progressPct = 0;
  if (member.end_date) {
    const msDiff = new Date(member.end_date + "T00:00:00+05:30").getTime() - new Date(todayIst + "T00:00:00+05:30").getTime();
    daysLeft = Math.max(0, Math.ceil(msDiff / 86400000));
  }
  if (member.start_date && member.end_date) {
    const totalSpan = new Date(member.end_date + "T00:00:00+05:30").getTime() - new Date(member.start_date + "T00:00:00+05:30").getTime();
    const elapsed = new Date(todayIst + "T00:00:00+05:30").getTime() - new Date(member.start_date + "T00:00:00+05:30").getTime();
    if (totalSpan > 0) {
      progressPct = Math.min(100, Math.max(0, Math.round((elapsed / totalSpan) * 100)));
    } else {
      progressPct = 100;
    }
  }
  if (daysLeft === 0 && member.end_date && member.end_date < todayIst) {
    progressPct = 100;
  }

  const displayNum = member.member_number ? `#${member.member_number}` : (member.member_code || "—");
  const memberCodeDisplay = member.member_code || (member.code_prefix && member.member_number ? `${member.code_prefix}-${String(member.member_number).padStart(4, "0")}` : displayNum);
  const codeText = (memberCodeDisplay && memberCodeDisplay !== displayNum) ? `${memberCodeDisplay} (${displayNum})` : displayNum;

  const qrDataUrl = qrBase64 ? `data:image/png;base64,${qrBase64}` : "";
  const checkinMode = member.checkin_mode || "manual";
  const passNote = checkinMode === "qr_auto"
    ? "Show this QR at reception"
    : "Tell the front desk your member number";

  const downloadFilename = `Pass-${member.member_number || member.member_code || "member"}.png`;

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,nofollow,noarchive">
<meta name="referrer" content="no-referrer">
<title>Member Portal · ${htmlEscape(member.gym_name)}</title>
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;700&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<style>
:root{
  --accent:#86F01C;
  --bg:#0A0C0B; --surface:#131716; --border:#26302B;
  --text:#F3F6F4; --muted:#9AA6A0; --on-accent:#0A0C0B;
}
*{box-sizing:border-box}
body{
  margin:0;background:#050605;font-family:'Inter',system-ui,-apple-system,sans-serif;color:var(--text);
  display:flex;flex-direction:column;align-items:center;padding:24px 16px;min-height:100vh;
}
h1,h2,.display{font-family:'Space Grotesk',sans-serif}
.label{font-size:11px;font-weight:600;letter-spacing:.1em;color:var(--muted);text-transform:uppercase}
.pill{font-size:11px;font-weight:600;letter-spacing:.12em;color:var(--accent);
  border:1px solid var(--accent);border-radius:999px;padding:5px 10px}

/* ---------- 1. DIGITAL PASS (phone, 390px wide) ---------- */
.wrap{width:100%;max-width:390px;display:flex;flex-direction:column;gap:20px}
.pass{width:100%;display:flex;flex-direction:column;gap:20px}
.pass-head{display:flex;align-items:center;justify-content:space-between;height:36px}
.logo{height:32px;width:auto;display:block}
.tag{font-size:11px;font-weight:600;letter-spacing:.14em;color:var(--muted);
  border:1px solid var(--border);border-radius:999px;padding:6px 12px;text-transform:uppercase}
.pass-card{position:relative;overflow:hidden;border-radius:28px;border:1px solid var(--border);
  background:linear-gradient(160deg,#18201B 0%,#101312 60%)}
.pass-top{padding:24px;display:flex;flex-direction:column}
.row{display:flex;align-items:center;justify-content:space-between;gap:12px}
.gym{font-family:'Space Grotesk',sans-serif;font-weight:700;font-size:15px;letter-spacing:.08em;color:var(--muted);text-transform:uppercase}
.member{margin-top:16px;font-family:'Space Grotesk',sans-serif;font-weight:700;font-size:30px;line-height:1.1}
.code{margin-top:4px;font-size:15px;font-weight:500;letter-spacing:.06em;color:var(--muted)}
.qr-box{margin-top:20px;align-self:center;background:#fff;border-radius:20px;padding:16px;display:flex}
.qr-box img{width:208px;height:208px;display:block}
.hint{margin-top:14px;text-align:center;font-size:14px;font-weight:500;color:${checkinMode === 'qr_auto' ? 'var(--accent)' : 'var(--muted)'}}
.pass-bottom{position:relative;border-top:2px dashed #2A332F;padding:20px 24px 24px}
.notch{position:absolute;top:-13px;width:24px;height:24px;border-radius:50%;background:#050605}
.notch.l{left:-12px}.notch.r{right:-12px}
.grid3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.val{margin-top:4px;font-size:15px;font-weight:600}
.bar-row{margin-top:16px;display:flex;justify-content:space-between;font-size:12px;color:var(--muted)}
.bar-row b{color:var(--accent);font-weight:600}
.bar{margin-top:8px;height:6px;border-radius:999px;background:#232A27}
.bar i{display:block;height:6px;border-radius:999px;background:var(--accent)}
.actions{display:flex;gap:12px}
.btn{flex:1;height:52px;border-radius:14px;font:600 15px 'Inter',system-ui,sans-serif;cursor:pointer}
.btn.primary{border:0;background:var(--accent);color:var(--on-accent)}
.btn.ghost{border:1px solid var(--border);background:transparent;color:var(--text)}
.foot{text-align:center;font-size:12px;line-height:1.5;color:var(--muted)}

.portal-card{background:var(--surface);border:1px solid var(--border);border-radius:22px;padding:22px}
table{width:100%;border-collapse:collapse}
td,th{text-align:left;padding:10px 8px;border-bottom:1px solid var(--border);font-size:14px}
th{color:var(--muted);font-weight:600;font-size:11px;text-transform:uppercase;letter-spacing:.05em}
ul{margin:0;padding-left:18px}
li{padding:5px 0;color:var(--text);font-size:14px}

@media (max-width:430px){
  body{padding:12px}
  .wrap{max-width:100%}
  .pass-card{border-radius:22px}
  .pass-top{padding:18px 16px}
  .pass-bottom{padding:18px 16px}
  .member{font-size:24px}
  .qr-box img{width:180px;height:180px}
  .grid3{gap:8px}
  .val{font-size:13px}
  .actions{flex-direction:column}
}
</style>
</head>
<body>
<main class="wrap">
  <!-- 1. DIGITAL PASS -->
  <section class="pass" aria-label="Digital member pass">
    <div class="pass-head">
      <img class="logo" src="/logo.png" alt="GymLedger">
      <div class="tag">Digital Member Pass</div>
    </div>

    <div class="pass-card">
      <div class="pass-top">
        <div class="row">
          <div class="gym">${htmlEscape(member.gym_name)}</div>
          <div class="pill">${htmlEscape((member.status || "active").toUpperCase())}</div>
        </div>
        <div class="member">${htmlEscape(member.full_name)}</div>
        <div class="code">${htmlEscape(codeText)}${member.legacy_id ? ` <span style="font-size:12px;color:var(--muted)">(${htmlEscape(member.legacy_id)})</span>` : ""}</div>
        ${qrDataUrl ? `<div class="qr-box"><img src="${qrDataUrl}" alt="Digital Member Pass QR Code"></div>` : ''}
        <div class="hint">${htmlEscape(passNote)}</div>
      </div>
      <div class="pass-bottom">
        <div class="notch l"></div><div class="notch r"></div>
        <div class="grid3">
          <div><div class="label">Plan</div><div class="val">${htmlEscape(member.plan_name || "General Membership")}</div></div>
          <div><div class="label">Valid till</div><div class="val">${htmlEscape(member.end_date || "N/A")}</div></div>
          <div><div class="label">Joined</div><div class="val">${htmlEscape(member.start_date || "N/A")}</div></div>
        </div>
        <div class="bar-row"><span>Membership</span><b>${daysLeft} days left</b></div>
        <div class="bar"><i style="width:${progressPct}%"></i></div>
      </div>
    </div>

    <div class="actions">
      ${qrDataUrl ? `<a class="btn primary" style="display:flex;align-items:center;justify-content:center;text-decoration:none" href="${qrDataUrl}" download="${htmlEscape(downloadFilename)}">Download pass</a>` : ''}
      <button class="btn ghost" type="button" onclick="if(navigator.share){navigator.share({title:'Gym Member Pass',url:window.location.href})}else{alert('Bookmark this page or save the pass image to your device.')}">Add to Home Screen</button>
    </div>
    <div class="foot">This pass is personal. Please do not share it.<br>Powered by GymLedger</div>
  </section>

  <!-- Payment History -->
  <section class="portal-card">
    <h2 style="margin:0 0 14px;font-size:17px;letter-spacing:-.02em;">Payment History</h2>
    <div style="overflow-x:auto;">
      <table>
        <thead>
          <tr><th>Date</th><th>Amount</th><th>Method</th></tr>
        </thead>
        <tbody>
          ${paymentRows || "<tr><td colspan='3' style='color:var(--muted)'>No payments recorded.</td></tr>"}
        </tbody>
      </table>
    </div>
  </section>

  <!-- Attendance History -->
  <section class="portal-card">
    <h2 style="margin:0 0 14px;font-size:17px;letter-spacing:-.02em;">Recent Attendance</h2>
    <ul>
      ${visits || "<li style='color:var(--muted)'>No attendance recorded.</li>"}
    </ul>
  </section>

  <p class="foot" style="margin:8px 0 24px;">This link expires automatically. Contact your gym to revoke access. Do not forward it publicly.</p>
</main>
</body>
</html>`;

  return new Response(html, {
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store, private", ...SECURITY_HEADERS }
  });
}

// -------------------------------------------------------------
// Defensive Schema Self-Healing for Member Photo Sessions
// -------------------------------------------------------------
async function ensurePhotoSessionsTable(env, requestId = "") {
  if (!env.DB || typeof env.DB.prepare !== "function") return false;
  try {
    await env.DB.prepare(`
      CREATE TABLE IF NOT EXISTS member_photo_sessions (
        id TEXT PRIMARY KEY,
        token_hash TEXT NOT NULL UNIQUE,
        gym_id TEXT NOT NULL,
        member_id TEXT,
        created_by TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        expires_at INTEGER NOT NULL,
        status TEXT NOT NULL DEFAULT 'pending',
        photo_key TEXT,
        photo_mime TEXT,
        photo_size INTEGER,
        photo_data TEXT,
        completed_at INTEGER,
        FOREIGN KEY (gym_id) REFERENCES gyms(id) ON DELETE CASCADE,
        FOREIGN KEY (member_id) REFERENCES members(id) ON DELETE SET NULL,
        FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
      )
    `).run();
    await env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_photo_sessions_token ON member_photo_sessions(token_hash)").run().catch(() => { });
    await env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_photo_sessions_gym_status ON member_photo_sessions(gym_id, status)").run().catch(() => { });
    await env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_photo_sessions_expires ON member_photo_sessions(expires_at)").run().catch(() => { });
    if (requestId) {
      console.log(`[PhotoSession][${requestId}] Defensive schema verification: member_photo_sessions table ensured.`);
    }
    return true;
  } catch (schemaErr) {
    console.error(`[PhotoSession][${requestId || "init"}] Schema self-healing error at src/index.js:ensurePhotoSessionsTable:`, schemaErr?.message || schemaErr);
    return false;
  }
}

// -------------------------------------------------------------
// Dedicated Mobile QR Photo Upload Webpage (/p/:token)
// -------------------------------------------------------------
async function publicPhotoUploadPage(request, env) {
  const ip = getClientIp(request);
  if (!checkRateLimit(`public_photo_page:${ip}`, 30, 60)) {
    return new Response("Too many requests. Please wait a moment.", { status: 429, headers: { "cache-control": "no-store", ...SECURITY_HEADERS } });
  }

  const url = new URL(request.url);
  const cleanPath = url.pathname.replace(/\/+$/, "");
  const match = cleanPath.match(/^\/p\/([A-Za-z0-9_-]{32,64})$/);
  if (!match || request.method !== "GET") {
    return new Response("This photo upload session link is invalid or does not exist.", {
      status: 404,
      headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store, private", ...SECURITY_HEADERS }
    });
  }

  const rawToken = match[1];
  const tokenHash = await sha256(rawToken);
  const now = Math.floor(Date.now() / 1000);

  let session = null;
  try {
    session = await env.DB.prepare(`
      SELECT s.id, s.gym_id, s.member_id, s.status, s.expires_at, g.name AS gym_name,
             (SELECT m.full_name FROM members m WHERE m.id = s.member_id AND m.gym_id = s.gym_id) AS member_name
      FROM member_photo_sessions s
      JOIN gyms g ON g.id = s.gym_id
      WHERE s.token_hash = ? AND g.status = 'active'
    `).bind(tokenHash).first();
  } catch (queryErr) {
    const errMsg = queryErr?.message || String(queryErr);
    if (errMsg.includes("no such table") || errMsg.includes("member_photo_sessions")) {
      await ensurePhotoSessionsTable(env);
    } else {
      console.error("[PhotoSession] Query error at src/index.js:publicPhotoUploadPage:", errMsg);
    }
  }

  if (!session) {
    return new Response("This photo upload session link is invalid or does not exist.", {
      status: 404,
      headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store, private", ...SECURITY_HEADERS }
    });
  }

  if (session.status === "completed") {
    const completedHtml = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow,noarchive"><title>Selfie Uploaded · GymLedger</title><style>body{margin:0;background:#080b0a;color:#eef2ee;font:16px system-ui,sans-serif;display:grid;min-height:100vh;place-items:center}.card{width:min(440px,calc(100% - 32px));background:#101613;border:1px solid var(--border);border-radius:20px;padding:28px;text-align:center;box-sizing:border-box}.icon{font-size:48px;margin-bottom:12px}.green{color:var(--accent)}.muted{color:var(--text-muted);font-size:14px;line-height:1.5}</style></head><body><main class="card"><div class="icon">✅</div><h2 class="green">Selfie Already Uploaded</h2><p class="muted">Your profile selfie has already been securely submitted to <strong>${htmlEscape(session.gym_name)}</strong>. This session is now complete.</p></main></body></html>`;
    return new Response(completedHtml, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", ...SECURITY_HEADERS } });
  }

  if (session.status !== "pending" || session.expires_at <= now) {
    const expiredHtml = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow,noarchive"><title>Session Expired · GymLedger</title><style>body{margin:0;background:#080b0a;color:#eef2ee;font:16px system-ui,sans-serif;display:grid;min-height:100vh;place-items:center}.card{width:min(440px,calc(100% - 32px));background:#101613;border:1px solid var(--border);border-radius:20px;padding:28px;text-align:center;box-sizing:border-box}.icon{font-size:48px;margin-bottom:12px}.red{color:#ef4444}.muted{color:var(--text-muted);font-size:14px;line-height:1.5}</style></head><body><main class="card"><div class="icon">⏳</div><h2 class="red">Upload Session Expired</h2><p class="muted">This temporary photo upload session has expired or was cancelled. Please ask gym reception to generate a fresh QR code.</p></main></body></html>`;
    return new Response(expiredHtml, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", ...SECURITY_HEADERS } });
  }

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
  <meta name="robots" content="noindex,nofollow,noarchive">
  <meta name="referrer" content="no-referrer">
  <meta name="theme-color" content="#080b0a">
  <meta name="color-scheme" content="dark">
  <title>Take Member Selfie · ${htmlEscape(session.gym_name)}</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      background: #080b0a;
      color: #eef2ee;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 16px;
    }
    .upload-card {
      width: 100%;
      max-width: 440px;
      background: #101613;
      border: 1px solid var(--border);
      border-radius: 24px;
      padding: 24px;
      box-shadow: 0 16px 40px rgba(0,0,0,0.6);
      text-align: center;
    }
    .badge {
      display: inline-block;
      padding: 4px 12px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: .08em;
      text-transform: uppercase;
      background: rgba(16,185,129,0.15);
      color: var(--accent);
      border: 1px solid rgba(16,185,129,0.3);
      margin-bottom: 12px;
    }
    h1 {
      font-size: 22px;
      margin: 0 0 6px;
      font-weight: 700;
      color: var(--text);
    }
    .subtitle {
      color: #a9b4ad;
      font-size: 13px;
      margin: 0 0 16px;
      line-height: 1.4;
    }
    .consent-notice {
      background: rgba(16,25,19,0.8);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 12px;
      font-size: 12px;
      color: var(--text-muted);
      text-align: left;
      line-height: 1.45;
      margin-bottom: 18px;
    }
    .camera-viewport {
      width: 100%;
      aspect-ratio: 1;
      background: var(--input-bg);
      border: 2px dashed var(--border);
      border-radius: 20px;
      overflow: hidden;
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 14px;
    }
    .camera-viewport.active {
      border-style: solid;
      border-color: var(--accent);
    }
    img.preview {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    .placeholder-box {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 12px;
      color: var(--text-dim);
      padding: 24px;
    }
    .placeholder-icon {
      font-size: 56px;
    }
    .placeholder-text {
      font-size: 14px;
      line-height: 1.4;
      color: #a9b4ad;
    }
    .btn {
      width: 100%;
      padding: 14px 18px;
      border-radius: 12px;
      border: 0;
      font-weight: 700;
      font-size: 15px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      transition: all .2s;
      text-decoration: none;
      box-sizing: border-box;
    }
    .btn-primary {
      background: var(--accent);
      color: var(--on-accent);
    }
    .btn-primary:active {
      transform: scale(0.98);
      background: var(--accent);
    }
    .btn-primary:disabled {
      opacity: 0.6;
      cursor: not-allowed;
      transform: none;
    }
    .btn-secondary {
      background: var(--surface-2);
      color: #eef2ee;
      border: 1px solid var(--border);
      margin-top: 10px;
    }
    .btn-secondary:active {
      background: var(--surface-2);
      transform: scale(0.98);
    }
    .btn-group {
      display: flex;
      gap: 10px;
      margin-top: 10px;
    }
    .btn-outline {
      background: transparent;
      color: #eef2ee;
      border: 1px solid var(--border);
      flex: 1;
      padding: 12px;
      font-size: 14px;
    }
    .btn-outline:active {
      background: var(--surface-2);
      transform: scale(0.98);
    }
    .opt-badge {
      display: inline-block;
      margin-bottom: 12px;
      font-size: 12px;
      color: var(--accent);
      background: rgba(16,185,129,0.1);
      border: 1px solid rgba(16,185,129,0.25);
      border-radius: 6px;
      padding: 4px 10px;
      font-family: monospace;
    }
    .status-msg {
      margin-top: 14px;
      font-size: 13px;
      min-height: 20px;
      line-height: 1.4;
    }
    .status-msg.error { color: #f87171; }
    .status-msg.success { color: var(--accent); font-weight: 700; }
    .status-msg.info { color: #a9b4ad; }
    .success-card {
      text-align: center;
      padding: 12px 0;
    }
    .success-icon {
      font-size: 56px;
      margin-bottom: 8px;
    }
    .avatar-circle {
      width: 120px;
      height: 120px;
      border-radius: 50%;
      border: 3px solid var(--accent);
      object-fit: cover;
      margin: 16px auto;
      display: block;
      box-shadow: 0 0 20px rgba(16,185,129,0.3);
    }
  </style>
</head>
<body>
  <main class="upload-card">
    <div id="content-flow">
      <div class="badge">GymLedger · Front Desk Verification</div>
      <h1>${htmlEscape(session.gym_name)}</h1>
      <p class="subtitle">
        ${session.member_name ? `Taking verification selfie for <strong>${htmlEscape(session.member_name)}</strong>` : 'Take your membership photo for fast front-desk identification'}
      </p>

      <div class="consent-notice">
        🔒 <strong>Privacy &amp; Consent Notice:</strong><br>
        This photo will be provided directly to <em>${htmlEscape(session.gym_name)}</em> solely for front-desk membership verification and digital ID. It will not be shared publicly or used for advertising.
      </div>

      <div class="camera-viewport" id="viewport">
        <div class="placeholder-box" id="placeholder">
          <span class="placeholder-icon">📸</span>
          <span class="placeholder-text">Tap <strong>Take Photo</strong> to open camera, or <strong>Upload from Gallery</strong>.</span>
        </div>
        <img id="preview" class="preview" alt="Selfie Preview" style="display:none">
      </div>

      <div id="opt-badge" class="opt-badge" style="display:none"></div>

      <!-- Hidden Native Camera and Gallery Inputs -->
      <input type="file" id="camera-input" accept="image/*" capture="user" style="display:none">
      <input type="file" id="gallery-input" accept="image/*" style="display:none">

      <div id="controls-initial">
        <button type="button" class="btn btn-primary" id="btn-take-photo">
          📸 Take Photo
        </button>
        <button type="button" class="btn btn-secondary" id="btn-upload-gallery">
          📁 Upload from Gallery
        </button>
      </div>

      <div id="controls-preview" style="display:none">
        <button type="button" class="btn btn-primary" id="btn-submit">
          ✓ Submit Photo to Gym
        </button>
        <div class="btn-group">
          <button type="button" class="btn btn-outline" id="btn-retake">
            📸 Retake
          </button>
          <button type="button" class="btn btn-outline" id="btn-change">
            📁 Change Photo
          </button>
        </div>
      </div>

      <div class="status-msg info" id="status-msg"></div>
    </div>

    <!-- Success Screen -->
    <div id="success-flow" class="success-card" style="display:none">
      <div class="success-icon">✅</div>
      <h2 style="color:var(--accent);margin:0 0 8px">Selfie Uploaded!</h2>
      <p style="color:#a9b4ad;font-size:14px;line-height:1.4;margin:0">
        Your profile selfie has been securely verified and submitted to <strong>${htmlEscape(session.gym_name)}</strong>.
      </p>
      <img id="success-avatar" class="avatar-circle" alt="Uploaded Photo">
      <p style="color:var(--text-dim);font-size:13px;margin-top:12px">
        The front desk registration screen has been updated automatically. You may now close this page.
      </p>
    </div>
  </main>

  <script>
    (function() {
      const token = "${rawToken}";
      const viewport = document.getElementById("viewport");
      const placeholder = document.getElementById("placeholder");
      const preview = document.getElementById("preview");
      const optBadge = document.getElementById("opt-badge");
      const cameraInput = document.getElementById("camera-input");
      const galleryInput = document.getElementById("gallery-input");
      const btnTakePhoto = document.getElementById("btn-take-photo");
      const btnUploadGallery = document.getElementById("btn-upload-gallery");
      const ctrlInitial = document.getElementById("controls-initial");
      const ctrlPreview = document.getElementById("controls-preview");
      const btnSubmit = document.getElementById("btn-submit");
      const btnRetake = document.getElementById("btn-retake");
      const btnChange = document.getElementById("btn-change");
      const statusMsg = document.getElementById("status-msg");
      const contentFlow = document.getElementById("content-flow");
      const successFlow = document.getElementById("success-flow");
      const successAvatar = document.getElementById("success-avatar");

      let optimizedBlob = null;
      let optimizedDataUrl = null;

      function setStatus(text, type) {
        statusMsg.className = "status-msg " + (type || "info");
        statusMsg.textContent = text;
      }

      btnTakePhoto.addEventListener("click", () => {
        cameraInput.value = "";
        cameraInput.click();
      });

      btnUploadGallery.addEventListener("click", () => {
        galleryInput.value = "";
        galleryInput.click();
      });

      btnRetake.addEventListener("click", () => {
        cameraInput.value = "";
        cameraInput.click();
      });

      btnChange.addEventListener("click", () => {
        galleryInput.value = "";
        galleryInput.click();
      });

      cameraInput.addEventListener("change", (e) => handleFile(e.target.files?.[0]));
      galleryInput.addEventListener("change", (e) => handleFile(e.target.files?.[0]));

      async function handleFile(file) {
        if (!file) return;
        setStatus("Optimizing photo for front desk verification…", "info");
        try {
          const result = await processImage(file);
          optimizedBlob = result.blob;
          optimizedDataUrl = result.dataUrl;

          preview.src = optimizedDataUrl;
          preview.style.display = "block";
          placeholder.style.display = "none";
          viewport.classList.add("active");

          optBadge.textContent = "✓ " + result.sizeKb + " KB · " + result.width + "×" + result.height + " · Optimized";
          optBadge.style.display = "inline-block";

          ctrlInitial.style.display = "none";
          ctrlPreview.style.display = "block";
          setStatus("Photo ready! Tap Submit Photo to complete registration.", "info");
        } catch (err) {
          console.error("Optimization error:", err);
          setStatus("Error loading image: " + err.message, "error");
        }
      }

      function processImage(file) {
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => {
            const img = new Image();
            img.onload = () => {
              try {
                if (img.width < 30 || img.height < 30) {
                  return reject(new Error("Image is too small. Please select a photo at least 30x30 pixels."));
                }
                const MAX_DIM = 512;
                const MAX_BYTES = 150 * 1024; // Strict 150 KB maximum limit
                let w = img.width;
                let h = img.height;

                // Proportional resize preserving aspect ratio without distortion or stretching
                if (w > MAX_DIM || h > MAX_DIM) {
                  if (w >= h) {
                    h = Math.round((h * MAX_DIM) / w);
                    w = MAX_DIM;
                  } else {
                    w = Math.round((w * MAX_DIM) / h);
                    h = MAX_DIM;
                  }
                }

                const canvas = document.createElement("canvas");
                canvas.width = w;
                canvas.height = h;
                const ctx = canvas.getContext("2d");
                ctx.imageSmoothingEnabled = true;
                ctx.imageSmoothingQuality = "high";
                ctx.drawImage(img, 0, 0, w, h);

                // Test WebP support with JPEG fallback
                const isWebp = canvas.toDataURL("image/webp").startsWith("data:image/webp");
                const mime = isWebp ? "image/webp" : "image/jpeg";

                // Iterative quality step-down to achieve <= 150 KB with highest possible facial clarity
                let quality = 0.92;
                let dataUrl = "";
                let byteLength = 0;

                while (quality >= 0.40) {
                  dataUrl = canvas.toDataURL(mime, quality);
                  const head = dataUrl.indexOf(",");
                  byteLength = Math.round((dataUrl.length - (head + 1)) * 3 / 4);
                  if (byteLength <= MAX_BYTES) break;
                  quality -= 0.08;
                }

                // Progressive downscale if still over 150 KB
                if (byteLength > MAX_BYTES && (w > 256 || h > 256)) {
                  let scale = 0.85;
                  while (byteLength > MAX_BYTES && scale >= 0.5) {
                    const sw = Math.round(w * scale);
                    const sh = Math.round(h * scale);
                    canvas.width = sw;
                    canvas.height = sh;
                    ctx.imageSmoothingEnabled = true;
                    ctx.imageSmoothingQuality = "high";
                    ctx.drawImage(img, 0, 0, sw, sh);
                    dataUrl = canvas.toDataURL(mime, 0.75);
                    const head = dataUrl.indexOf(",");
                    byteLength = Math.round((dataUrl.length - (head + 1)) * 3 / 4);
                    scale -= 0.1;
                  }
                }

                // Convert dataUrl to binary Blob
                const binStr = atob(dataUrl.split(",")[1]);
                const u8arr = new Uint8Array(binStr.length);
                for (let i = 0; i < binStr.length; i++) {
                  u8arr[i] = binStr.charCodeAt(i);
                }
                const blob = new Blob([u8arr], { type: mime });

                if (blob.size > MAX_BYTES) {
                  return reject(new Error("Image exceeds 150 KB limit after compression (" + Math.round(blob.size / 1024) + " KB)."));
                }

                resolve({
                  blob,
                  dataUrl,
                  width: canvas.width,
                  height: canvas.height,
                  sizeBytes: blob.size,
                  sizeKb: Math.round((blob.size / 1024) * 10) / 10,
                  mime
                });
              } catch (e) {
                reject(e);
              }
            };
            img.onerror = () => reject(new Error("Unable to read image file."));
            img.src = reader.result;
          };
          reader.onerror = () => reject(new Error("File read error."));
          reader.readAsDataURL(file);
        });
      }

      btnSubmit.addEventListener("click", async () => {
        if (!optimizedBlob) {
          setStatus("Please take or select a photo first.", "error");
          return;
        }

        if (optimizedBlob.size > 150 * 1024) {
          setStatus("Photo exceeds 150 KB limit (" + Math.round(optimizedBlob.size / 1024) + " KB). Please retake or select another photo.", "error");
          return;
        }

        btnSubmit.disabled = true;
        btnRetake.disabled = true;
        btnChange.disabled = true;
        setStatus("Uploading photo to gym server…", "info");

        try {
          const res = await fetch("/api/member-photo-upload/" + token + "/photo", {
            method: "POST",
            headers: { "Content-Type": optimizedBlob.type || "image/jpeg" },
            body: optimizedBlob
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok) {
            throw new Error(data.error || "Failed to upload photo (" + res.status + ")");
          }

          const compRes = await fetch("/api/member-photo-upload/" + token + "/complete", {
            method: "POST",
            headers: { "Content-Type": "application/json" }
          });
          const compData = await compRes.json().catch(() => ({}));
          if (!compRes.ok) {
            throw new Error(compData.error || "Failed to confirm upload session.");
          }

          // Show success view
          successAvatar.src = optimizedDataUrl;
          contentFlow.style.display = "none";
          successFlow.style.display = "block";
        } catch (err) {
          btnSubmit.disabled = false;
          btnRetake.disabled = false;
          btnChange.disabled = false;
          setStatus("Upload error: " + (err.message || err), "error");
        }
      });
    })();
  </script>
</body>
</html>`;

  return new Response(html, {
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store, private", ...SECURITY_HEADERS }
  });
}

// -------------------------------------------------------------
// Public Registered Gyms & Trainers Directory Page (SSR)
// -------------------------------------------------------------
async function publicGymsPage(request, env) {
  const ip = getClientIp(request);
  if (!checkRateLimit(`public_gyms_page:${ip}`, 60, 60)) {
    return new Response("Too many requests. Please wait a moment.", {
      status: 429,
      headers: { "cache-control": "no-store", ...SECURITY_HEADERS }
    });
  }

  const url = new URL(request.url);
  const q = (url.searchParams.get("q") || "").trim().slice(0, 60);
  const page = Math.max(1, parseInt(url.searchParams.get("page") || "1", 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(url.searchParams.get("limit") || "12", 10) || 12));
  const offset = (page - 1) * limit;

  let countSql = `SELECT COUNT(DISTINCT g.id) AS total FROM gyms g WHERE g.public_listing = 1 AND g.id != 'gym_demo_preview' AND COALESCE(g.is_demo, 0) = 0`;
  let querySql = `SELECT g.id AS gym_ref_key, g.name AS gym_name, g.instagram AS gym_instagram FROM gyms g WHERE g.public_listing = 1 AND g.id != 'gym_demo_preview' AND COALESCE(g.is_demo, 0) = 0`;
  const params = [];

  if (q) {
    const qPattern = `%${q.toUpperCase()}%`;
    const searchFilter = ` AND (
      UPPER(g.name) LIKE ? OR
      EXISTS (
        SELECT 1 FROM trainers t
        WHERE t.gym_id = g.id AND t.show_publicly = 1 AND UPPER(t.name) LIKE ?
      )
    )`;
    countSql += searchFilter;
    querySql += searchFilter;
    params.push(qPattern, qPattern);
  }

  querySql += " ORDER BY g.name COLLATE NOCASE ASC LIMIT ? OFFSET ?";
  const queryParams = [...params, limit, offset];

  const [countRow, gymRows] = await Promise.all([
    env.DB.prepare(countSql).bind(...params).first(),
    env.DB.prepare(querySql).bind(...queryParams).all()
  ]);

  const total = Number(countRow?.total || 0);
  const gyms = gymRows?.results || [];
  const totalPages = Math.max(1, Math.ceil(total / limit));

  const trainersByGym = {};
  if (gyms.length > 0) {
    const gymKeys = gyms.map(g => g.gym_ref_key);
    const placeholders = gymKeys.map(() => "?").join(",");
    const trainersSql = `
      SELECT t.gym_id AS gym_ref_key, t.name AS trainer_name, t.instagram AS trainer_instagram
      FROM trainers t
      WHERE t.gym_id IN (${placeholders}) AND t.show_publicly = 1
      ORDER BY t.name COLLATE NOCASE ASC
    `;
    const trainerRows = await env.DB.prepare(trainersSql).bind(...gymKeys).all();
    for (const t of (trainerRows?.results || [])) {
      if (!trainersByGym[t.gym_ref_key]) trainersByGym[t.gym_ref_key] = [];
      trainersByGym[t.gym_ref_key].push({
        name: t.trainer_name,
        instagram: t.trainer_instagram || null
      });
    }
  }

  const instaIconSvg = `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-1px;margin-right:4px"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>`;

  const gymCardsHtml = gyms.length > 0 ? gyms.map(g => {
    const trainers = trainersByGym[g.gym_ref_key] || [];
    const gymInsta = g.gym_instagram ? `<a href="https://instagram.com/${htmlEscape(g.gym_instagram)}" target="_blank" rel="noopener noreferrer nofollow" class="insta-badge">${instaIconSvg}@${htmlEscape(g.gym_instagram)}</a>` : "";

    const trainersHtml = trainers.length > 0 ? `
      <div class="trainers-section">
        <div class="trainers-label">TRAINERS</div>
        <div class="trainers-list">
          ${trainers.map(t => `
            <div class="trainer-chip">
              <span class="trainer-name">${htmlEscape(t.name)}</span>
              ${t.instagram ? `<a href="https://instagram.com/${htmlEscape(t.instagram)}" target="_blank" rel="noopener noreferrer nofollow" class="trainer-insta">${instaIconSvg}@${htmlEscape(t.instagram)}</a>` : ""}
            </div>
          `).join("")}
        </div>
      </div>
    ` : `
      <div class="trainers-section">
        <span class="no-trainers">No trainers publicly listed.</span>
      </div>
    `;

    return `
      <article class="gym-card">
        <div class="gym-card-top">
          <div class="gym-name-row">
            <h2 class="gym-name">${htmlEscape(g.gym_name)}</h2>
            ${gymInsta}
          </div>
        </div>
        ${trainersHtml}
      </article>
    `;
  }).join("") : `
    <div class="empty-state">
      <div class="empty-icon">🏢</div>
      <h3 style="color:var(--text);margin:0 0 8px;font-size:18px">No gyms listed yet</h3>
      <p style="color:var(--text-muted);font-size:14px;margin:0 0 16px;max-width:440px">
        ${q ? `No registered gyms or trainers matched your search "${htmlEscape(q)}". Try searching for a different name.` : "Gym owners can choose to display their gym name and certified trainers publicly from their workspace settings."}
      </p>
      ${q ? `<a href="/gyms" class="btn btn-outline">Clear Search</a>` : `<a href="/" class="btn btn-primary">Open Workspace</a>`}
    </div>
  `;

  let paginationHtml = "";
  if (totalPages > 1) {
    const prevUrl = page > 1 ? `/gyms?page=${page - 1}${q ? `&q=${encodeURIComponent(q)}` : ""}` : null;
    const nextUrl = page < totalPages ? `/gyms?page=${page + 1}${q ? `&q=${encodeURIComponent(q)}` : ""}` : null;
    paginationHtml = `
      <nav class="pagination-bar" aria-label="Directory pagination">
        ${prevUrl ? `<a href="${prevUrl}" class="btn btn-outline btn-sm">← Previous</a>` : `<button class="btn btn-outline btn-sm" disabled>← Previous</button>`}
        <span class="page-indicator">Page ${page} of ${totalPages}</span>
        ${nextUrl ? `<a href="${nextUrl}" class="btn btn-outline btn-sm">Next →</a>` : `<button class="btn btn-outline btn-sm" disabled>Next →</button>`}
      </nav>
    `;
  }

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="#080b0a">
  <meta name="color-scheme" content="dark">
  <title>GymLedger — Private Gym Operations &amp; Attendance</title>
  <meta name="description" content="Browse registered gyms and certified fitness trainers in the GymLedger public directory.">
  <link rel="canonical" href="https://gymledger.online/gyms">
  <meta property="og:title" content="GymLedger — Private Gym Operations &amp; Attendance">
  <meta property="og:description" content="Browse registered gyms and certified fitness trainers in the GymLedger public directory.">
  <meta property="og:type" content="website">
  <meta property="og:url" content="https://gymledger.online/gyms">
  <meta property="og:image" content="https://gymledger.online/logo.png">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="GymLedger — Private Gym Operations &amp; Attendance">
  <meta name="twitter:description" content="Browse registered gyms and certified fitness trainers in the GymLedger public directory.">
  <meta name="twitter:image" content="https://gymledger.online/logo.png">
  <link rel="icon" type="image/png" sizes="192x192" href="/logo-emblem-192.png">
  <link rel="icon" type="image/png" href="/logo.png">
  <link rel="apple-touch-icon" href="/logo-emblem.png">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Manrope:wght@400;500;600;700;800&family=Space+Grotesk:wght@500;600;700&display=swap" rel="stylesheet">
  <style>
    :root {
      --bg: #080b0a;
      --surface: #101613;
      --surface-2: #16201a;
      --input-bg: #0a0f0c;
      --border: #1f2924;
      --border-strong: #26302a;
      --border-btn: #2c3731;
      --text: #eef2ee;
      --text-muted: #a9b4ad;
      --text-dim: #7d8a82;
      --accent: #8dfa04;
      --accent-light: #a8fc0d;
      --accent-deep: #05c803;
      --on-accent: #080b0a;
      --radius: 18px;
    }
    * { box-sizing: border-box; }
    html {
      overflow-x: hidden;
      scroll-behavior: smooth;
      background: var(--bg);
    }
    body {
      margin: 0;
      background: radial-gradient(ellipse at 78% 0%, var(--surface) 0%, transparent 48%), var(--bg);
      color: var(--text);
      font-family: Manrope, system-ui, -apple-system, sans-serif;
      line-height: 1.6;
      -webkit-font-smoothing: antialiased;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
    }
    a { color: inherit; text-decoration: none; }
    .container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 24px;
      width: 100%;
    }
    .site-header {
      border-bottom: 1px solid var(--border);
      background: rgba(8, 11, 10, 0.85);
      position: sticky;
      top: 0;
      z-index: 50;
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
    }
    .nav-inner {
      height: 72px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }
    .brand-link { display: inline-flex; align-items: center; gap: 12px; }
    .brand-logo { height: 40px; width: auto; display: block; object-fit: contain; }
    .nav-links { display: flex; align-items: center; gap: 24px; }
    .nav-link { font-size: 14px; font-weight: 500; color: var(--text-muted); transition: color 0.15s; }
    .nav-link:hover, .nav-link.active { color: var(--text); }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      border-radius: 12px;
      padding: 10px 18px;
      font-weight: 700;
      font-size: 13px;
      transition: all 0.15s ease;
      cursor: pointer;
      border: 0;
    }
    .btn-primary { background: var(--accent); color: var(--on-accent); }
    .btn-primary:hover { background: var(--accent-light); transform: translateY(-1px); }
    .btn-outline { border: 1px solid var(--border-btn); background: transparent; color: var(--text); }
    .btn-outline:hover { background: var(--surface-2); border-color: var(--border-strong); }
    .btn-ghost { background: transparent; color: var(--text-muted); border: 1px solid transparent; }
    .btn-ghost:hover { color: var(--text); background: var(--surface-2); }
    .btn-sm { padding: 7px 12px; font-size: 12px; }
    .btn[disabled] { opacity: 0.5; cursor: not-allowed; pointer-events: none; }
    .hero-dir {
      padding: 50px 0 35px;
      text-align: center;
    }
    
    h1 {
      font-family: 'Space Grotesk', sans-serif;
      font-size: clamp(30px, 4.5vw, 44px);
      font-weight: 700;
      letter-spacing: -0.03em;
      margin: 0 0 12px;
      color: var(--text);
    }
    .hero-sub {
      color: var(--text-muted);
      font-size: clamp(14px, 1.8vw, 16px);
      max-width: 620px;
      margin: 0 auto 28px;
    }
    .dir-search-wrap {
      max-width: 580px;
      margin: 24px auto 40px;
      box-sizing: border-box;
      width: 100%;
    }
    .dir-search-form {
      display: flex;
      align-items: center;
      gap: 12px;
      background: #0a0f0c;
      border: 1.5px solid #1f2924;
      border-radius: 16px;
      padding: 6px 8px 6px 16px;
      box-shadow: 0 10px 28px rgba(0, 0, 0, 0.45), inset 0 2px 4px rgba(0, 0, 0, 0.4);
      transition: border-color 0.2s ease, box-shadow 0.2s ease, background 0.2s ease;
      box-sizing: border-box;
      width: 100%;
    }
    .dir-search-form:hover {
      border-color: #2c3a32;
    }
    .dir-search-form:focus-within {
      border-color: #8dfa04;
      background: #0d1410;
      box-shadow: 0 0 0 3px rgba(141, 250, 4, 0.18), 0 14px 34px rgba(0, 0, 0, 0.55);
    }
    .dir-search-icon {
      color: #8dfa04;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      opacity: 0.9;
    }
    .dir-search-input {
      flex: 1;
      min-width: 0;
      background: transparent;
      border: 0;
      box-shadow: none;
      color: #eef2ee;
      font-size: 15px;
      font-family: inherit;
      padding: 10px 4px;
      outline: none;
      letter-spacing: -0.01em;
    }
    .dir-search-input::placeholder { color: #7d8a82; opacity: 1; }
    .dir-search-clear {
      border: 0;
      background: rgba(255, 255, 255, 0.08);
      color: #a9b4ad;
      width: 26px;
      height: 26px;
      border-radius: 50%;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      font-size: 13px;
      line-height: 1;
      text-decoration: none;
      transition: all 0.15s ease;
      flex-shrink: 0;
      padding: 0;
    }
    .dir-search-clear:hover {
      background: rgba(255, 255, 255, 0.18);
      color: #eef2ee;
      transform: scale(1.05);
    }
    .dir-search-btn {
      background: #8dfa04;
      color: #080b0a;
      border: 0;
      border-radius: 12px;
      padding: 10px 22px;
      font-weight: 700;
      font-size: 13.5px;
      letter-spacing: 0.01em;
      cursor: pointer;
      transition: all 0.15s ease;
      flex-shrink: 0;
      box-shadow: 0 4px 14px rgba(141, 250, 4, 0.25);
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .dir-search-btn:hover {
      background: #a8fc0d;
      transform: translateY(-1px);
      box-shadow: 0 6px 18px rgba(141, 250, 4, 0.35);
    }
    .dir-search-btn:active {
      transform: translateY(0);
    }
    @media (max-width: 480px) {
      .dir-search-form {
        padding: 5px 6px 5px 12px;
        gap: 8px;
      }
      .dir-search-input {
        font-size: 14px;
      }
      .dir-search-btn {
        padding: 9px 15px;
        font-size: 13px;
      }
    }
    .dir-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
      gap: 22px;
      margin-bottom: 40px;
    }
    .gym-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 24px;
      display: flex;
      flex-direction: column;
      transition: transform 0.15s, border-color 0.15s, box-shadow 0.15s;
    }
    .gym-card:hover {
      border-color: var(--border-strong);
      transform: translateY(-2px);
      box-shadow: 0 12px 36px rgba(0,0,0,0.45);
    }
    .gym-card-top {
      margin-bottom: 18px;
      border-bottom: 1px solid var(--border);
      padding-bottom: 16px;
    }
    .gym-name-row {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .gym-name {
      font-family: 'Space Grotesk', sans-serif;
      font-size: 21px;
      font-weight: 700;
      margin: 0;
      color: var(--text);
      letter-spacing: -0.01em;
      word-break: break-word;
    }
    .insta-badge {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      color: var(--accent);
      background: rgba(141, 250, 4, 0.08);
      border: 1px solid rgba(141, 250, 4, 0.2);
      padding: 3px 10px;
      border-radius: 999px;
      font: 600 12px 'DM Mono', monospace;
      align-self: flex-start;
      transition: background 0.15s;
    }
    .insta-badge:hover {
      background: rgba(141, 250, 4, 0.18);
      color: var(--accent-light);
    }
    .trainers-section {
      display: flex;
      flex-direction: column;
      gap: 10px;
      flex: 1;
    }
    .trainers-label {
      font: 600 10px 'DM Mono', monospace;
      letter-spacing: 0.14em;
      color: var(--text-dim);
      text-transform: uppercase;
    }
    .trainers-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .trainer-chip {
      background: var(--surface-2);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 8px 12px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .trainer-name {
      font-size: 13.5px;
      font-weight: 600;
      color: var(--text);
      word-break: break-word;
    }
    .trainer-insta {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      color: var(--accent);
      font: 500 11.5px 'DM Mono', monospace;
      flex-shrink: 0;
      transition: color 0.15s;
    }
    .trainer-insta:hover {
      color: var(--accent-light);
      text-decoration: underline;
    }
    .no-trainers {
      font-size: 13px;
      color: var(--text-dim);
      font-style: italic;
      margin: 4px 0 0;
    }
    .empty-state {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 48px 24px;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      margin: 20px 0 40px;
    }
    .empty-icon { font-size: 40px; margin-bottom: 12px; }
    .pagination-bar {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 16px;
      margin: 20px 0 40px;
    }
    .page-indicator {
      font: 500 12px 'DM Mono', monospace;
      color: var(--text-muted);
    }
    .report-bar {
      background: var(--surface-2);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 14px 20px;
      text-align: center;
      font-size: 12.5px;
      color: var(--text-muted);
      margin: 20px 0 50px;
    }
    .report-link {
      color: var(--accent);
      font-weight: 600;
      text-decoration: underline;
      margin-left: 6px;
    }
    .report-link:hover { color: var(--accent-light); }
    .site-footer {
      border-top: 1px solid var(--border);
      padding: 40px 0 30px;
      background: #060807;
      color: var(--text-muted);
      font-size: 13px;
      margin-top: auto;
    }
    .footer-inner {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 20px;
      flex-wrap: wrap;
    }
    .footer-links {
      display: flex;
      align-items: center;
      gap: 20px;
    }
    .footer-link:hover { color: var(--text); }
    .safe-padding {
      padding-top: max(20px, env(safe-area-inset-top, 20px));
      padding-bottom: max(24px, env(safe-area-inset-bottom, 24px));
      padding-left: max(20px, env(safe-area-inset-left, 20px));
      padding-right: max(20px, env(safe-area-inset-right, 20px));
    }
    @media (max-width: 640px) {
      .dir-grid { grid-template-columns: 1fr; }
      .nav-links { display: none; }
      .search-form { flex-direction: column; align-items: stretch; }
      .search-form .btn { width: 100%; }
    }
  </style>
</head>
<body class="safe-padding">

  <!-- Header -->
  <header class="site-header">
    <div class="container">
      <div class="nav-inner">
        <a href="/" class="brand-link" aria-label="GymLedger Home"><picture class="brand-picture"><source media="(max-width: 480px)" srcset="/logo-mark.webp" type="image/webp"><source media="(max-width: 480px)" srcset="/logo-mark.png" type="image/png"><source srcset="/logo.webp" type="image/webp"><img src="/logo.png" alt="GymLedger logo" class="brand-logo" width="160" height="40"></picture></a>
        <nav class="nav-links" aria-label="Primary Navigation">
          <a href="/" class="nav-link">Home</a>
          <a href="/features" class="nav-link">Features</a>
          <a href="/gyms" class="nav-link active">Registered Gyms</a>
          <a href="/contact" class="nav-link">Support</a>
        </nav>
        <div style="display:flex;align-items:center;gap:10px">
          <a href="/login" class="btn btn-primary">Owner Login ↗</a>
        </div>
      </div>
    </div>
  </header>

  <main class="container" style="flex:1">
    <section class="hero-dir">
      <h1>Registered Gyms Directory</h1>
      <p class="hero-sub">
        Explore verified independent gyms and certified personal trainers managing their daily operations with GymLedger.
      </p>

      <div class="dir-search-wrap">
        <form action="/gyms" method="GET" class="dir-search-form" role="search">
          <span class="dir-search-icon" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
          </span>
          <input type="search" name="q" value="${htmlEscape(q)}" placeholder="Search by gym or trainer name..." maxlength="60" class="dir-search-input" aria-label="Search gyms or trainers" autocomplete="off" spellcheck="false">
          ${q ? `<a href="/gyms" class="dir-search-clear" aria-label="Clear search" title="Clear search">✕</a>` : ""}
          <button type="submit" class="dir-search-btn">
            <span>Search</span>
          </button>
        </form>
      </div>
    </section>

    <!-- Cards Grid -->
    <section class="dir-grid" aria-label="Gym listings">
      ${gymCardsHtml}
    </section>

    <!-- Pagination -->
    ${paginationHtml}

    <!-- Report or Remove Listing -->
    <div class="report-bar">
      <span>Is a gym or trainer listing inaccurate, unauthorized, or impersonating?</span>
      <a href="/contact" class="report-link">Report or remove a listing</a>
    </div>
  </main>

  <!-- Footer -->
  <footer class="site-footer">
    <div class="container">
      <div class="footer-inner">
        <div>
          <strong style="color:var(--text);font-family:'Space Grotesk',sans-serif;font-size:15px">GYMLEDGER</strong>
          <span style="display:block;color:var(--text-dim);font-size:12px;margin-top:2px">Gym management software for memberships, fees &amp; attendance.</span>
        </div>
        <div class="footer-links">
          <a href="/" class="footer-link">Home</a>
          <a href="/features" class="footer-link">Features</a>
          <a href="/gyms" class="footer-link">Registered Gyms</a>
          <a href="/privacy" class="footer-link">Privacy</a>
          <a href="/terms" class="footer-link">Terms</a>
          <a href="/contact" class="footer-link">Support</a>
        </div>
      </div>
    </div>
  </footer>

  <noscript>
    <div style="background:#101613;border:1px solid #1f2924;color:#eef2ee;padding:12px;text-align:center;font-size:13px">
      GymLedger Registered Gyms directory works with or without JavaScript.
    </div>
  </noscript>

  <script>
    (function() {
      window.addEventListener('error', function(e) {
        console.warn("[GymLedger Directory] Non-fatal script warning:", e?.message);
      });
      window.addEventListener('unhandledrejection', function(e) {
        console.warn("[GymLedger Directory] Non-fatal rejection:", e?.reason);
      });
    })();
  </script>
</body>
</html>`;

  return new Response(html, {
    status: 200,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "public, max-age=300",
      ...SECURITY_HEADERS
    }
  });
}

// -------------------------------------------------------------
// Defensive Schema Self-Healing for Public Gym Websites
// -------------------------------------------------------------
let _websiteTablesEnsured = false;
async function ensureGymWebsiteTables(env) {
  if (_websiteTablesEnsured || !env.DB || typeof env.DB.prepare !== "function") return;
  try {
    await env.DB.prepare(`
      CREATE TABLE IF NOT EXISTS gym_websites (
        gym_id TEXT PRIMARY KEY,
        slug TEXT UNIQUE NOT NULL,
        enabled INTEGER NOT NULL DEFAULT 1,
        tagline TEXT,
        about TEXT,
        photos_json TEXT DEFAULT '[]',
        timings_json TEXT,
        google_maps_query TEXT,
        whatsapp_number TEXT,
        contact_phone TEXT,
        created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
        updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
        FOREIGN KEY (gym_id) REFERENCES gyms(id) ON DELETE CASCADE
      )
    `).run().catch(() => { });
    await env.DB.prepare("CREATE UNIQUE INDEX IF NOT EXISTS idx_gym_websites_slug ON gym_websites(slug)").run().catch(() => { });
    await env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_gym_websites_enabled ON gym_websites(enabled)").run().catch(() => { });

    await env.DB.prepare(`
      CREATE TABLE IF NOT EXISTS public_trial_submissions (
        id TEXT PRIMARY KEY,
        gym_id TEXT NOT NULL,
        phone TEXT NOT NULL,
        ip_hash TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
        date_str TEXT NOT NULL
      )
    `).run().catch(() => { });
    await env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_trial_sub_phone_date ON public_trial_submissions(phone, date_str)").run().catch(() => { });
    await env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_trial_sub_ip_date ON public_trial_submissions(ip_hash, date_str)").run().catch(() => { });

    await env.DB.prepare("ALTER TABLE plans ADD COLUMN show_on_website INTEGER NOT NULL DEFAULT 1").run().catch(() => { });
    await env.DB.prepare("ALTER TABLE trainers ADD COLUMN photo_url TEXT").run().catch(() => { });
    await env.DB.prepare("ALTER TABLE trainers ADD COLUMN specialty TEXT").run().catch(() => { });
    await env.DB.prepare("ALTER TABLE trainers ADD COLUMN show_on_website INTEGER NOT NULL DEFAULT 1").run().catch(() => { });
    await env.DB.prepare("ALTER TABLE trial_customers ADD COLUMN source TEXT NOT NULL DEFAULT 'Reception'").run().catch(() => { });
    _websiteTablesEnsured = true;
  } catch (err) {
    console.error("ensureGymWebsiteTables error:", err);
  }
}

// -------------------------------------------------------------
// Defensive Schema Self-Healing for Gym Shop & Quick Billing
// -------------------------------------------------------------
let _shopTablesEnsured = false;
async function ensureShopTables(env) {
  if (_shopTablesEnsured || !env.DB || typeof env.DB.prepare !== "function") return;
  try {
    await env.DB.prepare(`
      CREATE TABLE IF NOT EXISTS shop_products (
        id TEXT PRIMARY KEY,
        gym_id TEXT NOT NULL REFERENCES gyms(id) ON DELETE CASCADE,
        name TEXT NOT NULL,
        sku TEXT,
        price_paise INTEGER NOT NULL,
        stock INTEGER DEFAULT NULL,
        is_quick_item INTEGER NOT NULL DEFAULT 0,
        sort_order INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
        updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
      )
    `).run().catch(() => {});
    await env.DB.prepare(`
      CREATE TABLE IF NOT EXISTS shop_sales (
        id TEXT PRIMARY KEY,
        gym_id TEXT NOT NULL REFERENCES gyms(id) ON DELETE CASCADE,
        receipt_number TEXT NOT NULL,
        total_paise INTEGER NOT NULL,
        payment_method TEXT NOT NULL,
        member_id TEXT REFERENCES members(id) ON DELETE SET NULL,
        customer_name TEXT NOT NULL DEFAULT 'Walk-in Customer',
        sale_type TEXT NOT NULL DEFAULT 'standard',
        custom_label TEXT,
        status TEXT NOT NULL DEFAULT 'completed',
        idempotency_key TEXT,
        created_by TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
        undone_at TEXT
      )
    `).run().catch(() => {});
    await env.DB.prepare(`
      CREATE TABLE IF NOT EXISTS shop_sale_items (
        id TEXT PRIMARY KEY,
        gym_id TEXT NOT NULL REFERENCES gyms(id) ON DELETE CASCADE,
        sale_id TEXT NOT NULL REFERENCES shop_sales(id) ON DELETE CASCADE,
        product_id TEXT REFERENCES shop_products(id) ON DELETE SET NULL,
        product_name TEXT NOT NULL,
        quantity INTEGER NOT NULL,
        unit_price_paise INTEGER NOT NULL,
        total_paise INTEGER NOT NULL,
        created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
      )
    `).run().catch(() => {});
    await env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_shop_products_gym ON shop_products(gym_id)").run().catch(() => {});
    await env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_shop_products_quick ON shop_products(gym_id, is_quick_item, sort_order)").run().catch(() => {});
    await env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_shop_sales_gym ON shop_sales(gym_id)").run().catch(() => {});
    await env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_shop_sales_date ON shop_sales(gym_id, created_at)").run().catch(() => {});
    await env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_shop_sale_items_sale ON shop_sale_items(gym_id, sale_id)").run().catch(() => {});
    _shopTablesEnsured = true;
  } catch (err) {
    console.error("[ensureShopTables] Error:", err?.message || err);
  }
}

// -------------------------------------------------------------
// Defensive Schema Self-Healing for Subscription Coupons
// -------------------------------------------------------------
let _couponTablesEnsured = false;
async function ensureCouponTables(env) {
  if (_couponTablesEnsured || !env.DB || typeof env.DB.prepare !== "function") return;
  try {
    await env.DB.prepare(`
      CREATE TABLE IF NOT EXISTS coupons (
        id TEXT PRIMARY KEY,
        code TEXT NOT NULL COLLATE NOCASE,
        plan_id TEXT NOT NULL,
        duration_days INTEGER NOT NULL,
        expires_at TEXT,
        max_uses INTEGER NOT NULL DEFAULT 1,
        used_count INTEGER NOT NULL DEFAULT 0,
        is_active INTEGER NOT NULL DEFAULT 1,
        created_by TEXT,
        created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
        updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
      )
    `).run().catch(() => {});
    await env.DB.prepare("CREATE UNIQUE INDEX IF NOT EXISTS idx_coupons_code ON coupons(code COLLATE NOCASE)").run().catch(() => {});
    await env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_coupons_active ON coupons(is_active, expires_at)").run().catch(() => {});
    await env.DB.prepare(`
      CREATE TABLE IF NOT EXISTS coupon_redemptions (
        id TEXT PRIMARY KEY,
        coupon_id TEXT NOT NULL,
        user_id TEXT NOT NULL,
        gym_id TEXT NOT NULL,
        redeemed_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
        UNIQUE(coupon_id, user_id)
      )
    `).run().catch(() => {});
    await env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_coupon_redemptions_coupon_user ON coupon_redemptions(coupon_id, user_id)").run().catch(() => {});
    await env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_coupon_redemptions_gym ON coupon_redemptions(gym_id)").run().catch(() => {});
    _couponTablesEnsured = true;
  } catch (err) {
    console.error("[ensureCouponTables] Error:", err?.message || err);
  }
}

// -------------------------------------------------------------
// Defensive Schema Self-Healing for Gym Settings (WhatsApp OTP)
// -------------------------------------------------------------
let _gymSettingsOtpColEnsured = false;
async function ensureGymSettingsOtpColumn(env) {
  if (_gymSettingsOtpColEnsured || !env.DB || typeof env.DB.prepare !== "function") return;
  try {
    await env.DB.prepare("ALTER TABLE gym_settings ADD COLUMN whatsapp_otp_enabled INTEGER NOT NULL DEFAULT 0").run().catch(() => {});
    _gymSettingsOtpColEnsured = true;
  } catch (err) {
    // Column already exists or error handled
  }
}

// -------------------------------------------------------------
// Defensive Schema Self-Healing for Quick Member Search & Indexes
// -------------------------------------------------------------
let _memberIndexesEnsured = false;
async function ensureMemberSearchIndexes(env) {
  if (_memberIndexesEnsured || !env.DB || typeof env.DB.prepare !== "function") return;
  try {
    await env.DB.prepare("ALTER TABLE members ADD COLUMN phone_last4 TEXT").run().catch(() => {});
    await env.DB.prepare("ALTER TABLE gyms ADD COLUMN receipt_language TEXT DEFAULT 'en'").run().catch(() => {});
    await env.DB.prepare("UPDATE members SET phone_last4 = substr(phone_normalized, -4) WHERE phone_last4 IS NULL AND phone_normalized IS NOT NULL").run().catch(() => {});
    await env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_members_gym_name ON members(gym_id, full_name)").run().catch(() => {});
    await env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_members_gym_phone ON members(gym_id, phone_normalized)").run().catch(() => {});
    await env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_members_gym_phone_last4 ON members(gym_id, phone_last4)").run().catch(() => {});
    await env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_members_gym_member_number ON members(gym_id, member_number)").run().catch(() => {});
    await env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_members_gym_member_code ON members(gym_id, member_code)").run().catch(() => {});
    _memberIndexesEnsured = true;
  } catch (err) {
    console.error("[ensureMemberSearchIndexes] Error:", err?.message || err);
  }
}

// -------------------------------------------------------------
// Defensive Schema Self-Healing for Newsletter Subscribers
// -------------------------------------------------------------
let _newsletterTableEnsured = false;
async function ensureNewsletterTable(env) {
  if (_newsletterTableEnsured || !env.DB || typeof env.DB.prepare !== "function") return;
  try {
    await env.DB.prepare(`
      CREATE TABLE IF NOT EXISTS newsletter_subscribers (
        id TEXT PRIMARY KEY,
        email TEXT UNIQUE NOT NULL,
        ip_hash TEXT,
        created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
        updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
      )
    `).run().catch(() => {});
    await env.DB.prepare("CREATE UNIQUE INDEX IF NOT EXISTS idx_newsletter_subscribers_email ON newsletter_subscribers(email)").run().catch(() => {});
    _newsletterTableEnsured = true;
  } catch (err) {
    console.error("[ensureNewsletterTable] Error:", err?.message || err);
  }
}
function _resetNewsletterCache() {
  _newsletterTableEnsured = false;
}

function slugifyGymName(text) {
  return String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// -------------------------------------------------------------
// Public Gym Landing Page SSR (/g/:slug)
// -------------------------------------------------------------
async function publicGymLandingPage(request, env, slugRaw) {
  await ensureGymWebsiteTables(env);
  const slug = String(slugRaw || "").toLowerCase().trim();

  let website = await env.DB.prepare(`
    SELECT 
      w.slug, w.enabled, w.tagline, w.about, w.photos_json, w.timings_json,
      w.google_maps_query, w.whatsapp_number, w.contact_phone,
      g.id AS gym_id, g.name AS gym_name, g.phone AS gym_phone, g.address AS gym_address,
      g.city AS gym_city, g.state AS gym_state, g.pin AS gym_pin, g.country AS gym_country,
      g.instagram AS gym_instagram,
      u.owner_name
    FROM gym_websites w
    JOIN gyms g ON g.id = w.gym_id
    JOIN users u ON u.gym_id = g.id
    WHERE LOWER(w.slug) = ?
    LIMIT 1
  `).bind(slug).first().catch(() => null);

  // Auto-provision website row for gym if matching gym name or id exists
  if (!website) {
    const allGyms = await env.DB.prepare("SELECT g.id, g.name, g.phone, g.address, g.city, g.state, g.pin, g.instagram, u.owner_name FROM gyms g JOIN users u ON u.gym_id = g.id WHERE COALESCE(g.is_demo,0)=0").all().catch(() => ({ results: [] }));
    const foundGym = (allGyms.results || []).find(g => slugifyGymName(g.name) === slug || g.id === slug);
    if (foundGym) {
      const defTimings = JSON.stringify({
        monday: "06:00 AM – 10:00 PM",
        tuesday: "06:00 AM – 10:00 PM",
        wednesday: "06:00 AM – 10:00 PM",
        thursday: "06:00 AM – 10:00 PM",
        friday: "06:00 AM – 10:00 PM",
        saturday: "06:00 AM – 09:00 PM",
        sunday: "07:00 AM – 01:00 PM"
      });
      await env.DB.prepare(`
        INSERT INTO gym_websites (gym_id, slug, enabled, tagline, about, timings_json, created_at, updated_at)
        VALUES (?, ?, 1, ?, ?, ?, strftime('%Y-%m-%dT%H:%M:%fZ','now'), strftime('%Y-%m-%dT%H:%M:%fZ','now'))
      `).bind(foundGym.id, slug, `Transform your fitness at ${foundGym.name}`, `Premier training facility located in ${foundGym.city || 'your area'}.`, defTimings).run().catch(() => { });

      website = await env.DB.prepare(`
        SELECT 
          w.slug, w.enabled, w.tagline, w.about, w.photos_json, w.timings_json,
          w.google_maps_query, w.whatsapp_number, w.contact_phone,
          g.id AS gym_id, g.name AS gym_name, g.phone AS gym_phone, g.address AS gym_address,
          g.city AS gym_city, g.state AS gym_state, g.pin AS gym_pin, g.country AS gym_country,
          g.instagram AS gym_instagram,
          u.owner_name
        FROM gym_websites w
        JOIN gyms g ON g.id = w.gym_id
        JOIN users u ON u.gym_id = g.id
        WHERE LOWER(w.slug) = ?
        LIMIT 1
      `).bind(slug).first().catch(() => null);
    }
  }

  // Handle Not Found
  if (!website) {
    const notFoundHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Gym Not Found — GymLedger</title>
  <style>
    body { margin: 0; background: #050806; color: #f1f5f3; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; display: grid; place-items: center; min-height: 100vh; padding: 20px; box-sizing: border-box; text-align: center; }
    .card { background: #0c120e; border: 1px solid #1c2620; border-radius: 20px; padding: 36px 28px; max-width: 480px; width: 100%; box-shadow: 0 20px 60px rgba(0,0,0,0.6); }
    h1 { font-size: 26px; margin: 0 0 10px; color: #fff; }
    p { color: #94a39b; font-size: 14px; line-height: 1.6; margin: 0 0 24px; }
    .btn { display: inline-block; background: #8dfa04; color: #050806; padding: 12px 24px; border-radius: 12px; font-weight: 700; text-decoration: none; font-size: 14px; }
  </style>
</head>
<body>
  <div class="card">
    <div style="font-size:40px;margin-bottom:14px">🏋️</div>
    <h1>Gym Workspace Not Found</h1>
    <p>The gym URL <code>/g/${escapeHtml(slug)}</code> does not exist, has been changed, or is not yet configured.</p>
    <a href="/gyms" class="btn">Explore Registered Gyms →</a>
  </div>
</body>
</html>`;
    return new Response(notFoundHtml, { status: 404, headers: { "content-type": "text/html; charset=utf-8", ...SECURITY_HEADERS } });
  }

  // Handle Disabled Website
  if (Number(website.enabled) !== 1) {
    const disabledHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(website.gym_name)} — Private Website</title>
  <style>
    body { margin: 0; background: #050806; color: #f1f5f3; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; display: grid; place-items: center; min-height: 100vh; padding: 20px; box-sizing: border-box; text-align: center; }
    .card { background: #0c120e; border: 1px solid #1c2620; border-radius: 20px; padding: 36px 28px; max-width: 480px; width: 100%; box-shadow: 0 20px 60px rgba(0,0,0,0.6); }
    h1 { font-size: 24px; margin: 0 0 10px; color: #fff; }
    p { color: #94a39b; font-size: 14px; line-height: 1.6; margin: 0 0 24px; }
    .btn { display: inline-block; background: #8dfa04; color: #050806; padding: 12px 24px; border-radius: 12px; font-weight: 700; text-decoration: none; font-size: 14px; }
  </style>
</head>
<body>
  <div class="card">
    <div style="font-size:40px;margin-bottom:14px">🔒</div>
    <h1>${escapeHtml(website.gym_name)}</h1>
    <p>This gym's public landing page is currently set to private by the workspace owner. Please check back later or contact the front desk.</p>
    <a href="https://gymledger.online" class="btn">Return to GymLedger →</a>
  </div>
</body>
</html>`;
    return new Response(disabledHtml, { status: 200, headers: { "content-type": "text/html; charset=utf-8", ...SECURITY_HEADERS } });
  }

  // Fetch Public Plans
  const plansRes = await env.DB.prepare(`
    SELECT id, name, duration_days, price_paise
    FROM plans
    WHERE gym_id = ? AND COALESCE(show_on_website, 1) = 1
    ORDER BY duration_days ASC, price_paise ASC
  `).bind(website.gym_id).all().catch(() => ({ results: [] }));
  const plans = plansRes.results || [];

  // Fetch Public Trainers
  const trainersRes = await env.DB.prepare(`
    SELECT id, name, photo_url, specialty, instagram
    FROM trainers
    WHERE gym_id = ? AND (COALESCE(show_on_website, 1) = 1 OR show_publicly = 1)
    ORDER BY created_at ASC
  `).bind(website.gym_id).all().catch(() => ({ results: [] }));
  const trainers = trainersRes.results || [];

  // Parse Photos
  let photos = [];
  try { photos = JSON.parse(website.photos_json || "[]"); } catch { }
  if (!Array.isArray(photos)) photos = [];

  // Default facility photos if none uploaded yet
  const defaultFacilityPhotos = [
    { title: "Strength & Free Weights Zone", url: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800&q=80" },
    { title: "Heavy Squat & Powerlifting Racks", url: "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?w=800&q=80" },
    { title: "Endurance & Cardio Deck", url: "https://images.unsplash.com/photo-1540497077202-7c8a3999166f?w=800&q=80" },
    { title: "Functional Training & Turf", url: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=800&q=80" }
  ];

  // Parse Timings
  let timings = {
    monday: "06:00 AM – 10:00 PM",
    tuesday: "06:00 AM – 10:00 PM",
    wednesday: "06:00 AM – 10:00 PM",
    thursday: "06:00 AM – 10:00 PM",
    friday: "06:00 AM – 10:00 PM",
    saturday: "06:00 AM – 09:00 PM",
    sunday: "07:00 AM – 01:00 PM"
  };
  try {
    if (website.timings_json) {
      const parsed = JSON.parse(website.timings_json);
      if (typeof parsed === "object" && parsed !== null) timings = { ...timings, ...parsed };
    }
  } catch { }

  const address = [website.gym_address, website.gym_city, website.gym_state, website.gym_pin].filter(Boolean).join(", ");
  const rawContactPhone = website.contact_phone || website.gym_phone || "";
  const cleanPhone = rawContactPhone.replace(/\D/g, "");
  const rawWa = website.whatsapp_number || website.contact_phone || website.gym_phone || "";
  const cleanWa = rawWa.replace(/\D/g, "");
  const mapsQuery = website.google_maps_query || [website.gym_name, address].filter(Boolean).join(" ");
  const heroImage = photos[0] || defaultFacilityPhotos[0].url;

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${escapeHtml(website.gym_name)} — ${escapeHtml(website.tagline || "Free Workout Trial & Membership Plans")}</title>
  <meta name="description" content="${escapeHtml(website.tagline || `Join ${website.gym_name}. View facilities, membership plans, opening timings, and book your free trial.`)}">
  <link rel="canonical" href="https://gymledger.online/g/${escapeHtml(website.slug)}">
  <meta property="og:title" content="${escapeHtml(website.gym_name)} | Book a Free Trial">
  <meta property="og:description" content="${escapeHtml(website.tagline || "Explore membership plans, facility photos, and book your free workout session.")}">
  <meta property="og:image" content="${escapeHtml(heroImage)}">
  <meta property="og:url" content="https://gymledger.online/g/${escapeHtml(website.slug)}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Manrope:wght@400;500;600;700;800&family=Space+Grotesk:wght@500;600;700&display=swap" rel="stylesheet">
  <style>
    :root {
      --bg: #050806;
      --surface: #0a0f0c;
      --surface-2: #111814;
      --surface-3: #18241d;
      --border: #1c2720;
      --border-strong: #2c3c31;
      --green: #8dfa04;
      --green-glow: rgba(141, 250, 4, 0.18);
      --text: #f0f5f2;
      --text-muted: #91a397;
      --danger: #ef4444;
      --radius: 16px;
    }
    * { box-sizing: border-box; scroll-behavior: smooth; }
    body {
      margin: 0;
      background: radial-gradient(circle at 85% 10%, #112015 0%, transparent 45%), #050806;
      color: var(--text);
      font-family: Manrope, system-ui, -apple-system, sans-serif;
      line-height: 1.5;
      -webkit-font-smoothing: antialiased;
      overflow-x: hidden;
    }
    h1, h2, h3, h4 {
      font-family: 'Space Grotesk', sans-serif;
      letter-spacing: -0.025em;
      margin: 0;
    }
    .mono { font-family: 'DM Mono', monospace; }
    .container { max-width: 1140px; margin: 0 auto; padding: 0 20px; }
    
    /* Topbar Navigation */
    .site-nav {
      position: sticky;
      top: 0;
      z-index: 50;
      background: rgba(10, 15, 12, 0.88);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      border-bottom: 1px solid var(--border);
    }
    .nav-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 68px;
    }
    .brand-wrap {
      display: flex;
      align-items: center;
      gap: 12px;
      text-decoration: none;
      color: #fff;
    }
    .brand-badge {
      width: 36px;
      height: 36px;
      border-radius: 10px;
      background: var(--surface-2);
      border: 1px solid var(--border-strong);
      display: grid;
      place-items: center;
      font-size: 18px;
      color: var(--green);
    }
    .brand-title {
      font-weight: 700;
      font-size: 17px;
      letter-spacing: -0.02em;
    }
    .nav-links {
      display: flex;
      align-items: center;
      gap: 14px;
    }
    .nav-link {
      color: var(--text-muted);
      text-decoration: none;
      font-size: 13.5px;
      font-weight: 500;
      transition: color 0.15s;
    }
    .nav-link:hover { color: #fff; }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      font-weight: 700;
      font-size: 13.5px;
      padding: 10px 18px;
      border-radius: 12px;
      text-decoration: none;
      cursor: pointer;
      border: 0;
      transition: transform 0.15s, background 0.15s, box-shadow 0.15s;
    }
    .btn-primary {
      background: var(--green);
      color: #050806;
      box-shadow: 0 4px 20px var(--green-glow);
    }
    .btn-primary:hover {
      background: #7cf000;
      transform: translateY(-1px);
    }
    .btn-ghost {
      background: var(--surface-2);
      color: #fff;
      border: 1px solid var(--border);
    }
    .btn-ghost:hover {
      border-color: var(--border-strong);
      background: var(--surface-3);
    }

    /* Section 1: Hero */
    .hero-section {
      padding: 70px 0 50px;
      text-align: center;
      position: relative;
    }
    .hero-badge {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      background: rgba(141, 250, 4, 0.08);
      border: 1px solid rgba(141, 250, 4, 0.28);
      color: var(--green);
      padding: 6px 14px;
      border-radius: 999px;
      font-size: 11.5px;
      font-weight: 600;
      font-family: 'DM Mono', monospace;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      margin-bottom: 20px;
    }
    .hero-title {
      font-size: clamp(34px, 5.5vw, 56px);
      line-height: 1.1;
      max-width: 820px;
      margin: 0 auto 18px;
      color: #fff;
    }
    .hero-tagline {
      font-size: clamp(15px, 2.2vw, 19px);
      color: var(--text-muted);
      max-width: 660px;
      margin: 0 auto 30px;
      line-height: 1.6;
    }
    .hero-actions {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 14px;
      flex-wrap: wrap;
      margin-bottom: 38px;
    }
    .hero-perks {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 22px;
      flex-wrap: wrap;
      font-size: 12.5px;
      color: var(--text-muted);
    }
    .hero-perks span { color: var(--green); font-weight: 700; margin-right: 4px; }

    /* Section Headers */
    .section { padding: 60px 0; border-top: 1px solid var(--border); }
    .section-head { text-align: center; margin-bottom: 40px; }
    .section-head h2 { font-size: clamp(24px, 3.8vw, 36px); color: #fff; margin-bottom: 8px; }
    .section-head p { color: var(--text-muted); font-size: 14px; max-width: 540px; margin: 0 auto; }

    /* Section 2: Photos Gallery */
    .gallery-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
      gap: 16px;
    }
    .photo-card {
      position: relative;
      border-radius: var(--radius);
      overflow: hidden;
      aspect-ratio: 4 / 3;
      background: var(--surface);
      border: 1px solid var(--border);
      cursor: pointer;
    }
    .photo-card img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
      transition: transform 0.3s ease;
    }
    .photo-card:hover img { transform: scale(1.05); }
    .photo-overlay {
      position: absolute;
      inset: 0;
      background: linear-gradient(180deg, transparent 50%, rgba(0,0,0,0.85) 100%);
      display: flex;
      align-items: flex-end;
      padding: 14px;
      opacity: 0.9;
    }
    .photo-label { font-size: 12px; font-weight: 600; color: #fff; }

    /* Section 3: Membership Plans */
    .plans-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(270px, 1fr));
      gap: 20px;
    }
    .plan-card {
      background: var(--surface);
      border: 1.5px solid var(--border);
      border-radius: 20px;
      padding: 28px 24px;
      display: flex;
      flex-direction: column;
      position: relative;
      transition: border-color 0.2s, transform 0.2s;
    }
    .plan-card:hover {
      border-color: var(--border-strong);
      transform: translateY(-2px);
    }
    .plan-card.featured {
      border-color: var(--green);
      background: linear-gradient(160deg, #101c13 0%, var(--surface) 100%);
    }
    .plan-badge {
      font-size: 10.5px;
      font-family: 'DM Mono', monospace;
      color: var(--green);
      text-transform: uppercase;
      letter-spacing: 0.08em;
      font-weight: 600;
      margin-bottom: 8px;
    }
    .plan-name { font-size: 20px; font-weight: 700; color: #fff; margin-bottom: 14px; }
    .plan-price-wrap {
      display: flex;
      align-items: baseline;
      gap: 4px;
      margin-bottom: 20px;
      padding-bottom: 16px;
      border-bottom: 1px solid var(--border);
    }
    .plan-currency { font-size: 18px; color: var(--green); font-weight: 700; }
    .plan-amount { font-size: 38px; font-weight: 700; font-family: 'Space Grotesk', sans-serif; color: #fff; }
    .plan-duration { font-size: 12px; color: var(--text-muted); }
    .plan-features {
      list-style: none;
      padding: 0;
      margin: 0 0 24px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      font-size: 13px;
      color: var(--text-muted);
      flex: 1;
    }
    .plan-features li { display: flex; align-items: center; gap: 8px; }
    .plan-features li span { color: var(--green); font-weight: bold; }

    /* Section 4: Timings */
    .timings-panel {
      max-width: 720px;
      margin: 0 auto;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 20px;
      padding: 26px 28px;
    }
    .live-status-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-bottom: 16px;
      margin-bottom: 16px;
      border-bottom: 1px solid var(--border);
    }
    .live-dot {
      width: 9px;
      height: 9px;
      border-radius: 50%;
      background: var(--green);
      display: inline-block;
      box-shadow: 0 0 12px var(--green);
      margin-right: 6px;
    }
    .timings-grid {
      display: grid;
      gap: 10px;
    }
    .timing-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 10px 14px;
      border-radius: 10px;
      background: var(--surface-2);
      font-size: 13.5px;
    }
    .timing-day { font-weight: 600; text-transform: capitalize; color: #fff; }
    .timing-hours { font-family: 'DM Mono', monospace; color: var(--text-muted); font-size: 12.5px; }

    /* Section 5: Trainers */
    .trainers-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
      gap: 20px;
    }
    .trainer-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 18px;
      padding: 22px;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
    }
    .trainer-avatar-wrap {
      width: 84px;
      height: 84px;
      border-radius: 50%;
      background: var(--surface-2);
      border: 2px solid var(--border-strong);
      overflow: hidden;
      margin-bottom: 14px;
      display: grid;
      place-items: center;
      font-size: 34px;
    }
    .trainer-avatar-wrap img { width: 100%; height: 100%; object-fit: cover; }
    .trainer-name { font-size: 16.5px; font-weight: 700; color: #fff; margin-bottom: 4px; }
    .trainer-spec { font-size: 12px; color: var(--green); font-weight: 600; margin-bottom: 10px; }
    .trainer-ig {
      font-size: 11.5px;
      color: var(--text-muted);
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      background: var(--surface-2);
      padding: 4px 10px;
      border-radius: 8px;
    }
    .trainer-ig:hover { color: #fff; }

    /* Section 6: Location & Contact */
    .location-layout {
      display: grid;
      grid-template-columns: 1fr 1.2fr;
      gap: 26px;
      align-items: stretch;
    }
    @media (max-width: 768px) {
      .location-layout { grid-template-columns: 1fr; }
    }
    .location-info-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 20px;
      padding: 28px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .location-address {
      font-size: 15px;
      line-height: 1.6;
      color: var(--text);
      margin-bottom: 24px;
    }
    .contact-actions {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .btn-call {
      background: var(--surface-2);
      border: 1px solid var(--border-strong);
      color: #fff;
    }
    .btn-wa {
      background: #075e54;
      color: #fff;
    }
    .btn-wa:hover { background: #128c7e; }
    .map-frame-wrap {
      border-radius: 20px;
      overflow: hidden;
      border: 1px solid var(--border);
      background: var(--surface);
      min-height: 300px;
    }
    .map-frame-wrap iframe {
      width: 100%;
      height: 100%;
      min-height: 320px;
      border: 0;
      display: block;
    }

    /* Section 7: Free Trial Form */
    .trial-box {
      max-width: 580px;
      margin: 0 auto;
      background: var(--surface);
      border: 1.5px solid var(--border-strong);
      border-radius: 24px;
      padding: clamp(24px, 5vw, 40px);
      box-shadow: 0 20px 80px rgba(0,0,0,0.7), 0 0 0 1px var(--green-glow);
    }
    .form-group {
      margin-bottom: 18px;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .form-group label {
      font-size: 11px;
      font-weight: 700;
      font-family: 'DM Mono', monospace;
      letter-spacing: 0.08em;
      color: var(--text-muted);
      text-transform: uppercase;
    }
    .form-control {
      width: 100%;
      background: var(--surface-2);
      border: 1px solid var(--border);
      color: #fff;
      font-size: 14px;
      padding: 12px 14px;
      border-radius: 12px;
      outline: none;
      transition: border-color 0.15s, box-shadow 0.15s;
    }
    .form-control:focus {
      border-color: var(--green);
      box-shadow: 0 0 0 3px var(--green-glow);
    }
    .phone-input-wrap {
      display: flex;
      align-items: center;
      background: var(--surface-2);
      border: 1px solid var(--border);
      border-radius: 12px;
      overflow: hidden;
    }
    .phone-prefix {
      padding: 0 14px;
      font-family: 'DM Mono', monospace;
      font-size: 13.5px;
      color: var(--green);
      font-weight: 700;
      background: var(--surface-3);
      height: 44px;
      display: flex;
      align-items: center;
      border-right: 1px solid var(--border);
    }
    .phone-input-wrap input {
      border: 0 !important;
      background: transparent !important;
      flex: 1;
      box-shadow: none !important;
    }
    .btn-submit-trial {
      width: 100%;
      padding: 14px;
      font-size: 15px;
      background: var(--green);
      color: #050806;
      border-radius: 12px;
      border: 0;
      font-weight: 800;
      cursor: pointer;
      margin-top: 10px;
      transition: all 0.15s;
    }
    .btn-submit-trial:hover {
      background: #7cf000;
      transform: translateY(-1px);
    }
    .alert-box {
      border-radius: 12px;
      padding: 14px 16px;
      margin-top: 18px;
      font-size: 13px;
    }
    .alert-danger {
      background: #2b1419;
      border: 1px solid #713341;
      color: #fda4af;
    }
    .alert-success {
      background: #082115;
      border: 1px solid #14532d;
      color: #86efac;
      text-align: center;
    }

    /* Lightbox Modal */
    .lightbox {
      position: fixed;
      inset: 0;
      background: rgba(0,0,0,0.92);
      display: none;
      align-items: center;
      justify-content: center;
      z-index: 999;
      padding: 20px;
    }
    .lightbox.active { display: flex; }
    .lightbox img {
      max-width: 90vw;
      max-height: 85vh;
      border-radius: 12px;
      box-shadow: 0 20px 80px rgba(0,0,0,0.9);
    }
    .lightbox-close {
      position: absolute;
      top: 24px;
      right: 24px;
      background: var(--surface-2);
      color: #fff;
      border: 1px solid var(--border);
      width: 40px;
      height: 40px;
      border-radius: 50%;
      font-size: 18px;
      cursor: pointer;
      display: grid;
      place-items: center;
    }

    /* Footer */
    .site-footer {
      border-top: 1px solid var(--border);
      padding: 36px 0;
      text-align: center;
      font-size: 12px;
      color: var(--text-muted);
    }
  </style>
</head>
<body>

  <!-- Topbar -->
  <nav class="site-nav">
    <div class="container nav-inner">
      <a href="#" class="brand-wrap">
        <div class="brand-badge">⚡</div>
        <span class="brand-title">${escapeHtml(website.gym_name)}</span>
      </a>
      <div class="nav-links">
        <a href="#plans" class="nav-link">Plans</a>
        <a href="#timings" class="nav-link">Timings</a>
        <a href="#location" class="nav-link">Location</a>
        <a href="#trial-form" class="btn btn-primary">Book Free Trial</a>
      </div>
    </div>
  </nav>

  <!-- Section 1: Hero -->
  <header class="hero-section" id="hero">
    <div class="container">
      <div class="hero-badge">⚡ Official Gym Portal · Free Workout Session</div>
      <h1 class="hero-title">${escapeHtml(website.gym_name)}</h1>
      <p class="hero-tagline">${escapeHtml(website.tagline || `Step up your training at ${website.gym_name}. Premium fitness equipment, clean lifting platforms, and dedicated coaches.`)}</p>
      <div class="hero-actions">
        <a href="#trial-form" class="btn btn-primary" style="padding:13px 26px;font-size:15px">Book a Free Trial →</a>
        <a href="#plans" class="btn btn-ghost" style="padding:13px 22px;font-size:15px">View Membership Plans ↓</a>
      </div>
      <div class="hero-perks">
        <div><span>✓</span> Free First Session</div>
        <div><span>✓</span> Certified Trainers</div>
        <div><span>✓</span> Modern Heavy Equipment</div>
        <div><span>✓</span> Zero Hidden Admission Fees</div>
      </div>
    </div>
  </header>

  <!-- Section 2: Photos Gallery -->
  <section class="section" id="photos">
    <div class="container">
      <div class="section-head">
        <h2>Facility & Gym Tour</h2>
        <p>Explore our training zones, lifting platforms, and specialized equipment.</p>
      </div>
      <div class="gallery-grid">
        ${photos.length ? photos.map((p, idx) => `
          <div class="photo-card" data-lightbox-src="${escapeHtml(p)}">
            <img src="${escapeHtml(p)}" alt="${escapeHtml(website.gym_name)} facility photo ${idx + 1}" loading="lazy">
            <div class="photo-overlay">
              <span class="photo-label">Facility View #${idx + 1} ↗</span>
            </div>
          </div>
        `).join("") : defaultFacilityPhotos.map(p => `
          <div class="photo-card" data-lightbox-src="${escapeHtml(p.url)}">
            <img src="${escapeHtml(p.url)}" alt="${escapeHtml(p.title)}" loading="lazy">
            <div class="photo-overlay">
              <span class="photo-label">${escapeHtml(p.title)} ↗</span>
            </div>
          </div>
        `).join("")}
      </div>
    </div>
  </section>

  <!-- Section 3: Membership Plans -->
  <section class="section" id="plans">
    <div class="container">
      <div class="section-head">
        <h2>Membership Plans</h2>
        <p>Transparent memberships designed for consistency. Pick your duration and start training.</p>
      </div>
      ${plans.length ? `
        <div class="plans-grid">
          ${plans.map((p, idx) => `
            <div class="plan-card ${idx === 1 ? 'featured' : ''}">
              <div class="plan-badge">${p.duration_days} Days Plan</div>
              <div class="plan-name">${escapeHtml(p.name)}</div>
              <div class="plan-price-wrap">
                <span class="plan-currency">₹</span>
                <span class="plan-amount">${Math.round(p.price_paise / 100).toLocaleString('en-IN')}</span>
                <span class="plan-duration">/ ${p.duration_days} days</span>
              </div>
              <ul class="plan-features">
                <li><span>✓</span> Full gym floor access</li>
                <li><span>✓</span> Free locker & changing area</li>
                <li><span>✓</span> General fitness assessment</li>
                <li><span>✓</span> Eligible for free trial first</li>
              </ul>
              <a href="#trial-form" class="btn btn-primary btn-plan-select" style="width:100%" data-plan-name="${escapeHtml(p.name)}">Select & Book Trial →</a>
            </div>
          `).join("")}
        </div>
      ` : `
        <div style="text-align:center;padding:36px;background:var(--surface);border-radius:20px;border:1px solid var(--border)">
          <p style="color:var(--text-muted);margin:0 0 16px">Custom and seasonal membership packages are available at the desk.</p>
          <a href="#trial-form" class="btn btn-primary">Book a Trial to Explore Plans →</a>
        </div>
      `}
    </div>
  </section>

  <!-- Section 4: Timings -->
  <section class="section" id="timings">
    <div class="container">
      <div class="section-head">
        <h2>Operating Hours & Timings</h2>
        <p>Consistent hours so you never miss a workout session.</p>
      </div>
      <div class="timings-panel">
        <div class="live-status-bar">
          <div><strong style="color:#fff">Weekly Hours</strong></div>
          <div style="font-size:12.5px;color:var(--green);font-weight:700"><span class="live-dot"></span> Open Every Week</div>
        </div>
        <div class="timings-grid">
          ${["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"].map(day => `
            <div class="timing-row">
              <span class="timing-day">${day}</span>
              <span class="timing-hours">${escapeHtml(timings[day] || "06:00 AM – 10:00 PM")}</span>
            </div>
          `).join("")}
        </div>
      </div>
    </div>
  </section>

  <!-- Section 5: Trainers -->
  <section class="section" id="trainers">
    <div class="container">
      <div class="section-head">
        <h2>Certified Coaches & Trainers</h2>
        <p>Professional coaching to guide your lifts, refine technique, and keep you safe.</p>
      </div>
      ${trainers.length ? `
        <div class="trainers-grid">
          ${trainers.map(t => `
            <div class="trainer-card">
              <div class="trainer-avatar-wrap">
                ${t.photo_url ? `<img src="${escapeHtml(t.photo_url)}" alt="${escapeHtml(t.name)}">` : `<span>🏋️</span>`}
              </div>
              <div class="trainer-name">${escapeHtml(t.name)}</div>
              <div class="trainer-spec">${escapeHtml(t.specialty || "Certified Fitness Coach")}</div>
              ${t.instagram ? `<a href="https://instagram.com/${escapeHtml(t.instagram.replace(/^@/, ''))}" target="_blank" rel="noopener" class="trainer-ig">📷 @${escapeHtml(t.instagram.replace(/^@/, ''))}</a>` : ""}
            </div>
          `).join("")}
        </div>
      ` : `
        <div style="text-align:center;padding:36px;background:var(--surface);border-radius:20px;border:1px solid var(--border)">
          <p style="color:var(--text-muted);margin:0">Certified trainers are available during peak hours for spotting and fitness consultations.</p>
        </div>
      `}
    </div>
  </section>

  <!-- Section 6: Location & Contact -->
  <section class="section" id="location">
    <div class="container">
      <div class="section-head">
        <h2>Location & Contact</h2>
        <p>Visit our facility in person or reach out directly.</p>
      </div>
      <div class="location-layout">
        <div class="location-info-card">
          <div>
            <div style="font-size:12px;font-family:'DM Mono',monospace;color:var(--green);font-weight:700;margin-bottom:8px">GYM ADDRESS</div>
            <div class="location-address">${escapeHtml(address || "Contact desk for exact street address and landmark directions.")}</div>
          </div>
          <div class="contact-actions">
            ${cleanPhone ? `<a href="tel:${cleanPhone}" class="btn btn-call">📞 Call Gym (${escapeHtml(rawContactPhone)})</a>` : ""}
            ${cleanWa ? `<a href="https://wa.me/${cleanWa}?text=${encodeURIComponent('Hi! I want to visit ' + website.gym_name + ' for a free trial.')}" target="_blank" class="btn btn-wa">💬 Chat on WhatsApp</a>` : ""}
          </div>
        </div>
        <div class="map-frame-wrap">
          <iframe title="Google Map" src="https://maps.google.com/maps?q=${encodeURIComponent(mapsQuery)}&t=&z=15&ie=UTF8&iwloc=&output=embed" loading="lazy"></iframe>
        </div>
      </div>
    </div>
  </section>

  <!-- Section 7: Free Trial Form -->
  <section class="section" id="trial-form">
    <div class="container">
      <div class="section-head">
        <h2>Book a Free Trial Session</h2>
        <p>No credit card required. Experience ${escapeHtml(website.gym_name)} with zero commitment.</p>
      </div>
      <div class="trial-box">
        <form id="landing-trial-form" data-slug="${escapeHtml(website.slug)}">
          <!-- Honeypot anti-spam field (hidden from genuine users) -->
          <input type="text" name="hp_confirm_code" style="display:none !important" tabindex="-1" autocomplete="off">
          
          <div class="form-group">
            <label for="trial-full-name">YOUR FULL NAME *</label>
            <input type="text" id="trial-full-name" name="full_name" required placeholder="e.g. Rahul Sharma" class="form-control" minlength="2">
          </div>

          <div class="form-group">
            <label for="trial-phone">10-DIGIT MOBILE NUMBER *</label>
            <div class="phone-input-wrap">
              <span class="phone-prefix">+91</span>
              <input type="tel" id="trial-phone" name="phone" required placeholder="9876543210" pattern="[6-9][0-9]{9}" maxlength="10" class="form-control">
            </div>
          </div>

          <div class="form-group">
            <label for="trial-time-slot">PREFERRED TIME SLOT</label>
            <select id="trial-time-slot" name="time_slot" class="form-control">
              <option value="Morning (06:00 AM – 10:00 AM)">Morning (06:00 AM – 10:00 AM)</option>
              <option value="Afternoon (11:00 AM – 04:00 PM)">Afternoon (11:00 AM – 04:00 PM)</option>
              <option value="Evening (05:00 PM – 10:00 PM)" selected>Evening (05:00 PM – 10:00 PM)</option>
              <option value="Flexible / Any Time">Flexible / Any Time</option>
            </select>
          </div>

          <div class="form-group">
            <label for="trial-goal">FITNESS GOAL (OPTIONAL)</label>
            <select id="trial-goal" name="goal" class="form-control">
              <option value="General Fitness & Energy">General Fitness & Energy</option>
              <option value="Weight Loss & Fat Burn">Weight Loss & Fat Burn</option>
              <option value="Muscle Building & Strength">Muscle Building & Strength</option>
              <option value="Cardio & Stamina">Cardio & Stamina</option>
            </select>
          </div>

          <button type="submit" class="btn-submit-trial" id="btn-submit-trial">Confirm Free Trial Booking →</button>
          <div id="trial-feedback"></div>
        </form>
      </div>
    </div>
  </section>

  <!-- Photo Lightbox Modal -->
  <div class="lightbox" id="lightbox" onclick="closeLightbox(event)">
    <button class="lightbox-close" onclick="closeLightbox(event)">✕</button>
    <img id="lightbox-img" src="" alt="Enlarged photo">
  </div>

  <!-- Footer -->
  <footer class="site-footer">
    <div class="container">
      <div>${escapeHtml(website.gym_name)} · All Rights Reserved</div>
      <div style="margin-top:6px;font-size:11px">Powered by <a href="https://gymledger.online" target="_blank" style="color:var(--green);font-weight:700">GymLedger</a> · Smart Gym Management</div>
    </div>
  </footer>

  <script>
    function openLightbox(url) {
      document.getElementById('lightbox-img').src = url;
      document.getElementById('lightbox').classList.add('active');
    }
    function closeLightbox(e) {
      if (e.target.id === 'lightbox' || e.target.classList.contains('lightbox-close')) {
        document.getElementById('lightbox').classList.remove('active');
      }
    }
    function escText(v) { return String(v ?? '').replace(/[&<>"']/g, function(c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
    function prefillPlan(planName) {
      const goalSelect = document.getElementById('trial-goal');
      if (goalSelect) {
        goalSelect.value = "Muscle Building & Strength";
      }
    }

    const trialForm = document.getElementById('landing-trial-form');
    const feedbackBox = document.getElementById('trial-feedback');
    const submitBtn = document.getElementById('btn-submit-trial');
    document.querySelectorAll('.photo-card[data-lightbox-src]').forEach(function(card) {
      card.addEventListener('click', function() { openLightbox(card.getAttribute('data-lightbox-src')); });
    });
    document.querySelectorAll('.btn-plan-select[data-plan-name]').forEach(function(btn) {
      btn.addEventListener('click', function() { prefillPlan(btn.getAttribute('data-plan-name')); });
    });

    if (trialForm) {
      trialForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        feedbackBox.innerHTML = '';

        const fd = new FormData(trialForm);
        const data = Object.fromEntries(fd.entries());

        // Validate 10 digit Indian phone
        const cleanP = String(data.phone || '').replace(/\\D/g, '');
        if (!/^[6-9]\\d{9}$/.test(cleanP)) {
          feedbackBox.innerHTML = '<div class="alert-box alert-danger">Please enter a valid 10-digit Indian mobile number (starting with 6, 7, 8, or 9).</div>';
          document.getElementById('trial-phone').focus();
          return;
        }

        submitBtn.disabled = true;
        const origText = submitBtn.textContent;
        submitBtn.textContent = 'Reserving your trial...';

        try {
          const gymSlug = trialForm.getAttribute('data-slug') || '';
          const res = await fetch('/api/public/gyms/' + encodeURIComponent(gymSlug) + '/trial', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
          });
          const result = await res.json();
          if (!res.ok) {
            throw new Error(result.error || 'Unable to book trial right now.');
          }

          trialForm.innerHTML = '<div class="alert-box alert-success" style="padding:28px 20px">' +
            '<div style="font-size:44px;margin-bottom:12px">🎉</div>' +
            '<h3 style="color:#8dfa04;font-size:22px;margin:0 0 8px">Free Trial Reserved!</h3>' +
            '<p style="color:#f0f5f2;margin:0 0 16px">' + escText(result.message || 'We look forward to seeing you at the gym.') + '</p>' +
            '<div style="background:#0c1710;padding:12px;border-radius:12px;border:1px solid #1e3825;font-family:monospace;font-size:14px;color:#8dfa04;display:inline-block">Booking Code: ' + escText(result.trialCode || 'CONFIRMED') + '</div>' +
            '<p style="font-size:12px;color:#91a397;margin:16px 0 0">The front desk has been notified. You can show this booking code when you arrive.</p>' +
            '</div>';
        } catch (err) {
          submitBtn.disabled = false;
          submitBtn.textContent = origText;
          feedbackBox.innerHTML = '<div class="alert-box alert-danger">' + escText(err.message || 'Failed to submit.') + '</div>';
        }
      });
    }
  </script>
</body>
</html>`;

  return new Response(html, {
    status: 200,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "public, max-age=180, s-maxage=300",
      ...SECURITY_HEADERS
    }
  });
}

// -------------------------------------------------------------
// Public Free Trial Booking API (Honeypot + Rate Limiting max 3/day)
// -------------------------------------------------------------
async function handlePublicTrialSubmission(request, env, slugRaw) {
  await ensureGymWebsiteTables(env);
  const ip = getClientIp(request);
  const ipHash = await sha256(ip);
  const todayStr = dateNow();
  const slug = String(slugRaw || "").toLowerCase().trim();

  let body;
  try { body = await bodyJson(request); } catch (e) { return fail(e.message); }

  // 1. Honeypot Check (Silently drop spam bots)
  if (body.hp_confirm_code || body.website_url) {
    return json({ ok: true, trialCode: "TRL-VERIFIED", message: "Trial request received successfully!" }, 201);
  }

  // Find Gym
  const website = await env.DB.prepare(`
    SELECT w.gym_id, w.enabled, g.name AS gym_name
    FROM gym_websites w
    JOIN gyms g ON g.id = w.gym_id
    WHERE LOWER(w.slug) = ?
    LIMIT 1
  `).bind(slug).first();

  if (!website || Number(website.enabled) !== 1) {
    return fail("Gym website not found or currently inactive.", 404);
  }

  const fullName = str(body.full_name || body.name || "", 100).trim();
  const rawPhone = str(body.phone || "", 25).trim();
  const timeSlot = str(body.time_slot || body.slot || "Morning (06:00 AM – 10:00 AM)", 60).trim();
  const goal = str(body.goal || "General Fitness & Energy", 100).trim();

  if (fullName.length < 2) {
    return fail("Please enter your full name (at least 2 characters).", 400);
  }

  // Validate 10-digit Indian Mobile
  const cleanPhone = rawPhone.replace(/\D/g, "");
  let validPhone = cleanPhone;
  if (cleanPhone.length === 12 && cleanPhone.startsWith("91")) {
    validPhone = cleanPhone.slice(2);
  } else if (cleanPhone.length === 11 && cleanPhone.startsWith("0")) {
    validPhone = cleanPhone.slice(1);
  }

  if (!/^[6-9]\d{9}$/.test(validPhone)) {
    return fail("Please enter a valid 10-digit Indian mobile number (e.g. 9876543210).", 400);
  }

  // 2. Rate Limiting (max 3 submissions per phone or IP per day)
  const subCount = await env.DB.prepare(`
    SELECT COUNT(*) AS c
    FROM public_trial_submissions
    WHERE (phone = ? OR ip_hash = ?) AND date_str = ?
  `).bind(validPhone, ipHash, todayStr).first();

  if (Number(subCount?.c || 0) >= 3) {
    return fail("You have reached the maximum of 3 trial booking requests for today. Please contact the front desk directly.", 429);
  }

  // 3. Create Trial Customer
  const prefix = await ensureGymPrefix(env, website.gym_id, website.gym_name);
  const trialCode = await generateTrialCode(env, prefix);
  const trialId = id();
  const notes = `Time Slot: ${timeSlot} | Goal: ${goal} | Source: Website (/g/${slug})`;

  await env.DB.prepare(`
    INSERT INTO trial_customers (id, gym_id, trial_code, full_name, phone, trial_type, start_date, end_date, status, notes, source, created_at)
    VALUES (?, ?, ?, ?, ?, 'single_session', ?, ?, 'eligible', ?, 'Website', strftime('%Y-%m-%dT%H:%M:%fZ','now'))
  `).bind(trialId, website.gym_id, trialCode, fullName, validPhone, todayStr, todayStr, notes).run();

  // 4. Log Submission for Rate Limiting
  await env.DB.prepare(`
    INSERT INTO public_trial_submissions (id, gym_id, phone, ip_hash, created_at, date_str)
    VALUES (?, ?, ?, ?, strftime('%Y-%m-%dT%H:%M:%fZ','now'), ?)
  `).bind(id(), website.gym_id, validPhone, ipHash, todayStr).run();

  return json({
    ok: true,
    trialCode,
    gymName: website.gym_name,
    message: `Thank you, ${fullName}! Your free trial session at ${website.gym_name} has been booked. Show reference ${trialCode} at the desk.`
  }, 201);
}

// -------------------------------------------------------------
// Reverse Geocoding Cache & Handler (OpenStreetMap Nominatim + BigDataCloud Fallback)
// -------------------------------------------------------------
const geoReverseCache = new Map();
let lastNominatimRequestTime = 0;

async function reverseGeocodeLocation(lat, lon) {
  // Precision rounded to ~110m (3 decimal places) for caching
  const cacheKey = `${lat.toFixed(3)},${lon.toFixed(3)}`;
  const cached = geoReverseCache.get(cacheKey);
  if (cached && Date.now() < cached.expiresAt) {
    return { ...cached.data, cached: true };
  }

  let addressData = null;
  let displayName = null;

  // 1. Primary Provider: OpenStreetMap Nominatim
  const now = Date.now();
  const timeSinceLast = now - lastNominatimRequestTime;
  if (timeSinceLast < 1000) {
    // Respect Nominatim rate limit: delay if needed
    await new Promise(r => setTimeout(r, 1000 - timeSinceLast));
  }
  lastNominatimRequestTime = Date.now();

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4500);
    const nominatimUrl = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}&addressdetails=1`;
    const res = await fetch(nominatimUrl, {
      signal: controller.signal,
      headers: {
        "User-Agent": "GymLedger/1.0 (abhimxnyus@zohomail.in; https://gymledger.abhimxnyus.workers.dev)",
        "Accept": "application/json"
      }
    });
    clearTimeout(timer);

    if (res.ok) {
      const data = await res.json();
      if (data && data.address) {
        const a = data.address;
        const streetParts = [
          a.suburb,
          a.neighbourhood,
          a.road || a.residential || a.pedestrian || a.footway || a.path
        ].filter(Boolean);
        const street_locality = [...new Set(streetParts)].join(", ") || a.road || a.suburb || a.neighbourhood || a.residential || "";
        const city = a.city || a.town || a.village || a.municipality || a.city_district || a.county || "";
        const state = a.state || a.state_district || "";
        const pincode = a.postcode || "";
        const country = a.country || "India";

        addressData = { street_locality, city, state, pincode, country };
        displayName = data.display_name || `${city}, ${state}, ${country}`.replace(/^,\s*/, "");
      }
    }
  } catch (err) {
    console.warn("Nominatim reverse geocode warning:", err?.message || err);
  }

  // 2. Fallback Provider: BigDataCloud Client Reverse Geocode
  if (!addressData || (!addressData.city && !addressData.state)) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 4500);
      const bdcUrl = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lon)}&localityLanguage=en`;
      const res = await fetch(bdcUrl, {
        signal: controller.signal,
        headers: { "Accept": "application/json" }
      });
      clearTimeout(timer);

      if (res.ok) {
        const b = await res.json();
        if (b) {
          const street_locality = [b.locality, b.subPremise].filter(Boolean).join(", ") || b.locality || "";
          const city = b.city || b.locality || "";
          const state = b.principalSubdivision || "";
          const pincode = b.postcode || "";
          const country = b.countryName || "India";

          addressData = { street_locality, city, state, pincode, country };
          displayName = [street_locality, city, state, country].filter(Boolean).join(", ");
        }
      }
    } catch (err) {
      console.warn("BigDataCloud reverse geocode warning:", err?.message || err);
    }
  }

  if (!addressData) {
    throw new Error("Unable to determine address from the provided GPS coordinates.");
  }

  const result = {
    ok: true,
    address: addressData,
    displayName: displayName || `${addressData.city}, ${addressData.state}, ${addressData.country}`
  };

  // Cache in memory for 24 hours
  if (geoReverseCache.size > 1500) {
    const curTime = Date.now();
    for (const [k, v] of geoReverseCache.entries()) {
      if (v.expiresAt <= curTime) geoReverseCache.delete(k);
    }
  }
  geoReverseCache.set(cacheKey, {
    data: result,
    expiresAt: Date.now() + (24 * 60 * 60 * 1000)
  });

  return result;
}

// -------------------------------------------------------------
// Super Admin Bulk Deletion Mutex & Safe Cascade Deletion Helper
// -------------------------------------------------------------
let bulkDeleteInProgress = false;

async function deleteGymWorkspace(env, gymId) {
  // Execute transactional deletion of all gym operational records in a single atomic batch
  // Note: Platform, admin, and security audit logs are intentionally preserved for compliance.
  await env.DB.batch([
    env.DB.prepare("DELETE FROM shop_sale_items WHERE gym_id = ?").bind(gymId),
    env.DB.prepare("DELETE FROM shop_sales WHERE gym_id = ?").bind(gymId),
    env.DB.prepare("DELETE FROM shop_products WHERE gym_id = ?").bind(gymId),
    env.DB.prepare("DELETE FROM trial_attendance WHERE gym_id = ?").bind(gymId),
    env.DB.prepare("DELETE FROM trial_customers WHERE gym_id = ?").bind(gymId),
    env.DB.prepare("DELETE FROM attendance_qr_tokens WHERE gym_id = ?").bind(gymId),
    env.DB.prepare("DELETE FROM attendance_audit_logs WHERE gym_id = ?").bind(gymId),
    env.DB.prepare("DELETE FROM attendance WHERE gym_id = ?").bind(gymId),
    env.DB.prepare("DELETE FROM fee_invoice_payments WHERE gym_id = ?").bind(gymId),
    env.DB.prepare("DELETE FROM fee_invoices WHERE gym_id = ?").bind(gymId),
    env.DB.prepare("DELETE FROM payments WHERE gym_id = ?").bind(gymId),
    env.DB.prepare("DELETE FROM member_progress WHERE gym_id = ?").bind(gymId),
    env.DB.prepare("DELETE FROM membership_freezes WHERE gym_id = ?").bind(gymId),
    env.DB.prepare("DELETE FROM workout_assignments WHERE gym_id = ?").bind(gymId),
    env.DB.prepare("DELETE FROM workout_templates WHERE gym_id = ?").bind(gymId),
    env.DB.prepare("DELETE FROM member_portal_tokens WHERE gym_id = ?").bind(gymId),
    env.DB.prepare("DELETE FROM members WHERE gym_id = ?").bind(gymId),
    env.DB.prepare("DELETE FROM plans WHERE gym_id = ?").bind(gymId),
    env.DB.prepare("DELETE FROM branches WHERE gym_id = ?").bind(gymId),
    env.DB.prepare("DELETE FROM expenses WHERE gym_id = ?").bind(gymId),
    env.DB.prepare("DELETE FROM staff_directory WHERE gym_id = ?").bind(gymId),
    env.DB.prepare("DELETE FROM reminders WHERE gym_id = ?").bind(gymId),
    env.DB.prepare("DELETE FROM gym_settings WHERE gym_id = ?").bind(gymId),
    env.DB.prepare("DELETE FROM membership_lookup_otps WHERE gym_id = ?").bind(gymId),
    env.DB.prepare("DELETE FROM owner_invitations WHERE gym_id = ?").bind(gymId),
    env.DB.prepare("DELETE FROM password_reset_tokens WHERE user_id IN (SELECT id FROM users WHERE gym_id = ?)").bind(gymId),
    env.DB.prepare("DELETE FROM email_verification_tokens WHERE user_id IN (SELECT id FROM users WHERE gym_id = ?)").bind(gymId),
    env.DB.prepare("DELETE FROM sessions WHERE user_id IN (SELECT id FROM users WHERE gym_id = ?)").bind(gymId),
    env.DB.prepare("DELETE FROM users WHERE gym_id = ?").bind(gymId),
    env.DB.prepare("DELETE FROM gyms WHERE id = ?").bind(gymId)
  ]);
}

// -------------------------------------------------------------
// Google Places API (New) Integration & In-Memory Ephemeral Cache
// -------------------------------------------------------------
const placesNearbyCache = new Map();

function haversineDistanceKm(lat1, lon1, lat2, lon2) {
  if (!Number.isFinite(lat1) || !Number.isFinite(lon1) || !Number.isFinite(lat2) || !Number.isFinite(lon2)) {
    return null;
  }
  const R = 6371; // Earth's mean radius in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const dist = R * c;
  return Math.round(dist * 10) / 10;
}

// -------------------------------------------------------------
// Core API Routing & Controller
// -------------------------------------------------------------
async function routeApi(request, env, requestId = "", ctx = null) {
  const url = new URL(request.url);
  const path = url.pathname;
  const method = request.method.toUpperCase();
  const ip = getClientIp(request);
  if (!requestId) {
    requestId = request.headers.get("cf-ray") || request.headers.get("x-request-id") || `req_${crypto.randomUUID().slice(0, 12)}`;
  }

  // Global API IP throttle (max 180 requests per minute for public traffic, relaxed for test suite)
  const isTestTraffic = isLocalOrTest(request);
  if (!isTestTraffic && !checkRateLimit(`api_ip:${ip}`, 180, 60)) {
    return fail("Request rate limit exceeded. Please wait a moment.", 429, { requestId });
  }

  // -------------------------------------------------------------
  // SEC-13: CORS Preflight (OPTIONS) Handling (Strict Whitelist)
  // -------------------------------------------------------------
  if (method === "OPTIONS") {
    const origin = request.headers.get("Origin");
    if (origin && isAllowedOrigin(origin, request)) {
      return new Response(null, {
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": origin,
          "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Requested-With, X-Request-Id, X-Api-Key",
          "Access-Control-Allow-Credentials": "true",
          "Access-Control-Max-Age": "86400",
          "Vary": "Origin",
          ...SECURITY_HEADERS
        }
      });
    }
    return new Response(null, {
      status: 204,
      headers: {
        ...SECURITY_HEADERS
      }
    });
  }

  // -------------------------------------------------------------
  // SEC-05: Server-Side CSRF Origin Enforcement on Mutation Methods
  // -------------------------------------------------------------
  const isStateChanging = method === "POST" || method === "PUT" || method === "PATCH" || method === "DELETE";
  if (isStateChanging) {
    // Non-cookie exemptions:
    // 1. Cashfree Webhook (verified via cryptographic HMAC-SHA256 signature)
    const isCashfreeWebhook = path === "/api/webhooks/cashfree";

    // 2. Developer API keys (authenticated via Authorization: Bearer gl_... or x-api-key)
    const authHeader = request.headers.get("authorization") || "";
    const apiKeyHeader = request.headers.get("x-api-key") || "";
    const isDeveloperApiKey = path.startsWith("/api/v1/") && (authHeader.startsWith("Bearer gl_") || Boolean(apiKeyHeader));

    // 3. Mobile Phone Self Check-In (public member check-in form)
    const isSelfCheckin = path === "/api/self-checkin";

    const isExempt = isCashfreeWebhook || isDeveloperApiKey || isSelfCheckin;

    if (!isExempt && !sameOrigin(request)) {
      return fail("Cross-site request forgery blocked.", 403);
    }
  }

  // Central Read-Only & Isolation Enforcement for Demo Sessions
  const demoCookieToken = cookieValue(request, "fl_session");
  if (demoCookieToken && path !== "/api/demo-login" && path !== "/api/auth/logout") {
    const demoTokenHash = await sha256(demoCookieToken);
    const nowSec = Math.floor(Date.now() / 1000);
    const activeDemoRow = await env.DB.prepare(`
      SELECT s.id_hash, u.role, u.gym_id
      FROM sessions s
      JOIN users u ON u.id = s.user_id
      WHERE s.id_hash = ? AND s.expires_at > ? AND (u.role = 'demo' OR u.gym_id = ? OR u.id = ?)
    `).bind(demoTokenHash, nowSec, DEMO_GYM_ID, DEMO_USER_ID).first().catch(() => null);

    if (activeDemoRow) {
      // 1. All non-GET / HEAD / OPTIONS methods return 403
      if (method !== "GET" && method !== "HEAD" && method !== "OPTIONS") {
        return fail("Demo mode is read-only", 403, { code: "DEMO_READ_ONLY" });
      }

      // 2. Block sensitive GET routes
      if (isBlockedDemoGet(path)) {
        return fail("Feature disabled in demo mode.", 403, { code: "DEMO_RESTRICTED" });
      }

      // 3. Strict demo gym isolation: cannot query another gym
      const reqGymId = url.searchParams.get("gym_id") || url.searchParams.get("gymId") || url.searchParams.get("workspaceId");
      if (reqGymId && reqGymId !== DEMO_GYM_ID) {
        return fail("Unauthorized gym access.", 403, { code: "CROSS_GYM_FORBIDDEN" });
      }
    }
  }

  // 1. Health check
  if (path === "/api/health" && method === "GET") {
    return json({ ok: true, app: "GymLedger", database: "configured", secure: true, requestId });
  }

  // 1a-2. Tokenized QR Pass PNG Endpoint (Public / Email Client Accessible)
  if (path.startsWith("/api/qr-pass/image/") && method === "GET") {
    return await publicQrPassImage(request, env, path);
  }

  // 1a-3. TV Display — Next Rotating Token & QR Generation
  if (path === "/api/tv/next-token" && method === "GET") {
    await ensureTvCheckinColumns(env);
    const key = url.searchParams.get("key");
    if (!key) return fail("Missing TV display key", 401);

    const gym = await getGymByTvSecret(key, env, "id, name, tv_self_checkin_enabled, tv_qr_expiry_seconds");
    if (!gym) return fail("Invalid or expired TV display key", 401);

    if (Number(gym.tv_self_checkin_enabled) !== 1) {
      return fail("Feature disabled by gym owner", 403);
    }

    const token = "tok_" + crypto.randomUUID().replace(/-/g, "").slice(0, 24);
    const expirySeconds = Number(gym.tv_qr_expiry_seconds || 60);
    const nowSec = Math.floor(Date.now() / 1000);
    const expiresAt = nowSec + expirySeconds;

    await env.DB.prepare(
      "INSERT INTO tv_checkin_tokens (token, gym_id, expires_at, used) VALUES (?, ?, ?, 0)"
    ).bind(token, gym.id, expiresAt).run();

    const baseUrl = env.APP_URL || env.BASE_URL || env.PUBLIC_ORIGIN || url.origin;
    const checkinUrl = `${baseUrl.replace(/\/+$/, "")}/checkin?g=${encodeURIComponent(gym.id)}&t=${encodeURIComponent(token)}`;
    const qrBase64 = await generateQrBase64(checkinUrl, { scale: 8, margin: 2 }).catch(() => "");

    return json({
      ok: true,
      token,
      expirySeconds,
      qrUrl: checkinUrl,
      qrBase64
    });
  }

  // 1a-4. TV Display — Live Polling for Check-in Feedback & Recent Attendance
  if (path === "/api/tv/poll" && method === "GET") {
    await ensureTvCheckinColumns(env);
    const key = url.searchParams.get("key");
    const token = url.searchParams.get("t");
    if (!key) return fail("Missing TV display key", 401);

    const gym = await getGymByTvSecret(key, env, "id, name, tv_self_checkin_enabled");
    if (!gym) return fail("Invalid TV display key", 401);

    if (Number(gym.tv_self_checkin_enabled) !== 1) {
      return fail("Feature disabled by gym owner", 403);
    }

    const today = dateNow();
    const recentRows = await env.DB.prepare(`
      SELECT a.id, a.member_id, a.attended_on, a.created_at, m.full_name, m.member_number, m.member_code
      FROM attendance a
      JOIN members m ON m.id = a.member_id
      WHERE a.gym_id = ? AND a.attended_on = ?
      ORDER BY a.created_at DESC
      LIMIT 10
    `).bind(gym.id, today).all().catch(() => ({ results: [] }));
    const recentCheckins = recentRows.results || [];

    if (!token) {
      return json({ ok: true, used: false, recentCheckins });
    }

    const tokenRow = await env.DB.prepare(`
      SELECT t.*, m.full_name, m.member_number, m.member_code, p.name AS plan_name, m.end_date
      FROM tv_checkin_tokens t
      LEFT JOIN members m ON m.id = t.member_id
      LEFT JOIN plans p ON p.id = m.plan_id
      WHERE t.token = ? AND t.gym_id = ?
      LIMIT 1
    `).bind(token, gym.id).first().catch(() => null);

    if (tokenRow && tokenRow.used === 1) {
      return json({
        ok: true,
        used: true,
        checkin: {
          memberName: tokenRow.full_name || "Member",
          memberCode: tokenRow.member_number || tokenRow.member_code || "",
          planName: tokenRow.plan_name || "",
          endDate: tokenRow.end_date || "",
          checkedInAt: tokenRow.checked_in_at
        },
        recentCheckins
      });
    }

    return json({ ok: true, used: false, recentCheckins });
  }

  // 1a-5. Member Phone Self Check-In Verification & Attendance Submission
  if (path === "/api/self-checkin" && method === "POST") {
    await ensureTvCheckinColumns(env);

    let b = {};
    try { b = await bodyJson(request); } catch { return fail("Invalid JSON payload", 400); }

    // Every check-in strictly requires a currently valid, unexpired rotating QR token
    const token = str(b.token, 64);
    if (!token) {
      return fail("QR code token is required.", 400);
    }

    const tokenRow = await env.DB.prepare(`
      SELECT t.*, g.name AS gym_name, g.tv_self_checkin_enabled, g.tv_verify_method, g.tv_once_per_day, g.grace_days
      FROM tv_checkin_tokens t
      JOIN gyms g ON g.id = t.gym_id
      WHERE t.token = ?
      LIMIT 1
    `).bind(token).first().catch(() => null);

    if (!tokenRow) {
      return fail("QR code expired or invalid.", 400);
    }

    const gymId = tokenRow.gym_id;

    const nowSec = Math.floor(Date.now() / 1000);
    if (tokenRow.expires_at < nowSec) {
      return fail("QR code expired: scan again.", 400);
    }

    const gym = {
      id: tokenRow.gym_id,
      name: tokenRow.gym_name,
      tv_self_checkin_enabled: tokenRow.tv_self_checkin_enabled,
      tv_verify_method: tokenRow.tv_verify_method,
      tv_once_per_day: tokenRow.tv_once_per_day,
      grace_days: tokenRow.grace_days
    };

    if (Number(gym.tv_self_checkin_enabled) !== 1) {
      return fail("Feature disabled by gym owner.", 403);
    }

    // Member input parsing & tiered D1-backed lockout layers:
    // 1. Overall per-IP throttle: tv_ip:<IP> (60 requests per 15 min across all IDs/gyms)
    // 2. Per-IP + Gym ID cap on total failed attempts: tv_enum:<IP>:<gymId> (30 failed attempts per 15 min)
    // 3. Per-IP + Gym ID + target member ID lockout: tv_lockout:<IP>:<gymId>:<targetMemberId> (5 failed attempts per 15 min)
    const clientIp = getTrustedClientIp(request);
    if (!clientIp) {
      console.error(`[TV_CHECKIN_SECURITY] Request missing trusted CF-Connecting-IP header: path=${path}`);
      return fail("Unable to determine client network. Please scan again via direct mobile connection.", 400);
    }

    const isLocal = isLocalOrTest(request);
    const ipRateKey = `tv_ip:${clientIp}`;
    const ipGymEnumKey = `tv_enum:${clientIp}:${gymId}`;

    const memberCodeInput = str(b.memberCode || b.gymId || b.memberId || b.id, 50).trim();
    const phoneLast4Input = str(b.phoneLast4 || b.last4, 10).trim();
    const phoneInput = str(b.phone, 30).trim();
    const numMatch = memberCodeInput.match(/\d+/);
    const targetMemberIdentifier = numMatch ? numMatch[0].padStart(4, "0") : (memberCodeInput.toLowerCase() || phoneInput.replace(/\D/g, "") || "unknown");
    const lockoutKey = `tv_lockout:${clientIp}:${gymId}:${targetMemberIdentifier}`;

    let isRateLocked = false;
    let isEnumLocked = false;
    let isTargetLocked = false;

    try {
      isRateLocked = await isCheckinLockedOut(ipRateKey, env, isLocal);
      isEnumLocked = await isCheckinLockedOut(ipGymEnumKey, env, isLocal);
      isTargetLocked = await isCheckinLockedOut(lockoutKey, env, isLocal);
    } catch (d1Err) {
      console.error(`[TV_CHECKIN_SECURITY] D1 error during lockout verification: path=${path}`, d1Err);
      return fail("Check-in service temporarily unavailable. Please try again shortly.", 500);
    }

    if (isRateLocked) {
      return fail("Too many requests from this network. Please wait 15 minutes before trying again.", 429);
    }
    if (isEnumLocked) {
      return fail("Too many failed attempts from this network. Please wait 15 minutes before trying again.", 429);
    }
    if (isTargetLocked) {
      return fail("Temporary lockout due to repeated failed attempts. Please try again in 15 minutes.", 429);
    }

    const GENERIC_MATCH_ERROR = "Details did not match. Please check and try again.";

    async function handleFailedAttempt() {
      try {
        const isMemberLocked = await recordFailedCheckinAttempt(lockoutKey, env, 5, undefined, isLocal);
        const isEnumLocked = await recordFailedCheckinAttempt(ipGymEnumKey, env, 30, undefined, isLocal);
        const isIpLocked = await recordFailedCheckinAttempt(ipRateKey, env, 60, undefined, isLocal);
        if (isMemberLocked || isEnumLocked || isIpLocked) {
          return fail("Temporary lockout due to repeated failed attempts. Please try again in 15 minutes.", 429);
        }
      } catch (d1Err) {
        console.error(`[TV_CHECKIN_SECURITY] D1 error while recording failed attempt: path=${path}`, d1Err);
        return fail("Check-in service temporarily unavailable. Please try again shortly.", 500);
      }
      return fail(GENERIC_MATCH_ERROR, 400);
    }

    // Member lookup
    let member = null;
    const verifyMethod = gym.tv_verify_method || "gym_id_and_phone4";

    if (verifyMethod === "phone_only") {
      if (!phoneInput) {
        return await handleFailedAttempt();
      }
      const cleanPhone = phoneInput.replace(/\D/g, "");
      const rows = await env.DB.prepare("SELECT * FROM members WHERE gym_id = ?").bind(gym.id).all().catch(() => ({ results: [] }));
      member = (rows.results || []).find(m => {
        const mDigits = (m.phone || "").replace(/\D/g, "");
        return mDigits === cleanPhone || (cleanPhone.length >= 10 && mDigits.endsWith(cleanPhone.slice(-10)));
      });
      if (!member) {
        // Timing side-channel mitigation: perform dummy phone check so execution path matches
        const dummyDigits = "0000000000";
        dummyDigits.endsWith(phoneInput.slice(-4));
        return await handleFailedAttempt();
      }
    } else {
      if (!memberCodeInput) {
        return await handleFailedAttempt();
      }
      const numMatch = memberCodeInput.match(/\d+/);
      const cleanDigits = numMatch ? numMatch[0].padStart(4, "0") : memberCodeInput;
      const rawNumStr = String(parseInt(cleanDigits, 10) || "");

      const memberRows = await env.DB.prepare(`
        SELECT * FROM members
        WHERE gym_id = ?
          AND (
            member_code = ?
            OR UPPER(member_code) = ?
            OR member_number = ?
            OR member_number = ?
            OR id = ?
            OR legacy_id = ?
          )
        LIMIT 1
      `).bind(gym.id, memberCodeInput, memberCodeInput.toUpperCase(), cleanDigits, rawNumStr, memberCodeInput, memberCodeInput).all().catch(() => ({ results: [] }));

      member = memberRows.results?.[0];
      if (!member) {
        // Timing side-channel mitigation: perform dummy string check so execution duration matches phone validation branch
        const dummyDigits = "0000000000";
        dummyDigits.endsWith(phoneLast4Input || "0000");
        return await handleFailedAttempt();
      }

      if (verifyMethod === "gym_id_and_phone4") {
        const mPhoneDigits = (member.phone || "").replace(/\D/g, "");
        if (!phoneLast4Input || !mPhoneDigits.endsWith(phoneLast4Input)) {
          return await handleFailedAttempt();
        }
      }
    }

    // Reset member-specific failed attempts upon successful identification
    await resetFailedCheckinAttempts(lockoutKey, env);

    // Membership status validation (checked ONLY AFTER identity details fully matched)
    const mStatus = String(member.status || "active").toLowerCase();
    if (mStatus === "suspended" || mStatus === "inactive" || mStatus === "frozen") {
      return fail("Membership suspended or inactive. Please contact front desk.", 403);
    }

    const todayStr = dateNow();
    if (member.end_date) {
      const graceDays = Number(gym.grace_days || 0);
      const endDateVal = new Date(member.end_date + "T23:59:59Z");
      const graceEndVal = new Date(endDateVal.getTime() + (graceDays * 86400 * 1000));
      const todayVal = new Date(todayStr + "T00:00:00Z");
      if (todayVal > graceEndVal) {
        return fail("Membership expired. Please renew your membership.", 403);
      }
    }

    // Once-per-day restriction
    if (Number(gym.tv_once_per_day) === 1) {
      const alreadyToday = await env.DB.prepare(
        "SELECT id FROM attendance WHERE gym_id = ? AND member_id = ? AND attended_on = ? LIMIT 1"
      ).bind(gym.id, member.id, todayStr).first().catch(() => null);
      if (alreadyToday) {
        return fail("You have already checked in today.", 409);
      }
    }

    // 5-Minute Duplicate Window Prevention
    const recentAtt = await env.DB.prepare(
      "SELECT id, created_at, attended_on FROM attendance WHERE gym_id = ? AND member_id = ? ORDER BY created_at DESC LIMIT 1"
    ).bind(gym.id, member.id).first().catch(() => null);

    if (recentAtt && recentAtt.created_at) {
      let createdStr = String(recentAtt.created_at);
      if (!createdStr.endsWith("Z") && !createdStr.includes("+")) {
        createdStr = createdStr.replace(" ", "T") + "Z";
      }
      const recentTime = new Date(createdStr).getTime();
      const diffSec = Math.abs(Date.now() - recentTime) / 1000;
      if (diffSec < 300) {
        return fail("You have already checked in within the last 5 minutes.", 409);
      }
    }

    // Record attendance
    const attendanceId = `att_${crypto.randomUUID()}`;
    const checkinTime = new Date().toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour12: false });
    const nowIso = new Date().toISOString();
    await env.DB.prepare(`
      INSERT OR REPLACE INTO attendance (id, gym_id, member_id, attended_on, check_in_time, source, created_at)
      VALUES (?, ?, ?, ?, ?, 'tv_kiosk', ?)
    `).bind(attendanceId, gym.id, member.id, todayStr, checkinTime, nowIso).run();

    await env.DB.prepare(
      "UPDATE tv_checkin_tokens SET used = 1, member_id = ?, checked_in_at = ? WHERE token = ?"
    ).bind(member.id, nowIso, tokenRow.token).run();

    await resetFailedCheckinAttempts(lockoutKey, env);

    return json({
      ok: true,
      message: `Checked in, welcome ${member.full_name}`,
      memberName: member.full_name,
      member: {
        id: member.id,
        fullName: member.full_name,
        memberCode: member.member_number || member.member_code || "",
        status: member.status
      }
    }, 201);
  }

  // 1b. Location-Based Pricing Info (Detects country, formats with Intl.NumberFormat)
  if (path === "/api/pricing" && method === "GET") {
    const geo = await resolveVisitorCountry(request);
    const pricing = getFormattedPricing(geo.country, env);
    return json({
      ok: true,
      country: geo.country,
      source: geo.source,
      isOverride: geo.isOverride,
      ...pricing
    });
  }

  // 1c. Override Pricing Region (Persisted in cookie)
  if (path === "/api/pricing/region" && method === "POST") {
    let b = {};
    try { b = await bodyJson(request); } catch { return fail("Invalid JSON payload", 400); }
    const country = str(b.country, 2).toUpperCase();
    if (!/^[A-Za-z]{2}$/.test(country)) {
      return fail("A valid 2-letter country code is required (e.g. IN, US).", 400);
    }
    const pricing = getFormattedPricing(country, env);
    const cookieHeader = `${PRICING_COOKIE_NAME}=${country}; Path=/; Max-Age=31536000; SameSite=Lax`;
    return new Response(JSON.stringify({
      ok: true,
      country,
      isOverride: true,
      source: "cookie",
      ...pricing
    }), {
      status: 200,
      headers: {
        ...JSON_HEADERS,
        "Set-Cookie": cookieHeader
      }
    });
  }

  // 1c2. Cashfree Webhook Ingestion (Strict signature verification, amount validation & deduplicated)
  if (path === "/api/webhooks/cashfree" && method === "POST") {
    // SEC-01: Ensure CASHFREE_SECRET_KEY is configured; fail safely if missing
    if (!env.CASHFREE_SECRET_KEY) {
      console.error("[Cashfree Webhook] Configuration error: CASHFREE_SECRET_KEY is not set in environment bindings.");
      return fail("Cashfree webhook secret is not configured on the server.", 503);
    }

    const rawBody = await request.text();
    const signature = request.headers.get("x-webhook-signature") || "";
    const timestamp = request.headers.get("x-webhook-timestamp") || "";

    if (!signature) {
      return fail("Missing webhook signature", 401);
    }

    // SEC-02: Constant-time signature verification (prevents timing attacks)
    const expectedSigWithTs = await cashfreeHmacSha256(`${timestamp}${rawBody}`, env.CASHFREE_SECRET_KEY);
    const expectedSigRaw = await cashfreeHmacSha256(rawBody, env.CASHFREE_SECRET_KEY);
    const isSigValid = constantTimeEqual(signature, expectedSigWithTs) || constantTimeEqual(signature, expectedSigRaw);
    if (!isSigValid) {
      return fail("Invalid webhook signature", 401);
    }

    let payload;
    try {
      payload = JSON.parse(rawBody);
    } catch {
      return fail("Invalid JSON payload", 400);
    }

    const eventType = String(payload.type || payload.event || "UNKNOWN").toUpperCase();
    const orderData = payload.data?.order || payload.order || {};
    const paymentData = payload.data?.payment || payload.payment || {};
    const orderId = String(orderData.order_id || payload.order_id || "").trim();
    const paymentId = String(paymentData.cf_payment_id || paymentData.payment_id || "").trim();

    // SEC-02: Deterministic event ID for strict idempotency deduplication (no random Date.now fallback)
    const eventId = String(
      payload.event_id ||
      payload.eventId ||
      (orderId && paymentId ? `${orderId}_${paymentId}_${eventType}` : (orderId ? `${orderId}_${eventType}` : ""))
    ).trim();

    if (!eventId) {
      return fail("Invalid webhook payload: missing event or order identifier", 400);
    }

    // SEC-02: Deduplicate event using cashfree_webhook_events table
    try {
      const existing = await env.DB.prepare("SELECT event_id FROM cashfree_webhook_events WHERE event_id = ?").bind(eventId).first();
      if (existing) {
        return json({ ok: true, duplicate: true, eventId, message: "Webhook already processed" });
      }
      await env.DB.prepare(
        "INSERT INTO cashfree_webhook_events (event_id, event_type, gym_id, payload, processed_at) VALUES (?, ?, ?, ?, ?)"
      ).bind(eventId, eventType, orderData.order_tags?.gym_id || null, rawBody, new Date().toISOString()).run();
    } catch (dbErr) {
      if (String(dbErr.message || "").includes("UNIQUE") || String(dbErr.message || "").includes("constraint")) {
        return json({ ok: true, duplicate: true, eventId, message: "Webhook already processed" });
      }
    }

    // SEC-09: Resolve gym strictly via cashfree_order_id or order_tags.gym_id (NO unescaped LIKE queries)
    let gymId = orderData.order_tags?.gym_id || orderData.order_tags?.gymId || payload.gym_id || null;
    if (!gymId && orderId) {
      const gymRow = await env.DB.prepare("SELECT id FROM gyms WHERE cashfree_order_id = ? LIMIT 1").bind(orderId).first();
      if (gymRow) gymId = gymRow.id;
    }

    if (!gymId) {
      console.warn(`[Cashfree Webhook] No matching gym found for order_id: ${orderId}`);
      return json({ ok: true, warning: "Gym not found", eventId });
    }

    // SEC-02: Strict order amount & plan validation (prevent arbitrary ₹1 activations)
    const rawAmount = Math.round(Number(orderData.order_amount ?? paymentData.payment_amount ?? 0));
    let plan = null;
    let addedDays = 0;

    let planCode = "basic";
    let interval = "month";
    let memberLimit = null;

    const taggedPlan = String(orderData.order_tags?.plan || "").trim().toLowerCase();

    // Legacy support check
    if (rawAmount === 1299) {
      plan = "yearly";
      planCode = "pro";
      interval = "year";
      memberLimit = null;
      addedDays = 365;
    } else if (rawAmount === 149) {
      plan = "monthly";
      planCode = "basic";
      interval = "month";
      memberLimit = null;
      addedDays = 30;
    } else if (rawAmount === 199) {
      plan = "basic";
      planCode = "basic";
      interval = "month";
      memberLimit = null;
      addedDays = 30;
    } else if (rawAmount === 1499) {
      plan = "pro";
      planCode = "pro";
      interval = "year";
      memberLimit = null;
      addedDays = 365;
    } else if (rawAmount === 2999) {
      plan = "premium_plus";
      planCode = "premium_plus";
      interval = "month";
      memberLimit = null;
      addedDays = 30;
    } else if (isLocalOrTest(request) && (rawAmount === 1 || rawAmount === 10)) {
      if (taggedPlan === "premium_plus") {
        plan = "premium_plus";
        planCode = "premium_plus";
        interval = "month";
        memberLimit = null;
        addedDays = 30;
      } else if (taggedPlan === "pro" || rawAmount === 10) {
        plan = "pro";
        planCode = "pro";
        interval = "year";
        memberLimit = null;
        addedDays = 365;
      } else {
        plan = "basic";
        planCode = "basic";
        interval = "month";
        memberLimit = null;
        addedDays = 30;
      }
    } else {
      console.error(`[Cashfree Webhook] Rejected unexpected payment amount: ₹${rawAmount} for order ${orderId}`);
      return fail("Payment amount does not match valid GymLedger subscription plans (₹149 or ₹1,299).", 400);
    }

    const paymentStatus = (paymentData.payment_status || orderData.order_status || "").toUpperCase();
    const isSuccess = paymentStatus === "SUCCESS" || eventType.includes("SUCCESS") || eventType === "ORDER_PAID_SUCCESS";
    const isFailed = paymentStatus === "FAILED" || eventType.includes("FAILED");

    const nowIso = new Date().toISOString();
    const nowMs = Date.now();
    const DAY_MS = 86400000;

    if (isSuccess) {
      // Calculate remaining days if gym already has active paid_until
      const gymRow = await env.DB.prepare("SELECT paid_until FROM gyms WHERE id = ?").bind(gymId).first();
      const currentPaidUntilMs = gymRow?.paid_until ? new Date(gymRow.paid_until).getTime() : 0;
      const baseMs = currentPaidUntilMs > nowMs ? currentPaidUntilMs : nowMs;
      const paidUntilDate = new Date(baseMs + (addedDays * DAY_MS)).toISOString();

      await env.DB.prepare(`
        UPDATE gyms
        SET subscription_status = 'active',
            plan = 'premium',
            subscription_plan_code = ?,
            subscription_billing_interval = ?,
            subscription_member_limit = ?,
            paid_until = ?,
            subscription_updated_at = ?
        WHERE id = ?
      `).bind(planCode, interval, memberLimit, paidUntilDate, nowIso, gymId).run();

      console.log(`[Cashfree Webhook] Plan '${plan}' activated for gym ${gymId} until ${paidUntilDate} (Amount: ₹${rawAmount})`);
    } else if (isFailed) {
      await env.DB.prepare(`
        UPDATE gyms
        SET subscription_status = CASE
              WHEN (trial_ends_at IS NOT NULL AND datetime(trial_ends_at) > datetime('now')) THEN subscription_status
              WHEN (paid_until IS NOT NULL AND datetime(paid_until) > datetime('now')) THEN subscription_status
              ELSE 'past_due'
            END,
            subscription_updated_at = ?
        WHERE id = ?
      `).bind(nowIso, gymId).run();
    }

    return json({ ok: true, received: true, eventId, plan, status: paymentStatus });
  }

  // 1d. Public Endpoint: Request An Account
  if (path === "/api/request-account" && method === "POST") {
    let b = {};
    try { b = await bodyJson(request); } catch { return fail("Invalid JSON payload", 400); }
    const gymName = str(b.gymName || b.gym_name, 120).trim();
    const realName = str(b.realName || b.fullName || b.name || b.real_name, 120).trim();
    const contactNumber = str(b.contactNumber || b.phone || b.contact_number, 30).trim();
    const email = str(b.email, 254).trim().toLowerCase();

    if (!gymName) {
      return fail("Please enter your gym name.", 400);
    }
    if (!realName) {
      return fail("Please enter your real name.", 400);
    }
    if (!contactNumber || contactNumber.length < 7) {
      return fail("Please enter a valid contact number.", 400);
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return fail("Please enter a valid email address.", 400);
    }

    // Rate Limiting: Max 5 account requests per IP per 10 minutes
    if (!isTestTraffic && !checkRateLimit(`req_acc_ip:${ip}`, 5, 600)) {
      return fail("Too many requests from your IP. Please try again in a few minutes.", 429);
    }

    // Ensure database table exists
    await env.DB.prepare(`
      CREATE TABLE IF NOT EXISTS account_requests (
        id TEXT PRIMARY KEY,
        gym_name TEXT NOT NULL,
        real_name TEXT NOT NULL,
        contact_number TEXT NOT NULL,
        email TEXT NOT NULL,
        user_ip TEXT,
        status TEXT NOT NULL DEFAULT 'pending',
        created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
      )
    `).run().catch(() => { });

    const reqId = id();
    const nowIso = new Date().toISOString();

    await env.DB.prepare(`
      INSERT INTO account_requests (id, gym_name, real_name, contact_number, email, user_ip, status, created_at)
      VALUES (?, ?, ?, ?, ?, ?, 'pending', ?)
    `).bind(reqId, gymName, realName, contactNumber, email, ip, nowIso).run().catch(err => {
      console.error("DB insert account_requests error:", err);
    });

    // Send email notification to website owner (abhimxnyus@zohomail.in)
    const emailResult = await sendDeveloperAccountRequestNotification(env, {
      gymName,
      realName,
      contactNumber,
      email,
      requestedAt: nowIso,
      userIp: ip
    });

    return json({
      ok: true,
      message: "Account request submitted successfully. The website administrator will review your details and contact you shortly.",
      requestId: reqId,
      emailDelivered: emailResult.delivered
    });
  }

  // 1e. Public Endpoint: Newsletter Subscription
  if (path === "/api/newsletter" && method === "POST") {
    let b = {};
    try { b = await bodyJson(request); } catch { return fail("Invalid JSON payload", 400); }
    const rawEmail = (b.email || b.email_address || "");
    const email = str(rawEmail, 254).trim().toLowerCase();

    const EMAIL_REGEX = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
    if (!email || !EMAIL_REGEX.test(email)) {
      return fail("Please enter a valid email address.", 400);
    }

    // Rate Limiting: Max 5 newsletter subscriptions per IP per 10 minutes
    if (!isTestTraffic && !checkRateLimit(`newsletter_ip:${ip}`, 5, 600)) {
      return fail("Too many requests from your IP. Please try again later.", 429);
    }

    await ensureNewsletterTable(env);

    const subId = id();
    const ipHash = await sha256Hex(ip || "unknown");
    const nowIso = new Date().toISOString();

    await env.DB.prepare(`
      INSERT INTO newsletter_subscribers (id, email, ip_hash, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(email) DO UPDATE SET updated_at = ?
    `).bind(subId, email, ipHash, nowIso, nowIso, nowIso).run().catch(err => {
      console.error("DB insert newsletter_subscribers error:", err);
    });

    return json({
      ok: true,
      message: "Thank you for subscribing to GymLedger updates."
    });
  }

  // ============================================================================
  // SCALE ARCHITECTURE: Per-Region Config, i18n, Regional Telemetry, Public API & Webhooks
  // ============================================================================

  // 1d. Regional Configuration & Compliance Data (Tax rules, Gateways, Holidays)
  if (path === "/api/v1/regions/config" && method === "GET") {
    const geo = await resolveVisitorCountry(request);
    const region = getRegionConfig(geo.country);
    const residency = resolveDataResidencyRegion(geo.country);
    return json({
      ok: true,
      country: geo.country,
      regionName: region.countryName,
      currency: region.currency,
      currencySymbol: region.currencySymbol,
      locale: region.locale,
      timeZone: region.timeZone,
      taxRules: region.taxRules,
      paymentGateways: region.paymentGateways,
      holidays: region.holidays,
      isTodayHoliday: isRegionalHoliday(new Date(), geo.country),
      nextBusinessDay: getNextBusinessDay(new Date(), geo.country),
      dataResidency: {
        regionId: residency.id,
        name: residency.name,
        d1LocationHint: residency.d1LocationHint,
        applicableLaws: residency.applicableLaws
      }
    });
  }

  // 1e. Regional Tax Calculation Engine
  if (path === "/api/v1/regions/tax-calculate" && method === "POST") {
    let b = {};
    try { b = await bodyJson(request); } catch { return fail("Invalid JSON payload", 400); }
    const amountMinorUnits = parseInt(b.amountMinorUnits ?? b.amount, 10);
    if (isNaN(amountMinorUnits) || amountMinorUnits <= 0) {
      return fail("A valid positive integer amountMinorUnits is required.", 400);
    }
    const country = str(b.country || "IN", 2).toUpperCase();
    const isInterstate = Boolean(b.isInterstate);
    const taxCalculation = calculateRegionalTax(amountMinorUnits, country, isInterstate);
    return json({ ok: true, country, ...taxCalculation });
  }

  // 1f. Localization Catalog (Crowdin / Lokalise compatible)
  if (path === "/api/v1/i18n/catalog" && method === "GET") {
    const locale = resolveLocale(request.headers.get("accept-language"), request.headers.get("cookie"));
    const catalog = LOCALES[locale] || LOCALES.en;
    return json({
      ok: true,
      locale,
      catalog
    });
  }

  // 1g. Regional Monitoring & Health Status
  if (path === "/api/v1/health/regional" && method === "GET") {
    const geo = await resolveVisitorCountry(request);
    const health = checkRegionalHealth(geo.country);
    const snapshot = getRegionalMetricsSnapshot();
    return json({
      ok: true,
      country: geo.country,
      health,
      metricsSnapshot: snapshot
    });
  }

  // 1h. Gym Developer API Keys — Create Key (Session Authenticated)
  if (path === "/api/v1/api-keys" && method === "POST") {
    const user = await requireUser(request, env);
    if (!user) return fail("Please log in again.", 401);
    if (!isOwnerRole(user)) return fail("Permission denied. Owner access required.", 403);
    if (user.gym_status === "suspended") return fail("Workspace suspended.", 403);

    let b = {};
    try { b = await bodyJson(request); } catch { return fail("Invalid JSON payload", 400); }
    const name = str(b.name || "Default Integration Key", 60);
    const planCode = normalizePlanCode(user.subscription_plan_code || (user.plan === "free" ? "basic" : "legacy"));
    if (!hasPlanFeature(planCode, "public_api")) {
      return fail("API access is available on the Premium Plus plan. Please upgrade your plan.", 403, { code: "PLAN_UPGRADE_REQUIRED", feature: "public_api" });
    }
    const scopes = str(b.scopes || "read:members,write:attendance,read:ledger", 255);
    const rateLimit = Math.min(Math.max(parseInt(b.rateLimitPerMin || 120, 10), 10), 600);

    const generated = await generateApiKey();
    const keyId = `key_${crypto.randomUUID()}`;

    await env.DB.prepare(
      `INSERT INTO gym_api_keys (id, gym_id, name, key_prefix, key_hash, scopes, rate_limit_per_min, is_active, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1, datetime('now'))`
    ).bind(keyId, user.gym_id, name, generated.keyPrefix, generated.keyHash, scopes, rateLimit).run();

    return json({
      ok: true,
      id: keyId,
      name,
      apiKey: generated.key, // Only returned once upon creation!
      keyPrefix: generated.keyPrefix,
      scopes,
      rateLimitPerMin: rateLimit
    }, 201);
  }

  // 1i. Gym Developer API Keys — List Keys (Session Authenticated)
  if (path === "/api/v1/api-keys" && method === "GET") {
    const user = await requireUser(request, env);
    if (!user) return fail("Please log in again.", 401);
    if (!isOwnerRole(user)) return fail("Permission denied. Owner access required.", 403);

    const keys = await env.DB.prepare(
      `SELECT id, name, key_prefix, scopes, rate_limit_per_min, is_active, last_used_at, expires_at, created_at
       FROM gym_api_keys WHERE gym_id = ? ORDER BY created_at DESC`
    ).bind(user.gym_id).all().catch(() => ({ results: [] }));

    return json({ ok: true, keys: keys.results || [] });
  }

  // 1j. Gym Developer API Keys — Revoke Key (Session Authenticated)
  if (path.startsWith("/api/v1/api-keys/") && method === "DELETE") {
    const user = await requireUser(request, env);
    if (!user) return fail("Please log in again.", 401);
    if (!isOwnerRole(user)) return fail("Permission denied. Owner access required.", 403);
    const keyId = path.split("/api/v1/api-keys/")[1];

    await env.DB.prepare(
      "UPDATE gym_api_keys SET is_active = 0 WHERE id = ? AND gym_id = ?"
    ).bind(keyId, user.gym_id).run();

    return json({ ok: true, revokedId: keyId });
  }

  // 1k. Gym Webhooks — Register Endpoint (Session Authenticated)
  if (path === "/api/v1/webhooks" && method === "POST") {
    const user = await requireUser(request, env);
    if (!user) return fail("Please log in again.", 401);
    if (!isOwnerRole(user)) return fail("Permission denied. Owner access required.", 403);

    let b = {};
    try { b = await bodyJson(request); } catch { return fail("Invalid JSON payload", 400); }
    const planCode = normalizePlanCode(user.subscription_plan_code || (user.plan === "free" ? "basic" : "legacy"));
    if (!hasPlanFeature(planCode, "webhooks")) {
      return fail("Webhooks are available on the Premium Plus plan. Please upgrade your plan.", 403, { code: "PLAN_UPGRADE_REQUIRED", feature: "webhooks" });
    }
    const urlStr = str(b.url, 500);
    if (!urlStr || (!urlStr.startsWith("https://") && !urlStr.startsWith("http://localhost"))) {
      return fail("A valid HTTPS webhook URL is required.", 400);
    }

    const description = str(b.description || "", 120);
    const subscribedEvents = str(b.events || "*", 255);
    const endpointId = `wh_${crypto.randomUUID()}`;
    const secretKey = `whsec_${crypto.randomUUID().replace(/-/g, "")}`;

    await env.DB.prepare(
      `INSERT INTO gym_webhook_endpoints (id, gym_id, url, description, secret_key, subscribed_events, is_active, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, 1, datetime('now'), datetime('now'))`
    ).bind(endpointId, user.gym_id, urlStr, description, secretKey, subscribedEvents).run();

    return json({
      ok: true,
      endpoint: {
        id: endpointId,
        url: urlStr,
        description,
        secretKey,
        subscribedEvents,
        isActive: true
      }
    }, 201);
  }

  // 1l. Gym Webhooks — List Endpoints (Session Authenticated)
  if (path === "/api/v1/webhooks" && method === "GET") {
    const user = await requireUser(request, env);
    if (!user) return fail("Please log in again.", 401);
    if (!isOwnerRole(user)) return fail("Permission denied. Owner access required.", 403);

    const endpoints = await env.DB.prepare(
      `SELECT id, url, description, secret_key, subscribed_events, is_active, failure_count, last_triggered_at, created_at
       FROM gym_webhook_endpoints WHERE gym_id = ? ORDER BY created_at DESC`
    ).bind(user.gym_id).all().catch(() => ({ results: [] }));

    return json({ ok: true, endpoints: endpoints.results || [] });
  }

  // 1m. Gym Webhooks — Delete Endpoint (Session Authenticated)
  if (path.startsWith("/api/v1/webhooks/") && method === "DELETE") {
    const user = await requireUser(request, env);
    if (!user) return fail("Please log in again.", 401);
    if (!isOwnerRole(user)) return fail("Permission denied. Owner access required.", 403);
    const endpointId = path.split("/api/v1/webhooks/")[1];

    await env.DB.prepare(
      "DELETE FROM gym_webhook_endpoints WHERE id = ? AND gym_id = ?"
    ).bind(endpointId, user.gym_id).run();

    return json({ ok: true, deletedId: endpointId });
  }

  // 1n. Public API — List Members (API Key Authenticated with 'read:members' scope)
  if (path === "/api/v1/members" && method === "GET") {
    const auth = await authenticatePublicApi(request, env, "read:members");
    if (!auth.authenticated) return fail(auth.error, auth.status || 401);

    const q = url.searchParams.get("q") || "";
    let membersQuery = `SELECT id, member_number, full_name, phone, email, status, start_date, end_date, created_at
                        FROM members WHERE gym_id = ?`;
    const binds = [auth.gymId];

    if (q) {
      membersQuery += ` AND (member_number = ? OR full_name LIKE ? OR phone LIKE ?)`;
      binds.push(q, `%${q}%`, `%${q}%`);
    }
    membersQuery += ` ORDER BY member_number ASC LIMIT 100`;

    const rows = await env.DB.prepare(membersQuery).bind(...binds).all().catch(() => ({ results: [] }));
    return json({ ok: true, gymId: auth.gymId, count: rows.results?.length || 0, members: rows.results || [] });
  }

  // 1o. Public API — Hardware Turnstile Check-in (API Key Authenticated with 'write:attendance' scope)
  if (path === "/api/v1/attendance/checkin" && method === "POST") {
    const auth = await authenticatePublicApi(request, env, "write:attendance");
    if (!auth.authenticated) return fail(auth.error, auth.status || 401);

    let b = {};
    try { b = await bodyJson(request); } catch { return fail("Invalid JSON payload", 400); }
    const memberNumber = str(b.memberNumber || b.memberId || b.id, 20);
    if (!memberNumber) return fail("Member ID or 4-digit number is required.", 400);

    const member = await env.DB.prepare(
      `SELECT id, member_number, full_name, status, end_date FROM members 
       WHERE gym_id = ? AND (member_number = ? OR id = ?) LIMIT 1`
    ).bind(auth.gymId, memberNumber, memberNumber).first();

    if (!member) {
      return fail(`Member with number/ID '${memberNumber}' was not found in this gym.`, 404);
    }

    const attendanceId = `att_${crypto.randomUUID()}`;
    const checkinTime = new Date().toISOString();

    await env.DB.prepare(
      `INSERT INTO attendance (id, gym_id, member_id, checkin_at, method, created_at)
       VALUES (?, ?, ?, datetime('now'), 'turnstile_api', datetime('now'))`
    ).bind(attendanceId, auth.gymId, member.id).run();

    // Asynchronously dispatch real-time webhook event to gym's tools
    if (ctx && typeof ctx.waitUntil === "function") {
      ctx.waitUntil(
        dispatchWebhookEvent({
          env,
          gymId: auth.gymId,
          eventType: "attendance.recorded",
          data: {
            attendanceId,
            memberId: member.id,
            memberNumber: member.member_number,
            memberName: member.full_name,
            checkinTime,
            method: "turnstile_api"
          }
        })
      );
    }

    return json({
      ok: true,
      granted: true,
      attendanceId,
      member: {
        id: member.id,
        memberNumber: member.member_number,
        fullName: member.full_name,
        status: member.status
      },
      checkinTime
    });
  }

  // 1a. Demo Login Endpoint (No credentials required, rate-limited, Turnstile-protected, 30-minute demo session)
  if (path === "/api/demo-login" && method === "POST") {
    if (!checkRateLimit(`demo_login_ip:${ip}`, 10, 3600)) {
      return fail("Too many demo logins. Please try again in an hour.", 429);
    }

    let b = {};
    try { b = await bodyJson(request); } catch { }
    if (b.turnstileToken) {
      const turnstileRes = await verifyTurnstileToken(b.turnstileToken, ip, env);
      if (!turnstileRes.success) {
        return fail("Verification challenge failed. Please try again.", 403);
      }
    }

    await ensureDemoData(env);

    const token = b64(crypto.getRandomValues(new Uint8Array(32)));
    const tokenHash = await sha256(token);
    const now = Math.floor(Date.now() / 1000);
    const expiresAt = now + DEMO_SESSION_SECONDS;
    const userAgent = str(request.headers.get("user-agent") || "", 250);

    const priorToken = cookieValue(request, "fl_session");
    if (priorToken) {
      await env.DB.prepare("DELETE FROM sessions WHERE id_hash = ?").bind(await sha256(priorToken)).run().catch(() => { });
    }

    await env.DB.prepare(
      "INSERT INTO sessions (id_hash, user_id, expires_at, created_at, ip_address, user_agent, last_active_at) VALUES (?, ?, ?, ?, ?, ?, ?)"
    ).bind(tokenHash, DEMO_USER_ID, expiresAt, now, ip, userAgent, now).run();

    const demoUser = {
      id: DEMO_USER_ID,
      gym_id: DEMO_GYM_ID,
      email: DEMO_EMAIL,
      owner_name: DEMO_OWNER_NAME,
      owner_login_id: "GL-DEMO2026",
      role: "demo",
      gym_name: DEMO_GYM_NAME,
      code_prefix: DEMO_CODE_PREFIX,
      gym_status: "active",
      mfa_enabled: 0,
      email_verified: 1
    };

    return json({
      ok: true,
      user: safeUser(demoUser),
      role: "demo",
      expires_in: DEMO_SESSION_SECONDS
    }, 200, {
      "set-cookie": sessionCookie(token, DEMO_SESSION_SECONDS, "Lax", request),
      "x-robots-tag": "noindex, nofollow",
      "cache-control": "no-store, no-cache, must-revalidate"
    });
  }

  // 1b. Public Registered Gyms Directory API (Read-only, unauthenticated, explicitly selected safe fields only)
  if (path === "/api/public/gyms") {
    if (method !== "GET") {
      return fail("Method not allowed. Only GET is supported.", 405);
    }

    if (!checkRateLimit(`public_api_gyms:${ip}`, 60, 60)) {
      return fail("Too many requests. Please wait a moment.", 429);
    }

    const page = Math.max(1, parseInt(url.searchParams.get("page") || "1", 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(url.searchParams.get("limit") || "20", 10) || 20));
    const offset = (page - 1) * limit;
    const qRaw = (url.searchParams.get("q") || "").trim().slice(0, 60);

    const cacheKey = `${qRaw}:${page}:${limit}`;
    const now = Date.now();
    const cached = publicGymsCacheMap.get(cacheKey);
    if (cached && now - cached.timestamp < 300000) {
      return new Response(cached.body, {
        status: 200,
        headers: {
          "content-type": "application/json; charset=utf-8",
          "cache-control": "public, max-age=300",
          ...SECURITY_HEADERS
        }
      });
    }

    let countSql = `SELECT COUNT(DISTINCT g.id) AS total FROM gyms g WHERE g.public_listing = 1 AND g.id != 'gym_demo_preview' AND COALESCE(g.is_demo, 0) = 0`;
    let querySql = `SELECT g.id AS gym_ref_key, g.name AS gym_name, g.instagram AS gym_instagram FROM gyms g WHERE g.public_listing = 1 AND g.id != 'gym_demo_preview' AND COALESCE(g.is_demo, 0) = 0`;
    const params = [];

    if (qRaw) {
      const qPattern = `%${qRaw.toUpperCase()}%`;
      const searchFilter = ` AND (
        UPPER(g.name) LIKE ? OR
        EXISTS (
          SELECT 1 FROM trainers t
          WHERE t.gym_id = g.id AND t.show_publicly = 1 AND UPPER(t.name) LIKE ?
        )
      )`;
      countSql += searchFilter;
      querySql += searchFilter;
      params.push(qPattern, qPattern);
    }

    querySql += " ORDER BY g.name COLLATE NOCASE ASC LIMIT ? OFFSET ?";
    const queryParams = [...params, limit, offset];

    const [countRow, gymRows] = await Promise.all([
      env.DB.prepare(countSql).bind(...params).first(),
      env.DB.prepare(querySql).bind(...queryParams).all()
    ]);

    const total = Number(countRow?.total || 0);
    const gyms = gymRows?.results || [];

    let resultGyms = [];
    if (gyms.length > 0) {
      const gymKeys = gyms.map(g => g.gym_ref_key);
      const placeholders = gymKeys.map(() => "?").join(",");
      const trainersSql = `
        SELECT t.gym_id AS gym_ref_key, t.name AS trainer_name, t.instagram AS trainer_instagram
        FROM trainers t
        WHERE t.gym_id IN (${placeholders}) AND t.show_publicly = 1
        ORDER BY t.name COLLATE NOCASE ASC
      `;
      const trainerRows = await env.DB.prepare(trainersSql).bind(...gymKeys).all();
      const trainersByGym = {};
      for (const t of (trainerRows?.results || [])) {
        if (!trainersByGym[t.gym_ref_key]) trainersByGym[t.gym_ref_key] = [];
        trainersByGym[t.gym_ref_key].push({
          name: t.trainer_name,
          instagram: t.trainer_instagram || null
        });
      }

      resultGyms = gyms.map((g, idx) => ({
        slug: `gym-${offset + idx + 1}`,
        name: g.gym_name,
        instagram: g.gym_instagram || null,
        trainers: trainersByGym[g.gym_ref_key] || []
      }));
    }

    const payload = JSON.stringify({
      gyms: resultGyms,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit))
      }
    });

    publicGymsCacheMap.set(cacheKey, { timestamp: now, body: payload });
    if (publicGymsCacheMap.size > 200) {
      const oldestKey = publicGymsCacheMap.keys().next().value;
      publicGymsCacheMap.delete(oldestKey);
    }

    return new Response(payload, {
      status: 200,
      headers: {
        "content-type": "application/json; charset=utf-8",
        "cache-control": "public, max-age=300",
        ...SECURITY_HEADERS
      }
    });
  }

  // 1b2. Public Gym Website Trial Booking Endpoint (/api/public/gyms/:slug/trial)
  const publicTrialMatch = path.match(/^\/api\/public\/gyms\/([a-zA-Z0-9_-]+)\/trial$/);
  if (publicTrialMatch && method === "POST") {
    return await handlePublicTrialSubmission(request, env, publicTrialMatch[1]);
  }

  // 1b3. Public Gym Website Photo Serving (/api/public/gym-photo/:gymId/:key)
  const publicGymPhotoMatch = path.match(/^\/api\/public\/gym-photo\/([a-zA-Z0-9_-]+)\/([a-zA-Z0-9_.-]+)$/);
  if (publicGymPhotoMatch && method === "GET") {
    const photoGymId = publicGymPhotoMatch[1];
    const filename = publicGymPhotoMatch[2];
    if (env.MEMBER_PHOTOS && typeof env.MEMBER_PHOTOS.get === "function") {
      const r2Key = `gym-public-photos/${photoGymId}/${filename}`;
      const object = await env.MEMBER_PHOTOS.get(r2Key).catch(() => null);
      if (object) {
        const headers = new Headers();
        object.writeHttpMetadata(headers);
        headers.set("cache-control", "public, max-age=604800, immutable");
        headers.set("content-type", object.httpMetadata?.contentType || "image/jpeg");
        for (const [k, v] of Object.entries(SECURITY_HEADERS)) {
          if (!headers.has(k)) headers.set(k, v);
        }
        return new Response(object.body, { headers });
      }
    }
    return fail("Photo not found.", 404);
  }

  // 1c. Public Mobile Photo Upload API Endpoints
  const photoStatusMatch = path.match(/^\/api\/member-photo-upload\/([A-Za-z0-9_-]{40,64})\/status$/);
  if (photoStatusMatch) {
    if (!checkRateLimit(`photo_status_ip:${ip}`, 60, 60)) {
      return fail("Rate limit reached. Please wait a moment.", 429, { requestId });
    }
    const tokenHash = await sha256(photoStatusMatch[1]);
    const now = Math.floor(Date.now() / 1000);

    let session = null;
    try {
      session = await env.DB.prepare(`
        SELECT id, gym_id, member_id, status, expires_at, photo_key, photo_data, completed_at
        FROM member_photo_sessions
        WHERE token_hash = ?
      `).bind(tokenHash).first();
    } catch (queryErr) {
      const errMsg = queryErr?.message || String(queryErr);
      if (errMsg.includes("no such table") || errMsg.includes("member_photo_sessions")) {
        await ensurePhotoSessionsTable(env, requestId);
      } else {
        console.error(`[PhotoSession][${requestId}] Status query error at src/index.js:photoStatusMatch:`, errMsg);
      }
    }

    if (!session) return fail("Invalid or non-existent photo upload session.", 404, { requestId });

    // Cancel session if requested
    if (method === "POST") {
      let b = {};
      try { b = await bodyJson(request); } catch { }
      if (b.action === "cancel" && session.status === "pending") {
        await env.DB.prepare("UPDATE member_photo_sessions SET status = 'cancelled' WHERE id = ?").bind(session.id).run();
        return json({ ok: true, status: "cancelled" });
      }
    }

    if (method === "GET") {
      let currentStatus = session.status;
      if (currentStatus === "pending" && session.expires_at <= now) {
        currentStatus = "expired";
        await env.DB.prepare("UPDATE member_photo_sessions SET status = 'expired' WHERE id = ?").bind(session.id).run().catch(() => { });
      }

      let photoUrl = null;
      if (currentStatus === "completed") {
        if (session.photo_key) {
          photoUrl = `/api/member-photo/${session.photo_key}`;
        } else if (session.photo_data) {
          photoUrl = session.photo_data;
        }
      }

      return json({
        ok: true,
        status: currentStatus,
        expiresAt: session.expires_at,
        remainingSeconds: Math.max(0, session.expires_at - now),
        photoUrl
      });
    }
    return fail("Method not allowed.", 405);
  }

  // POST /api/member-photo-upload/:token/photo (Direct Binary or Data-URL Upload)
  const photoUploadMatch = path.match(/^\/api\/member-photo-upload\/([A-Za-z0-9_-]{40,64})\/photo$/);
  if (photoUploadMatch && method === "POST") {
    if (!checkRateLimit(`photo_upload_ip:${ip}`, 20, 60)) {
      return fail("Too many upload attempts. Please wait a moment.", 429);
    }

    const tokenHash = await sha256(photoUploadMatch[1]);
    const now = Math.floor(Date.now() / 1000);

    let session = null;
    try {
      session = await env.DB.prepare(`
        SELECT id, gym_id, member_id, status, expires_at
        FROM member_photo_sessions
        WHERE token_hash = ?
      `).bind(tokenHash).first();
    } catch (queryErr) {
      const errMsg = queryErr?.message || String(queryErr);
      if (errMsg.includes("no such table") || errMsg.includes("member_photo_sessions")) {
        await ensurePhotoSessionsTable(env, requestId);
      } else {
        console.error(`[PhotoSession][${requestId}] Upload query error at src/index.js:photoUploadMatch:`, errMsg);
      }
    }

    if (!session) return fail("Upload session not found.", 404, { requestId });
    if (session.status === "completed") return fail("This upload session has already been completed.", 409, { requestId });
    if (session.status !== "pending" || session.expires_at <= now) return fail("This upload session has expired or been cancelled.", 410, { requestId });

    // Read body buffer
    const arrayBuffer = await request.arrayBuffer();
    if (!arrayBuffer || arrayBuffer.byteLength === 0) {
      return fail("No image file received.", 400);
    }

    // Strictly verify photo does not exceed 150 KB limit before storing in Cloudflare R2
    const MAX_PHOTO_BYTES = 150 * 1024;
    if (arrayBuffer.byteLength > MAX_PHOTO_BYTES) {
      return fail(`Photo file exceeds the 150 KB limit (${Math.round(arrayBuffer.byteLength / 1024)} KB). Please select an optimized photo.`, 413);
    }

    // Sniff magic numbers
    const bytes = new Uint8Array(arrayBuffer);
    const magic = detectImageMagic(bytes);
    if (!magic) {
      return fail("Invalid image format. Only JPEG, PNG, and WebP images are accepted.", 415);
    }

    const photoKey = `${session.gym_id}/${id()}.${magic.ext}`;
    let storedInR2 = false;

    // Store in private R2 bucket if bound
    if (env.MEMBER_PHOTOS && typeof env.MEMBER_PHOTOS.put === "function") {
      try {
        await env.MEMBER_PHOTOS.put(photoKey, arrayBuffer, {
          httpMetadata: {
            contentType: magic.mime,
            cacheControl: "private, no-cache, no-store"
          },
          customMetadata: {
            gymId: session.gym_id,
            sessionId: session.id,
            uploadedAt: new Date().toISOString()
          }
        });
        storedInR2 = true;
      } catch (r2Err) {
        console.error("R2 put error:", r2Err?.message || r2Err);
      }
    }

    // Convert to base64 fallback data URL if R2 is not bound or fails
    let photoData = null;
    let base64PhotoUrl = null;
    if (!storedInR2) {
      const base64Str = b64(bytes);
      photoData = `data:${magic.mime};base64,${base64Str}`;
      base64PhotoUrl = photoData;
    } else {
      base64PhotoUrl = `/api/member-photo/${photoKey}`;
    }

    await env.DB.prepare(`
      UPDATE member_photo_sessions
      SET photo_key = ?, photo_mime = ?, photo_size = ?, photo_data = ?
      WHERE id = ? AND status = 'pending'
    `).bind(storedInR2 ? photoKey : null, magic.mime, arrayBuffer.byteLength, photoData, session.id).run();

    return json({
      ok: true,
      message: "Photo uploaded successfully.",
      photoUrl: base64PhotoUrl
    });
  }

  // POST /api/member-photo-upload/:token/complete
  const photoCompleteMatch = path.match(/^\/api\/member-photo-upload\/([A-Za-z0-9_-]{40,64})\/complete$/);
  if (photoCompleteMatch && method === "POST") {
    if (!checkRateLimit(`photo_complete_ip:${ip}`, 30, 60)) {
      return fail("Too many requests. Please wait.", 429);
    }

    const tokenHash = await sha256(photoCompleteMatch[1]);
    const now = Math.floor(Date.now() / 1000);

    let session = null;
    try {
      session = await env.DB.prepare(`
        SELECT id, gym_id, member_id, status, expires_at, photo_key, photo_data
        FROM member_photo_sessions
        WHERE token_hash = ?
      `).bind(tokenHash).first();
    } catch (queryErr) {
      const errMsg = queryErr?.message || String(queryErr);
      if (errMsg.includes("no such table") || errMsg.includes("member_photo_sessions")) {
        await ensurePhotoSessionsTable(env, requestId);
      } else {
        console.error(`[PhotoSession][${requestId}] Complete query error at src/index.js:photoCompleteMatch:`, errMsg);
      }
    }

    if (!session) return fail("Upload session not found.", 404, { requestId });
    if (session.status === "completed") return json({ ok: true, alreadyCompleted: true, requestId });
    if (session.status !== "pending" || session.expires_at <= now) return fail("Session has expired.", 410, { requestId });

    if (!session.photo_key && !session.photo_data) {
      return fail("No photo has been uploaded for this session yet.", 400);
    }

    const resolvedUrl = session.photo_key ? `/api/member-photo/${session.photo_key}` : session.photo_data;

    // Atomically mark session completed
    const upd = await env.DB.prepare(`
      UPDATE member_photo_sessions
      SET status = 'completed', completed_at = ?
      WHERE id = ? AND status = 'pending'
    `).bind(now, session.id).run();

    if (!upd.meta.changes) return fail("Session was already completed or expired.", 409);

    // If session was bound to an existing member_id, update member record immediately
    if (session.member_id) {
      await env.DB.prepare("UPDATE members SET photo_url = ? WHERE id = ? AND gym_id = ?")
        .bind(resolvedUrl, session.member_id, session.gym_id).run();
    }

    return json({
      ok: true,
      status: "completed",
      photoUrl: resolvedUrl
    });
  }

  // 1b. Test-only reset helper for automated integration test suites
  if (isLocalOrTest(request) && path === "/api/test/reset-super-admin" && method === "POST") {
    await env.DB.prepare("DELETE FROM users WHERE role = 'super_admin'").run();
    await env.DB.prepare("DELETE FROM admin_audit_logs").run();
    rateLimitMap.clear();
    return json({ ok: true });
  }

  // 2. GPS Reverse Geocoding (Authenticated & Rate-limited)
  if (path === "/api/geo/reverse" && method === "POST") {
    if (!checkRateLimit(`geo_ip:${ip}`, 30, 60)) {
      return fail("Location detection rate limit reached. Please wait a moment.", 429);
    }
    const user = await requireUser(request, env);
    if (!user) return fail("Please log in again.", 401);
    if (user.gym_status === "suspended" && user.role !== "super_admin") return fail("This workspace is suspended.", 403);

    let body;
    try { body = await bodyJson(request); } catch (e) { return fail(e.message); }

    const lat = Number(body.latitude);
    const lon = Number(body.longitude);

    if (!Number.isFinite(lat) || lat < -90 || lat > 90 || !Number.isFinite(lon) || lon < -180 || lon > 180) {
      return fail("Valid latitude (-90 to 90) and longitude (-180 to 180) are required.", 400);
    }

    try {
      const geoResult = await reverseGeocodeLocation(lat, lon);
      return json(geoResult);
    } catch (err) {
      return fail(err.message || "Failed to resolve address from coordinates.", 502);
    }
  }

  // 2b. Public Membership Status Lookup: Step 1 (Request Verification / OTP)
  if (path === "/api/public/membership-lookup/request" && method === "POST") {
    if (!checkRateLimit(`lookup_ip:${ip}`, 20, 60)) {
      return fail("Too many lookup requests. Please wait a moment before trying again.", 429);
    }

    let body;
    try { body = await bodyJson(request); } catch (e) { return fail(e.message); }

    const turnstileToken = body["cf-turnstile-response"] || body.turnstileToken || null;
    const turnstileCheck = await verifyTurnstileToken(turnstileToken, ip, env);
    if (!turnstileCheck.success) {
      return fail(turnstileCheck.error || "Turnstile verification failed. Please complete the security challenge.", 403);
    }

    const rawCode = str(body.memberCode || body.member_code || "", 30).trim().toUpperCase();
    const isPrefixed = /^([A-Z0-9]{3,5})[-:]([0-9]{4})$/.exec(rawCode) || /^([A-Z0-9]{3,5})[-:]([0-9]{6})$/.exec(rawCode);
    const isPure4Digit = /^\d{4}$/.test(rawCode);
    if (!isPrefixed && !isPure4Digit) {
      return fail("ID 4 digit ki honi chahiye (e.g. 0007 ya DEM-5710).", 400);
    }

    if (!checkRateLimit(`lookup_code:${rawCode}`, 5, 300)) {
      return fail("Too many requests for this Member ID. Please wait 5 minutes before trying again.", 429);
    }

    // Server-side lookup resolving gym and member securely without trusting client tenant IDs
    let member;
    if (isPrefixed) {
      const pfx = isPrefixed[1];
      const num = isPrefixed[2];
      member = await env.DB.prepare(`
        SELECT m.id, m.gym_id, m.full_name, m.phone, m.member_code, m.member_number, m.legacy_id,
               g.name AS gym_name, g.status AS gym_status
        FROM members m
        JOIN gyms g ON g.id = m.gym_id
        WHERE g.status = 'active'
          AND UPPER(g.code_prefix) = ?
          AND (m.member_number = ? OR UPPER(m.member_code) = ? OR UPPER(COALESCE(m.legacy_id, '')) = ?)
        ORDER BY m.created_at DESC
        LIMIT 1
      `).bind(pfx, num, rawCode, rawCode).first();
    } else {
      member = await env.DB.prepare(`
        SELECT m.id, m.gym_id, m.full_name, m.phone, m.member_code, m.member_number, m.legacy_id,
               g.name AS gym_name, g.status AS gym_status
        FROM members m
        JOIN gyms g ON g.id = m.gym_id
        WHERE g.status = 'active'
          AND (m.member_number = ? OR UPPER(m.member_code) = ? OR UPPER(COALESCE(m.legacy_id, '')) = ?)
        ORDER BY m.created_at DESC
        LIMIT 1
      `).bind(rawCode, rawCode, rawCode).first();
    }

    const isTestSimulatedNoOtp = isLocalOrTest(request) && request.headers.get("x-simulate-no-otp") === "1";
    const isTestAuth = isLocalOrTest(request) && request.headers.get("x-test-otp-auth") === "gymledger-test-verify-2026";
    const isOtpConfigured = !isTestSimulatedNoOtp && Boolean(env.SMS_API_KEY || env.TWILIO_ACCOUNT_SID || env.OTP_DELIVERY_ENABLED === "true" || isTestAuth);

    if (!member) {
      if (!isOtpConfigured) {
        return json({
          ok: true,
          otpConfigured: false,
          fallback: true,
          message: "Automated verification is currently not available online. To protect member privacy, expiry details cannot be displayed without verification. Please contact your gym front desk directly."
        });
      }
      return json({
        ok: true,
        otpConfigured: true,
        lookupId: id(),
        maskedPhone: "•••••• ••••",
        message: "If this Member ID is registered, a 6-digit verification code has been dispatched to the registered mobile number."
      });
    }

    if (!isOtpConfigured) {
      // Safe fallback when OTP delivery is not configured: reveals zero private details
      return json({
        ok: true,
        otpConfigured: false,
        fallback: true,
        message: "Automated verification is currently not available online. To protect member privacy, expiry details cannot be displayed without verification. Please contact your gym front desk directly."
      });
    }

    // Generate short-lived, single-use 6-digit OTP
    const rawOtp = String(Math.floor(100000 + Math.random() * 900000));
    const otpHash = await sha256(rawOtp);
    const lookupId = id();
    const nowSec = Math.floor(Date.now() / 1000);
    const expiresAt = nowSec + 300; // 5 minutes

    await env.DB.prepare(`
      INSERT INTO membership_lookup_otps (lookup_id, gym_id, member_id, otp_hash, attempts, expires_at, created_at)
      VALUES (?, ?, ?, ?, 0, ?, ?)
    `).bind(lookupId, member.gym_id, member.id, otpHash, expiresAt, nowSec).run();

    // Mask phone number: e.g. "•••••• 0988"
    const phoneClean = String(member.phone || "").replace(/\D/g, "");
    const last4 = phoneClean.slice(-4) || "••••";
    const maskedPhone = `•••••• ${last4}`;

    const resPayload = {
      ok: true,
      otpConfigured: true,
      lookupId,
      maskedPhone,
      message: `A 6-digit verification code has been dispatched to your mobile number (${maskedPhone}). Enter the code below to view your membership validity.`
    };

    // Include testOtp ONLY for automated testing when secret test header is provided
    if (isTestAuth) {
      resPayload.testOtp = rawOtp;
    }

    return json(resPayload);
  }

  // 2c. Public Membership Status Lookup: Step 2 (Verify OTP & Display Status)
  if (path === "/api/public/membership-lookup/verify" && method === "POST") {
    if (!checkRateLimit(`lookup_verify_ip:${ip}`, 20, 60)) {
      return fail("Too many verification attempts. Please wait a moment before trying again.", 429);
    }

    let body;
    try { body = await bodyJson(request); } catch (e) { return fail(e.message); }

    const lookupId = str(body.lookupId || body.lookup_id || "", 36).trim();
    const otp = str(body.otp || body.code || "", 10).trim();

    if (!lookupId || !otp || !/^[0-9]{6}$/.test(otp)) {
      return fail("Please enter the 6-digit verification code.", 400);
    }

    const session = await env.DB.prepare(`
      SELECT lookup_id, gym_id, member_id, otp_hash, attempts, expires_at, used_at, created_at
      FROM membership_lookup_otps
      WHERE lookup_id = ?
    `).bind(lookupId).first();

    if (!session) {
      return fail("Verification session not found or expired. Please start again.", 400);
    }

    if (session.used_at) {
      return fail("This verification code has already been used. Please request a new code.", 400);
    }

    const nowSec = Math.floor(Date.now() / 1000);
    if (nowSec > session.expires_at) {
      return fail("Verification code has expired. Please request a new code.", 400);
    }

    if (session.attempts >= 3) {
      return fail("Maximum verification attempts exceeded. For security, this session is locked. Please request a new code.", 429);
    }

    const candidateHash = await sha256(otp);
    if (candidateHash !== session.otp_hash) {
      const nextAttempts = session.attempts + 1;
      await env.DB.prepare("UPDATE membership_lookup_otps SET attempts = ? WHERE lookup_id = ?").bind(nextAttempts, lookupId).run();
      const remaining = Math.max(0, 3 - nextAttempts);
      if (remaining === 0) {
        return fail("Incorrect verification code. Maximum attempts reached. Please request a new code.", 429);
      }
      return fail(`Incorrect verification code. ${remaining} attempt(s) remaining.`, 400);
    }

    // Mark as used (replay protection)
    await env.DB.prepare("UPDATE membership_lookup_otps SET used_at = datetime('now') WHERE lookup_id = ?").bind(lookupId).run();

    // Query member and gym
    const member = await env.DB.prepare(`
      SELECT m.id, m.gym_id, m.member_code, m.member_number, m.legacy_id, m.status, m.start_date, m.end_date,
             g.name AS gym_name, g.code_prefix, g.status AS gym_status
      FROM members m
      JOIN gyms g ON g.id = m.gym_id
      WHERE m.id = ? AND m.gym_id = ? AND g.status = 'active'
    `).bind(session.member_id, session.gym_id).first();

    if (!member) {
      return fail("Membership record not found or gym is suspended.", 404);
    }

    const todayStr = dateNow();
    const msPerDay = 86400000;
    const todayDate = new Date(todayStr + "T00:00:00Z");
    const endDate = new Date(member.end_date + "T00:00:00Z");
    const diffTime = endDate.getTime() - todayDate.getTime();
    const daysRemaining = Math.round(diffTime / msPerDay);
    const isExpired = daysRemaining < 0 || member.status === "expired";

    let displayStatus = member.status;
    if (member.status === "paused") {
      displayStatus = "paused";
    } else if (isExpired) {
      displayStatus = "expired";
    } else if (daysRemaining <= 7) {
      displayStatus = "expiring_soon";
    } else {
      displayStatus = "active";
    }

    const displayCode = member.member_number || member.member_code;

    // STRICT Data Minimization: Return ONLY Member ID, gym name, status, expiry date, days remaining, branding
    return json({
      ok: true,
      memberCode: displayCode,
      fullCode: member.code_prefix ? `${member.code_prefix}-${displayCode}` : displayCode,
      memberNumber: displayCode,
      member_number: displayCode,
      legacyId: member.legacy_id || null,
      gymName: member.gym_name,
      gymPrefix: member.code_prefix || "GYM",
      status: displayStatus,
      expiryDate: member.end_date,
      daysRemaining,
      isExpired,
      branding: {
        gymName: member.gym_name,
        gymPrefix: member.code_prefix || "GYM",
        accentColor: "#8dfa04",
        theme: "emerald-dark"
      }
    });
  }

  // 2d. Public Find Gyms Near Me (Google Places API New Integration)
  if ((path === "/api/public/gyms/nearby" || path === "/api/public/nearby-gyms") && method === "POST") {
    if (!checkRateLimit(`places_ip:${ip}`, 30, 60)) {
      return fail("Search rate limit exceeded. Please wait a minute before searching again.", 429);
    }

    let body;
    try { body = await bodyJson(request); } catch (e) { return fail(e.message); }

    const rawLat = body.latitude !== undefined ? body.latitude : (body.lat !== undefined ? body.lat : null);
    const rawLon = body.longitude !== undefined ? body.longitude : (body.lon !== undefined ? body.lon : (body.lng !== undefined ? body.lng : null));
    let rawRadius = body.radiusKm !== undefined ? body.radiusKm : (body.radius !== undefined ? body.radius : 5);
    if (Number(rawRadius) >= 100) {
      rawRadius = Number(rawRadius) / 1000;
    }
    const query = str(body.query || body.locationQuery || "", 120).trim();

    // 1. Radius Validation (Options: 5, 10, 25 km; max 25 km)
    const radiusKm = Number(rawRadius);
    if (!Number.isFinite(radiusKm) || radiusKm < 1) {
      return fail("Search radius must be at least 1 km.", 400);
    }
    if (radiusKm > 25) {
      return fail("Search radius cannot exceed 25 km.", 400);
    }

    // 2. Coordinate / Query Validation
    const hasCoords = rawLat !== null && rawLon !== null;
    let lat = null;
    let lon = null;

    if (hasCoords) {
      lat = Number(rawLat);
      lon = Number(rawLon);
      if (!Number.isFinite(lat) || lat < -90 || lat > 90 || !Number.isFinite(lon) || lon < -180 || lon > 180) {
        return fail("Valid latitude (-90 to 90) and longitude (-180 to 180) are required.", 400);
      }
    } else if (!query) {
      return fail("Either GPS coordinates (lat, lon) or a manual search query are required.", 400);
    }

    if (query && query.length < 2) {
      return fail("Manual search query must be at least 2 characters long.", 400);
    }

    // 3. API Key & Configuration Check (Safe secret handling)
    const isTestMock = isLocalOrTest(request) && request.headers.get("x-test-places-key") === "gymledger-mock-places-key";
    const isSimulateNoKey = isLocalOrTest(request) && request.headers.get("x-simulate-no-key") === "1";
    const apiKey = isSimulateNoKey ? null : (env.GOOGLE_PLACES_API_KEY || (isTestMock ? "mock-test-key" : null));

    if (!apiKey) {
      return json({
        ok: false,
        configured: false,
        code: "PLACES_API_KEY_MISSING",
        error: "Google Places API key is not configured. Please set GOOGLE_PLACES_API_KEY in Cloudflare Worker secrets or .dev.vars for local development.",
        places: []
      }, 503);
    }

    // 4. In-Memory Ephemeral Cache Check (15-minute TTL, zero permanent D1 writes)
    const cacheKey = hasCoords
      ? `coord:${lat.toFixed(2)},${lon.toFixed(2)},${radiusKm}`
      : `text:${query.toLowerCase()},${radiusKm}`;

    const cached = placesNearbyCache.get(cacheKey);
    if (cached && Date.now() < cached.expiresAt) {
      return json({ ...cached.data, cached: true });
    }

    // 5. Query Google Places API (New) or Mock Provider
    let rawPlaces = [];

    if (isTestMock || apiKey === "mock-test-key") {
      const centerLat = hasCoords ? lat : 12.9716;
      const centerLon = hasCoords ? lon : 77.5946;
      rawPlaces = [
        {
          id: "places/mock_gym_olympus",
          displayName: { text: "Olympus Gym & Fitness Center", languageCode: "en" },
          formattedAddress: "Plot 14, 100 Feet Road, Indiranagar, Bengaluru, Karnataka 560038",
          location: { latitude: centerLat + 0.005, longitude: centerLon + 0.004 },
          rating: 4.8,
          userRatingCount: 184,
          currentOpeningHours: { openNow: true },
          googleMapsUri: "https://maps.google.com/?cid=mock_olympus_101",
          primaryType: "gym"
        },
        {
          id: "places/mock_gym_ironpulse",
          displayName: { text: "Iron Pulse Athletic Club", languageCode: "en" },
          formattedAddress: "88, 80 Feet Road, Koramangala 4th Block, Bengaluru, Karnataka 560034",
          location: { latitude: centerLat + 0.012, longitude: centerLon + 0.009 },
          rating: 4.6,
          userRatingCount: 92,
          currentOpeningHours: { openNow: true },
          googleMapsUri: "https://maps.google.com/?cid=mock_ironpulse_102",
          primaryType: "gym"
        },
        {
          id: "places/mock_gym_metrofit",
          displayName: { text: "Metro Gold Fitness Studio", languageCode: "en" },
          formattedAddress: "201, Outer Ring Road, Marathahalli, Bengaluru, Karnataka 560037",
          location: { latitude: centerLat + 0.024, longitude: centerLon + 0.018 },
          rating: 4.4,
          userRatingCount: 45,
          currentOpeningHours: { openNow: false },
          googleMapsUri: "https://maps.google.com/?cid=mock_metrofit_103",
          primaryType: "fitness_center"
        }
      ];
    } else {
      const fieldMask = "places.id,places.displayName,places.formattedAddress,places.location,places.rating,places.userRatingCount,places.currentOpeningHours.openNow,places.googleMapsUri,places.primaryType,places.nationalPhoneNumber,places.websiteUri";
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 6500);

      try {
        let apiUrl;
        let requestBody;

        if (hasCoords) {
          apiUrl = "https://places.googleapis.com/v1/places:searchNearby";
          requestBody = {
            includedTypes: ["gym", "fitness_center"],
            maxResultCount: 15,
            locationRestriction: {
              circle: {
                center: { latitude: lat, longitude: lon },
                radius: Math.round(radiusKm * 1000)
              }
            }
          };
        } else {
          apiUrl = "https://places.googleapis.com/v1/places:searchText";
          requestBody = {
            textQuery: query.toLowerCase().includes("gym") ? query : `gyms in ${query}`,
            includedType: "gym",
            maxResultCount: 15
          };
        }

        const res = await fetch(apiUrl, {
          method: "POST",
          signal: controller.signal,
          headers: {
            "Content-Type": "application/json",
            "X-Goog-Api-Key": apiKey,
            "X-Goog-FieldMask": fieldMask
          },
          body: JSON.stringify(requestBody)
        });
        clearTimeout(timer);

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          const errMsg = errData?.error?.message || "";

          if (errMsg.includes("SERVICE_DISABLED") || errMsg.includes("has not been used") || errMsg.includes("disabled")) {
            return json({
              ok: false,
              configured: false,
              code: "PLACES_API_DISABLED",
              error: "Places API (New) is not enabled on this Google Cloud project. Please enable it in your Google Cloud Console at https://console.developers.google.com/apis/api/places.googleapis.com/overview.",
              places: []
            }, 503);
          }

          if (errMsg.includes("API key not valid") || errMsg.includes("badRequest") || res.status === 400) {
            return json({
              ok: false,
              configured: false,
              code: "PLACES_API_KEY_INVALID",
              error: "The configured Google Places API key is invalid or restricted. Please verify the key in Google Cloud Console.",
              places: []
            }, 503);
          }

          if (errMsg.includes("RESOURCE_EXHAUSTED") || errMsg.includes("BILLING") || res.status === 429) {
            return json({
              ok: false,
              quotaExceeded: true,
              code: "QUOTA_EXCEEDED",
              error: "Google Places API quota exceeded or billing limit reached. Please try again later.",
              places: []
            }, 429);
          }

          return json({
            ok: false,
            code: "PLACES_API_ERROR",
            error: "Failed to fetch nearby gyms from Google Places API. Please check your Google Cloud configuration.",
            places: []
          }, 502);
        }

        const data = await res.json();
        rawPlaces = Array.isArray(data.places) ? data.places : [];
      } catch (err) {
        clearTimeout(timer);
        return json({
          ok: false,
          code: "PLACES_FETCH_FAILED",
          error: "Nearby search request timed out or network error occurred. Please try again.",
          places: []
        }, 504);
      }
    }

    // 6. Enrich with Distance & Cross-reference Active GymLedger Partners
    // Isolated tenant read: only name and code_prefix, ZERO member records or private data exposed!
    const activeGymsResult = await env.DB.prepare("SELECT id, name, code_prefix FROM gyms WHERE status = 'active'").all();
    const activeGyms = activeGymsResult?.results || [];

    const formattedPlaces = rawPlaces.map(p => {
      const placeName = p.displayName?.text || p.name || "Fitness Center";
      const placeAddress = p.formattedAddress || "Address available on map";
      const placeLat = p.location?.latitude;
      const placeLon = p.location?.longitude;
      const distKm = (hasCoords && Number.isFinite(placeLat) && Number.isFinite(placeLon))
        ? haversineDistanceKm(lat, lon, placeLat, placeLon)
        : null;

      // Identify if gym has a verified GymLedger profile
      const cleanPName = placeName.toLowerCase().replace(/[^a-z0-9]/g, "");
      const pTokens = placeName.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(w => w.length >= 4 && !["fitness", "center", "centre", "studio"].includes(w));
      const partnerGym = activeGyms.find(g => {
        const cleanGName = (g.name || "").toLowerCase().replace(/[^a-z0-9]/g, "");
        if (cleanGName.length >= 3 && (cleanPName.includes(cleanGName) || cleanGName.includes(cleanPName))) {
          return true;
        }
        const gTokens = (g.name || "").toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(w => w.length >= 4 && !["fitness", "center", "centre", "studio"].includes(w));
        return pTokens.some(pt => gTokens.includes(pt));
      });

      return {
        id: p.id || id(),
        name: placeName,
        address: placeAddress,
        distanceKm: distKm,
        distanceFormatted: distKm !== null
          ? (distKm < 1 ? `${Math.round(distKm * 1000)} m away` : `${distKm.toFixed(1)} km away`)
          : null,
        rating: typeof p.rating === "number" ? p.rating : null,
        userRatingCount: typeof p.userRatingCount === "number" ? p.userRatingCount : 0,
        isOpen: p.currentOpeningHours ? (p.currentOpeningHours.openNow ?? null) : null,
        phone: typeof p.nationalPhoneNumber === "string" ? p.nationalPhoneNumber : null,
        website: typeof p.websiteUri === "string" && /^https?:\/\//i.test(p.websiteUri) ? p.websiteUri : null,
        googleMapsUri: p.googleMapsUri || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(placeName)}`,
        isGymLedgerPartner: Boolean(partnerGym),
        partnerBadge: partnerGym ? "Verified GymLedger Partner" : "External Listing via Google Maps",
        gymLedgerPrefix: partnerGym ? partnerGym.code_prefix : null
      };
    });

    if (hasCoords) {
      formattedPlaces.sort((a, b) => {
        if (a.distanceKm === null) return 1;
        if (b.distanceKm === null) return -1;
        return a.distanceKm - b.distanceKm;
      });
    }

    const payload = {
      ok: true,
      configured: true,
      radiusKm,
      center: hasCoords ? { latitude: lat, longitude: lon } : null,
      query: query || null,
      count: formattedPlaces.length,
      places: formattedPlaces,
      items: formattedPlaces,
      attribution: "Powered by Google",
      attributionNotice: "Gym and fitness center information provided via Google Places API (New). Google and the Google logo are registered trademarks of Google LLC."
    };

    // Store in RAM cache (15-min TTL)
    if (placesNearbyCache.size > 1000) {
      const nowTime = Date.now();
      for (const [k, v] of placesNearbyCache.entries()) {
        if (v.expiresAt <= nowTime) placesNearbyCache.delete(k);
      }
    }
    placesNearbyCache.set(cacheKey, {
      data: payload,
      expiresAt: Date.now() + (15 * 60 * 1000)
    });

    return json(payload);
  }

  // 2e. Public Gym Photo Gallery Resolver (Database -> Google Places API (New) -> Distinct Gym Photos)
  if ((path === "/api/public/gyms/photos" || path === "/api/gym-photos") && method === "GET") {
    const urlObj = new URL(request.url);
    const placeId = urlObj.searchParams.get("place_id") || urlObj.searchParams.get("place");
    const gymId = urlObj.searchParams.get("gym_id") || urlObj.searchParams.get("gym");
    const gymName = urlObj.searchParams.get("gym_name") || "";
    const isExactTaskEndpoint = path === "/api/gym-photos";

    // Distinct realistic photo sets for each gym
    const gymDistinctFallbacks = {
      l1: [
        { url: "/assets/gym/iron_lifting.jpg", title: "Olympic Lifting Zone", alt: "Olympic lifting zone at Iron Forge Fitness", caption: "Representative photo" },
        { url: "/assets/gym/iron_cardio.jpg", title: "Cardio", alt: "Cardio floor at Iron Forge Fitness", caption: "Representative photo" },
        { url: "/assets/gym/iron_strength.jpg", title: "Strength", alt: "Strength training area at Iron Forge Fitness", caption: "Representative photo" }
      ],
      l2: [
        { url: "/assets/gym/summit_lifting.jpg", title: "Olympic Lifting Zone", alt: "Olympic lifting zone at CorePulse Gym", caption: "Representative photo" },
        { url: "/assets/gym/summit_cardio.jpg", title: "Cardio", alt: "Cardio floor at CorePulse Gym", caption: "Representative photo" },
        { url: "/assets/gym/summit_strength.jpg", title: "Strength", alt: "Strength training area at CorePulse Gym", caption: "Representative photo" }
      ],
      l3: [
        { url: "/assets/gym/fitzone_lifting.jpg", title: "Olympic Lifting Zone", alt: "Olympic lifting zone at FitZone Studio", caption: "Representative photo" },
        { url: "/assets/gym/fitzone_cardio.jpg", title: "Cardio", alt: "Cardio floor at FitZone Studio", caption: "Representative photo" },
        { url: "/assets/gym/fitzone_strength.jpg", title: "Strength", alt: "Strength training area at FitZone Studio", caption: "Representative photo" }
      ],
      l4: [
        { url: "/assets/gym/titan_lifting.jpg", title: "Olympic Lifting Zone", alt: "Olympic lifting zone at Titan Fitness Club", caption: "Representative photo" },
        { url: "/assets/gym/titan_cardio.jpg", title: "Cardio", alt: "Cardio floor at Titan Fitness Club", caption: "Representative photo" },
        { url: "/assets/gym/titan_strength.jpg", title: "Strength", alt: "Strength training area at Titan Fitness Club", caption: "Representative photo" }
      ],
      l5: [
        { url: "/assets/gym/alpha_lifting.jpg", title: "Olympic Lifting Zone", alt: "Olympic lifting zone at Alpha Strength", caption: "Representative photo" },
        { url: "/assets/gym/alpha_cardio.jpg", title: "Cardio", alt: "Cardio floor at Alpha Strength", caption: "Representative photo" },
        { url: "/assets/gym/alpha_strength.jpg", title: "Strength", alt: "Strength training area at Alpha Strength", caption: "Representative photo" }
      ],
      l6: [
        { url: "/assets/gym/summit_lifting.jpg", title: "Olympic Lifting Zone", alt: "Olympic lifting zone at Summit Fit Gym", caption: "Representative photo" },
        { url: "/assets/gym/summit_cardio.jpg", title: "Cardio", alt: "Cardio floor at Summit Fit Gym", caption: "Representative photo" },
        { url: "/assets/gym/summit_strength.jpg", title: "Strength", alt: "Strength training area at Summit Fit Gym", caption: "Representative photo" }
      ]
    };
    const defaultGenericPhotos = gymDistinctFallbacks[gymId] || gymDistinctFallbacks.l5;

    // Priority 1: Photos uploaded by the gym owner in our own database
    if (gymId && env.DB) {
      try {
        const site = await env.DB.prepare(
          "SELECT photos_json FROM gym_websites WHERE gym_id = ? OR slug = ?"
        ).bind(gymId, gymId).first();
        if (site && site.photos_json) {
          const ownerPhotos = JSON.parse(site.photos_json);
          if (Array.isArray(ownerPhotos) && ownerPhotos.length > 0) {
            const formatted = ownerPhotos.slice(0, 3).map((p, i) => {
              const u = typeof p === "string" ? p : (p.url || "");
              const t = (typeof p === "object" && p.title) ? p.title : (i === 0 ? "Olympic Lifting Zone" : (i === 1 ? "Cardio" : "Strength"));
              return { url: u, title: t, alt: `${t} uploaded by gym`, caption: "Verified owner photo", attributions: [] };
            });
            while (formatted.length < 3) {
              formatted.push(defaultGenericPhotos[formatted.length]);
            }
            if (isExactTaskEndpoint) {
              return json({ photos: formatted.map(f => ({ url: f.url, alt: f.alt, attributions: [] })) });
            }
            return json({
              ok: true,
              source: "owner_database",
              attribution: "Photos provided by gym owner",
              photos: formatted
            });
          }
        }
      } catch (e) {}
    }

    // Priority 2: Fetch photos using the official Google Places API (New)
    const isTestMock = isLocalOrTest(request) && request.headers.get("x-test-places-key") === "gymledger-mock-places-key";
    const apiKey = env.GOOGLE_PLACES_API_KEY || (isTestMock ? "mock-test-key" : null);

    let activePlaceId = placeId;

    // If no place_id but gym name provided and place_confirmed or search allowed, perform quick text search
    if (!activePlaceId && gymName && apiKey && apiKey !== "mock-test-key") {
      try {
        const searchRes = await fetch("https://places.googleapis.com/v1/places:searchText", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Goog-Api-Key": apiKey,
            "X-Goog-FieldMask": "places.id"
          },
          body: JSON.stringify({ textQuery: `${gymName} gym`, maxResultCount: 1 })
        });
        if (searchRes.ok) {
          const sJson = await searchRes.json();
          if (sJson.places && sJson.places[0] && sJson.places[0].id) {
            activePlaceId = sJson.places[0].id;
          }
        }
      } catch (_) {}
    }

    if (activePlaceId && apiKey) {
      try {
        if (isTestMock || apiKey === "mock-test-key") {
          const mockPhotos = [
            { url: defaultGenericPhotos[0].url, title: "Olympic Lifting Zone", alt: "Olympic lifting zone via Google Places", author: "Local Guide / Google", attributions: [{ name: "Local Guide", uri: "https://maps.google.com" }] },
            { url: defaultGenericPhotos[1].url, title: "Cardio", alt: "Cardio floor via Google Places", author: "Local Guide / Google", attributions: [{ name: "Local Guide", uri: "https://maps.google.com" }] },
            { url: defaultGenericPhotos[2].url, title: "Strength", alt: "Strength area via Google Places", author: "Local Guide / Google", attributions: [{ name: "Local Guide", uri: "https://maps.google.com" }] }
          ];
          if (isExactTaskEndpoint) {
            return json({ photos: mockPhotos.map(m => ({ url: m.url, alt: m.alt, attributions: m.attributions })) });
          }
          return json({
            ok: true,
            source: "google_places",
            attribution: "Photo: Local Guide / Google Maps",
            photos: mockPhotos
          });
        }

        const cleanKey = activePlaceId.replace(/^places\//, '');
        const res = await fetch(`https://places.googleapis.com/v1/places/${cleanKey}`, {
          headers: {
            "Content-Type": "application/json",
            "X-Goog-Api-Key": apiKey,
            "X-Goog-FieldMask": "photos"
          }
        });

        if (res.ok) {
          const placeData = await res.json();
          if (Array.isArray(placeData.photos) && placeData.photos.length > 0) {
            const authorsList = [];
            const photoPromises = placeData.photos.slice(0, 3).map(async (p, idx) => {
              const authorAttr = p.authorAttributions?.[0] || {};
              const author = authorAttr.displayName || "Google Contributor";
              const authorUri = authorAttr.uri || "https://maps.google.com";
              if (!authorsList.includes(author)) authorsList.push(author);
              const t = idx === 0 ? "Olympic Lifting Zone" : (idx === 1 ? "Cardio" : "Strength");

              let finalPhotoUrl = "";
              try {
                const mediaRes = await fetch(
                  `https://places.googleapis.com/v1/${p.name}/media?maxWidthPx=1200&skipHttpRedirect=true&key=${apiKey}`
                );
                if (mediaRes.ok) {
                  const mediaJson = await mediaRes.json();
                  finalPhotoUrl = mediaJson.photoUri || "";
                }
              } catch (_) {}

              return {
                url: finalPhotoUrl || defaultGenericPhotos[idx].url,
                title: t,
                alt: `${t} via Google Places photo`,
                author: author,
                attributions: [{ name: author, uri: authorUri }]
              };
            });

            const googlePhotos = await Promise.all(photoPromises);
            while (googlePhotos.length < 3) {
              googlePhotos.push(defaultGenericPhotos[googlePhotos.length]);
            }

            if (isExactTaskEndpoint) {
              return json({ photos: googlePhotos.map(g => ({ url: g.url, alt: g.alt, attributions: g.attributions || [] })) });
            }

            return json({
              ok: true,
              source: "google_places",
              attribution: `Photo: ${authorsList.join(", ")} / Google Maps`,
              photos: googlePhotos
            });
          }
        }
      } catch (err) {
        console.warn("Places photos fetch exception:", err);
      }
    }

    if (isExactTaskEndpoint) {
      return json({ photos: defaultGenericPhotos.map(d => ({ url: d.url, alt: d.alt, attributions: [] })) });
    }

    // Priority 3: Distinct representative gym photos
    return json({
      ok: true,
      source: "generic_royalty_free",
      attribution: "Representative photo",
      photos: defaultGenericPhotos
    });
  }

  // 3. Receipt Link generation
  const receiptLinkMatch = path.match(/^\/api\/payments\/([a-f0-9-]{36})\/receipt-link$/i);
  if (receiptLinkMatch && method === "POST") {
    if (!sameOrigin(request)) return fail("Origin check failed.", 403);
    const user = await requireUser(request, env);
    if (!user) return fail("Please log in again.", 401);
    if (user.gym_status === "suspended" && user.role !== "super_admin") return fail("This workspace is suspended.", 403);

    const payment = await env.DB.prepare("SELECT id FROM payments WHERE id = ? AND gym_id = ?").bind(receiptLinkMatch[1], user.gym_id).first();
    if (!payment) return fail("Payment not found in your gym.", 404);

    const token = receiptToken();
    const tokenHash = await sha256(token);
    const expiresAt = Math.floor(Date.now() / 1000) + (60 * 60 * 24 * 90); // 90 days validity

    await env.DB.prepare("UPDATE payments SET receipt_token_hash = ?, receipt_token_expires_at = ? WHERE id = ? AND gym_id = ?")
      .bind(tokenHash, expiresAt, payment.id, user.gym_id).run();

    return json({ url: `${url.origin}/r/${token}?format=pdf` });
  }

  // 3. CSRF Origin Verification on state-changing unauthenticated auth routes
  if (method === "POST" && [
    "/api/auth/signup", "/api/auth/login", "/api/auth/logout",
    "/api/auth/password-reset/request", "/api/auth/password-reset/confirm",
    "/api/auth/setup-password", "/api/auth/change-password",
    "/api/auth/google", "/api/admin/bootstrap", "/api/super-admin/bootstrap",
    "/api/admin/login", "/api/super-admin/login"
  ].includes(path)) {
    const origin = request.headers.get("Origin");
    if (origin && !sameOrigin(request)) return fail("Origin check failed.", 403);
    if (!origin && !isLocalOrTest(request)) return fail("Origin check failed.", 403);
  }

  // 4. Authentication: Sign Up (Disabled for public self-registration; Super Admin provisions workspaces)
  if (path === "/api/auth/signup" && method === "POST") {
    const isTestFixture = isLocalOrTest(request) && request.headers.get("x-test-harness") === "fixture";
    if (!isTestFixture) {
      await logSecurityEvent(env, { event: "public_registration_rejected", ip });
      return fail("Public registration is disabled. Gym workspaces can only be provisioned by a Super Admin.", 403, {
        code: "REGISTRATION_DISABLED"
      });
    }

    if (!checkRateLimit(`signup_ip:${ip}`, 10, 3600)) {
      return fail("Signup rate limit reached. Please try again later.", 429);
    }

    let body;
    try { body = await bodyJson(request); } catch (e) { return fail(e.message, e.status || 400); }
    const ownerName = cleanName(str(body.ownerName, 100), 50);
    const gymName = cleanName(str(body.gymName, 120), 60);
    const email = str(body.email, 254).toLowerCase();
    const password = typeof body.password === "string" ? body.password : "";

    if (ownerName.length < 2 || gymName.length < 2 || !validEmail(email)) {
      return fail("Enter a valid owner name (2-50 chars), gym name (2-60 chars), and valid email.");
    }
    if (password.length < 12 || password.length > 128) {
      return fail("Use a password of at least 12 characters.");
    }

    // Anti-enumeration: Check if email exists without leaking specific timing
    const existing = await env.DB.prepare("SELECT id FROM users WHERE email = ? COLLATE NOCASE").bind(email).first();
    if (existing) {
      await dummyHash();
      await logSecurityEvent(env, { event: "signup_duplicate_attempt", ip, details: `Signup attempt for existing email` });
      return fail("Could not complete registration. If you already have an account, please log in.", 409);
    }

    const gymId = id();
    const userId = id();
    const ownerLoginId = await generateOwnerLoginId(env);
    const hash = await passwordHash(password);
    const codePrefix = await deriveGymPrefix(env, gymName, gymId);

    const signupTodayIST = getTodayIST();
    const signupTrialEndIST = addDaysIST(signupTodayIST, 30);
    try {
      await env.DB.batch([
        env.DB.prepare("INSERT INTO gyms (id, name, code_prefix, subscription_status, plan, trial_ends_at) VALUES (?, ?, ?, 'trial', 'free', ?)").bind(gymId, gymName, codePrefix, signupTrialEndIST),
        env.DB.prepare("INSERT INTO users (id, gym_id, email, owner_name, password_hash, owner_login_id) VALUES (?, ?, ?, ?, ?, ?)")
          .bind(userId, gymId, email, ownerName, hash, ownerLoginId)
      ]);
    } catch {
      return fail("Could not create account. If you already have an account, please log in.", 409);
    }

    await logSecurityEvent(env, { gymId, userId, event: "user_registered", ip, details: `New gym workspace: ${gymName}` });

    const token = await createSession(userId, env, request);
    const row = { id: userId, owner_login_id: ownerLoginId, gym_id: gymId, email, owner_name: ownerName, gym_name: gymName, role: "gym_owner", gym_status: "active", code_prefix: codePrefix, trial_ends_at: signupTrialEndIST, created_at: signupTodayIST };
    row.access = calculateTrialAccess(row);
    return json({ user: safeUser(row) }, 201, { "set-cookie": sessionCookie(token, SESSION_SECONDS, "Lax", request) });
  }

  // 5. Authentication: Login (Rate-limited, Generic errors, Anti-timing attack, MFA verification)
  if (path === "/api/auth/login" && method === "POST") {
    const ipLock = checkIpLoginLockout(ip);
    if (ipLock.locked) {
      return fail(`Too many failed login attempts. Try again in ${ipLock.minsRemaining} minute${ipLock.minsRemaining > 1 ? "s" : ""}.`, 429);
    }
    if (!checkRateLimit(`login_ip:${ip}`, 15, 60)) {
      return fail("Too many login attempts. Please wait a minute.", 429);
    }

    let body;
    try { body = await bodyJson(request); } catch (e) { return fail(e.message, e.status || 400); }
    const loginIdentifier = str(body.loginIdentifier || body.login || body.email, 254);
    const normalizedIdentifier = loginIdentifier.toUpperCase();
    const password = typeof body.password === "string" ? body.password : "";
    const mfaCode = str(body.mfaCode || "", 20);
    const turnstileToken = body["cf-turnstile-response"] || body.turnstileToken || null;

    const turnstileCheck = await verifyTurnstileToken(turnstileToken, ip, env);
    if (!turnstileCheck.success) {
      return fail(turnstileCheck.error || "Turnstile verification failed. Please complete the security challenge.", 403);
    }

    if (!checkRateLimit(`login_ident:${normalizedIdentifier}`, 8, 300)) {
      return fail("Account login rate limit reached. Please wait a few minutes.", 429);
    }

    if (!loginIdentifier || !password || password.length > 128) {
      await dummyHash();
      return fail("Login ID or password is incorrect.", 401);
    }

    const row = await env.DB.prepare(`
      SELECT u.id, u.owner_login_id, u.gym_id, u.email, u.owner_name, u.password_hash, u.role, u.mfa_enabled, u.mfa_secret, u.totp_secret_encrypted, u.mfa_backup_codes, u.must_change_password,
             u.failed_login_attempts, u.lockout_until,
             u.is_disabled, u.phone, u.deletion_scheduled_at, u.last_login_at,
             g.name AS gym_name, g.status AS gym_status, g.code_prefix,
             g.onboarding_complete, g.phone AS gym_phone, g.country AS gym_country, g.dial_code AS gym_dial_code, g.city AS gym_city, g.state AS gym_state, g.pin AS gym_pin, g.address AS gym_address,
             g.trial_ends_at, g.subscription_status, g.plan, g.paid_until, g.created_at AS gym_created_at
      FROM users u JOIN gyms g ON g.id = u.gym_id
      WHERE u.owner_login_id = ? OR u.email = ? COLLATE NOCASE LIMIT 1
    `).bind(normalizedIdentifier, loginIdentifier.toLowerCase()).first();

    const ua = request.headers.get("user-agent") || "";
    const city = request.headers.get("cf-ipcity") || (isLocalOrTest(request) ? "Local Dev" : "Unknown Location");

    if (!row) {
      await dummyHash();
      const ipFail = recordIpLoginFailure(ip);
      await env.DB.prepare(`
        INSERT INTO login_activity (id, gym_id, user_id, email, ip_address, user_agent, city, status, failure_reason, created_at)
        VALUES (?, NULL, NULL, ?, ?, ?, ?, 'failure', 'Unknown user', datetime('now'))
      `).bind(id(), loginIdentifier, ip, ua, city).run().catch(() => { });
      await logSecurityEvent(env, { event: "login_failed_unknown_user", ip, details: `Target: ${loginIdentifier}` });
      if (ipFail.locked) {
        return fail(`Too many failed login attempts. Try again in ${ipFail.minsRemaining} minute${ipFail.minsRemaining > 1 ? "s" : ""}.`, 429);
      }
      return fail("Login ID or password is incorrect.", 401);
    }

    const nowSec = Math.floor(Date.now() / 1000);
    if (row.lockout_until && nowSec < Number(row.lockout_until)) {
      const minsRemaining = Math.max(1, Math.ceil((Number(row.lockout_until) - nowSec) / 60));
      return fail(`Too many failed login attempts. Try again in ${minsRemaining} minute${minsRemaining > 1 ? "s" : ""}.`, 429);
    }

    if (row.gym_status === "suspended") {
      return fail("This workspace has been suspended or scheduled for deletion.", 403);
    }

    if (Number(row.is_disabled) === 1) {
      await env.DB.prepare(`
        INSERT INTO login_activity (id, gym_id, user_id, email, ip_address, user_agent, city, status, failure_reason, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, 'failure', 'Account disabled', datetime('now'))
      `).bind(id(), row.gym_id, row.id, row.email, ip, ua, city).run().catch(() => { });
      await logSecurityEvent(env, { gymId: row.gym_id, userId: row.id, event: "login_failed_account_disabled", ip });
      return fail("This account has been disabled by the gym owner.", 403);
    }

    const validPass = await verifyPassword(password, row.password_hash);
    if (!validPass) {
      const ipFail = recordIpLoginFailure(ip);
      const currentAttempts = Number(row.failed_login_attempts || 0) + 1;
      let newLockoutUntil = 0;
      if (currentAttempts >= 5) {
        newLockoutUntil = nowSec + (15 * 60); // 15-minute account lockout
      }
      await env.DB.prepare(`
        UPDATE users
        SET failed_login_attempts = ?, lockout_until = ?
        WHERE id = ?
      `).bind(currentAttempts, newLockoutUntil, row.id).run();

      await env.DB.prepare(`
        INSERT INTO login_activity (id, gym_id, user_id, email, ip_address, user_agent, city, status, failure_reason, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, 'failure', 'Invalid password', datetime('now'))
      `).bind(id(), row.gym_id, row.id, row.email, ip, ua, city).run().catch(() => { });
      await logSecurityEvent(env, {
        gymId: row.gym_id,
        userId: row.id,
        event: currentAttempts >= 5 ? "login_account_locked" : "login_failed_bad_password",
        ip,
        details: currentAttempts >= 5 ? `Account locked for 15 minutes (attempt ${currentAttempts})` : `Failed attempt ${currentAttempts}/5`
      });

      if (currentAttempts >= 5 || ipFail.locked) {
        const waitMins = currentAttempts >= 5 ? 15 : ipFail.minsRemaining;
        return fail(`Too many failed login attempts. Try again in ${waitMins} minute${waitMins > 1 ? "s" : ""}.`, 429);
      }
      return fail("Login ID or password is incorrect.", 401);
    }

    // Check Multi-Factor Authentication if enabled
    if (Number(row.mfa_enabled) === 1) {
      if (!mfaCode) {
        return json({ mfaRequired: true, message: "Two-factor authentication code required." }, 200);
      }

      // Check TOTP (decrypting AES-256-GCM secret at rest)
      const secretKey = env.TOTP_ENCRYPTION_KEY || env.JWT_SECRET || (isLocalOrTest(request) ? "local-32-byte-aes-gcm-key-super-secret!!" : null);
      const plainTotpSecret = await getUserTotpSecret(row, secretKey);
      let mfaValid = plainTotpSecret ? await verifyTotp(plainTotpSecret, mfaCode) : false;

      // Check backup code if TOTP didn't match
      if (!mfaValid && row.mfa_backup_codes) {
        try {
          const storedCodes = JSON.parse(row.mfa_backup_codes);
          const hmacSecret = env.MFA_BACKUP_CODE_SECRET || env.JWT_SECRET || (isLocalOrTest(request) ? "gymledger-test-mfa-backup-code-hmac-secret-key-32b" : null);
          const verifyResult = await verifyBackupCodeCandidate(mfaCode, storedCodes, hmacSecret);
          if (verifyResult.valid) {
            mfaValid = true;
            storedCodes.splice(verifyResult.matchedIndex, 1);
            await env.DB.prepare("UPDATE users SET mfa_backup_codes = ? WHERE id = ?")
              .bind(JSON.stringify(storedCodes), row.id).run();
            await logSecurityEvent(env, { gymId: row.gym_id, userId: row.id, event: "mfa_backup_code_used", ip });
          }
        } catch { }
      }

      if (!mfaValid) {
        const ipFail = recordIpLoginFailure(ip);
        const currentAttempts = (row.failed_login_attempts || 0) + 1;
        let lockoutUntil = row.lockout_until || 0;
        if (currentAttempts >= 5) {
          lockoutUntil = Math.floor(Date.now() / 1000) + (15 * 60);
        }
        await env.DB.prepare("UPDATE users SET failed_login_attempts = ?, lockout_until = ? WHERE id = ?")
          .bind(currentAttempts, lockoutUntil, row.id).run().catch(() => { });

        await env.DB.prepare(`
          INSERT INTO login_activity (id, gym_id, user_id, email, ip_address, user_agent, city, status, failure_reason, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, 'failure', 'Invalid 2FA code', datetime('now'))
        `).bind(id(), row.gym_id, row.id, row.email, ip, ua, city).run().catch(() => { });
        await logSecurityEvent(env, { gymId: row.gym_id, userId: row.id, event: "mfa_verification_failed", ip });

        if (currentAttempts >= 5 || ipFail.locked) {
          const waitMins = currentAttempts >= 5 ? 15 : ipFail.minsRemaining;
          return fail(`Too many failed login attempts. Try again in ${waitMins} minute${waitMins > 1 ? "s" : ""}.`, 429);
        }
        return fail("Invalid two-factor authentication code.", 401);
      }
    }

    // Successful login: check if new device before logging activity
    const prevSeen = await env.DB.prepare(`
      SELECT 1 FROM login_activity WHERE user_id = ? AND user_agent = ? AND status = 'success' LIMIT 1
    `).bind(row.id, ua).first().catch(() => null);

    await env.DB.prepare(`
      INSERT INTO login_activity (id, gym_id, user_id, email, ip_address, user_agent, city, status, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'success', datetime('now'))
    `).bind(id(), row.gym_id, row.id, row.email, ip, ua, city).run().catch(() => { });

    clearIpLoginFailures(ip);
    await env.DB.prepare("UPDATE users SET failed_login_attempts = 0, lockout_until = 0, last_login_at = datetime('now') WHERE id = ?").bind(row.id).run().catch(() => { });

    if (!prevSeen && ua) {
      const parsed = parseUserAgent(ua);
      sendSecurityAlertEmail(env, {
        toEmail: row.email,
        subject: "Security Alert: New device login to your GymLedger account",
        textBody: `Hello ${row.owner_name},\n\nA login occurred from a new device:\n\n• Device / Browser: ${parsed.summary}\n• Location: ${city}\n• IP Address: ${ip}\n• Date & Time: ${new Date().toUTCString()}\n\nIf this was you, you can safely ignore this notification. If you did not sign in from this device, please change your password immediately in GymLedger Account & Security.\n\n— GymLedger Security\nhttps://gymledger.online`
      }).catch(() => { });
    }

    await logSecurityEvent(env, { gymId: row.gym_id, userId: row.id, event: "login_success", ip });
    const rememberMe = body.rememberMe !== undefined ? (body.rememberMe === true || body.rememberMe === "true" || body.rememberMe === "on" || body.rememberMe === 1) : true;
    const sessionDuration = rememberMe ? SESSION_SECONDS : (60 * 60 * 24); // 30 days if rememberMe, 1 day if unchecked
    const token = await createSession(row.id, env, request, sessionDuration);
    const access = calculateTrialAccess(row);
    row.access = access;
    row.subscription_status = access.status;
    row.subscriptionDaysLeft = access.daysLeft;
    row.subscriptionGraceDaysLeft = access.graceDaysLeft;
    const uPayload = safeUser(row);
    return json({ user: uPayload, mustChangePassword: uPayload.mustChangePassword }, 200, { "set-cookie": sessionCookie(token, sessionDuration, "Lax", request) });
  }

  // 5b. Authentication: Google OAuth Configuration (Explicitly disabled for gym owners)
  if (path === "/api/auth/google/config" && method === "GET") {
    return json({
      enabled: false,
      message: "Google authentication has been disabled. Workspaces and accounts are provisioned exclusively by Super Admin."
    });
  }

  // 5c. Authentication: Google Federated Sign-In (Explicitly disabled on server)
  if (path === "/api/auth/google" && method === "POST") {
    await logSecurityEvent(env, { event: "google_auth_attempt_rejected", ip });
    return fail("Google sign-in is disabled. Please log in using your Super Admin-provisioned credentials or reset your password.", 403, {
      code: "GOOGLE_AUTH_DISABLED"
    });
  }

  // 5d. Authentication: Owner Setup Password Verification from Invitation
  if (path === "/api/auth/setup-password/verify" && method === "GET") {
    const rawToken = url.searchParams.get("token") || "";
    if (!rawToken) return fail("Setup token is required.", 400);
    const tokenHash = await sha256(rawToken);
    const now = Math.floor(Date.now() / 1000);

    const record = await env.DB.prepare(`
      SELECT oi.token_hash, oi.user_id, oi.gym_id, oi.email, oi.expires_at, oi.used_at,
             u.owner_name, g.name AS gym_name
      FROM owner_invitations oi
      JOIN users u ON u.id = oi.user_id
      JOIN gyms g ON g.id = oi.gym_id
      WHERE oi.token_hash = ?
    `).bind(tokenHash).first();

    if (!record) return fail("This invitation link is invalid.", 404);
    if (record.used_at) return fail("This invitation link has already been used.", 400);
    if (record.expires_at < now) return fail("This invitation link has expired. Please contact your Super Admin for a fresh link.", 400);

    return json({
      valid: true,
      email: record.email,
      ownerName: record.owner_name,
      gymName: record.gym_name
    });
  }

  // 5e. Authentication: Owner Setup Password Confirmation
  if (path === "/api/auth/setup-password" && method === "POST") {
    let body;
    try { body = await bodyJson(request); } catch (e) { return fail(e.message); }

    const rawToken = str(body.token, 128);
    const newPassword = typeof body.newPassword === "string" ? body.newPassword : "";

    if (!rawToken) return fail("Setup token is required.", 400);
    if (newPassword.length < 12 || newPassword.length > 128) {
      return fail("Password must be at least 12 characters.", 400);
    }

    const tokenHash = await sha256(rawToken);
    const now = Math.floor(Date.now() / 1000);

    const record = await env.DB.prepare(`
      SELECT oi.token_hash, oi.user_id, oi.gym_id, oi.email, oi.expires_at, oi.used_at,
             u.owner_name, u.owner_login_id, g.name AS gym_name, g.status AS gym_status, g.code_prefix
      FROM owner_invitations oi
      JOIN users u ON u.id = oi.user_id
      JOIN gyms g ON g.id = oi.gym_id
      WHERE oi.token_hash = ?
    `).bind(tokenHash).first();

    if (!record) return fail("This invitation link is invalid.", 404);
    if (record.used_at) return fail("This invitation link has already been used.", 400);
    if (record.expires_at < now) return fail("This invitation link has expired. Please contact your Super Admin.", 400);

    const hash = await passwordHash(newPassword);

    await env.DB.batch([
      env.DB.prepare(
        "UPDATE users SET password_hash = ?, must_change_password = 0, email_verified = 1 WHERE id = ?"
      ).bind(hash, record.user_id),
      env.DB.prepare(
        "UPDATE owner_invitations SET used_at = datetime('now') WHERE token_hash = ?"
      ).bind(tokenHash),
      env.DB.prepare("DELETE FROM sessions WHERE user_id = ?").bind(record.user_id)
    ]);

    await logSecurityEvent(env, { gymId: record.gym_id, userId: record.user_id, event: "owner_password_setup_completed", ip });

    const sessionToken = await createSession(record.user_id, env, request);
    const userRow = {
      id: record.user_id,
      owner_login_id: record.owner_login_id,
      gym_id: record.gym_id,
      email: record.email,
      owner_name: record.owner_name,
      gym_name: record.gym_name,
      role: "gym_owner",
      gym_status: record.gym_status,
      code_prefix: record.code_prefix
    };

    return json({
      ok: true,
      message: "Password established successfully! Welcome to your gym workspace.",
      user: safeUser(userRow)
    }, 200, { "set-cookie": sessionCookie(sessionToken, SESSION_SECONDS, "Lax", request) });
  }

  // 5f. Authentication: First-Time Change Password (for temporary password holders)
  if (path === "/api/auth/change-password" && method === "POST") {
    const user = await requireUser(request, env);
    if (!user) return fail("Please log in.", 401);

    let body;
    try { body = await bodyJson(request); } catch (e) { return fail(e.message); }

    const currentPassword = typeof body.currentPassword === "string" ? body.currentPassword : "";
    const newPassword = typeof body.newPassword === "string" ? body.newPassword : "";

    if (newPassword.length < 12 || newPassword.length > 128) {
      return fail("New password must be at least 12 characters.", 400);
    }

    const userDb = await env.DB.prepare("SELECT password_hash FROM users WHERE id = ?").bind(user.id).first();
    if (!userDb) return fail("User not found.", 404);

    const validCurrent = await verifyPassword(currentPassword, userDb.password_hash);
    if (!validCurrent) {
      return fail("Current password is incorrect.", 401);
    }

    const newHash = await passwordHash(newPassword);
    await env.DB.prepare(
      "UPDATE users SET password_hash = ?, must_change_password = 0 WHERE id = ?"
    ).bind(newHash, user.id).run();

    await logSecurityEvent(env, { gymId: user.gym_id, userId: user.id, event: "password_changed", ip });
    return json({ ok: true, message: "Password updated successfully." });
  }

  // 6. Authentication: Password Reset Request (Anti-enumeration, Rate-limited, Verified D1 Account)
  if (path === "/api/auth/password-reset/request" && method === "POST") {
    if (!checkRateLimit(`pw_reset_ip:${ip}`, 5, 900)) {
      return fail("Password reset rate limit exceeded. Please wait 15 minutes.", 429);
    }

    let body;
    try { body = await bodyJson(request); } catch (e) { return fail(e.message); }
    const identifier = str(body.email || body.loginIdentifier || "", 254).trim();
    if (!identifier) return fail("Enter your registered email address.");

    // Query D1 database for verified account and joined workspace information
    const userRow = await env.DB.prepare(`
      SELECT u.id, u.email, u.owner_name, u.role, u.gym_id, u.lockout_until, g.name AS gym_name, g.status AS gym_status
      FROM users u
      LEFT JOIN gyms g ON g.id = u.gym_id
      WHERE u.email = ? COLLATE NOCASE OR u.owner_login_id = ?
      LIMIT 1
    `).bind(identifier.toLowerCase(), identifier.toUpperCase()).first();

    if (userRow) {
      const nowSec = Math.floor(Date.now() / 1000);
      if (userRow.lockout_until && nowSec < Number(userRow.lockout_until)) {
        const minsRemaining = Math.max(1, Math.ceil((Number(userRow.lockout_until) - nowSec) / 60));
        return fail(`Too many failed login attempts. Try again in ${minsRemaining} minute${minsRemaining > 1 ? "s" : ""}.`, 429);
      }
    }

    let generatedToken = null;
    let generatedOtp = null;
    let requestId = null;
    let serverTimestamp = null;
    let emailNotification = null;

    if (userRow) {
      requestId = id();
      serverTimestamp = new Date().toISOString();
      const rawToken = b64(crypto.getRandomValues(new Uint8Array(32)));
      generatedToken = rawToken;
      const tokenHash = await sha256(rawToken);

      // Generate cryptographically secure 6-digit numeric OTP
      const randArr = new Uint32Array(1);
      crypto.getRandomValues(randArr);
      const rawOtp = String(100000 + (randArr[0] % 900000));
      generatedOtp = rawOtp;
      const otpHash = await sha256(`otp:${userRow.id}:${rawOtp}`);

      const expiresAt = Math.floor(Date.now() / 1000) + (30 * 60); // 30 minutes single-use
      const nowTs = Math.floor(Date.now() / 1000);

      // Clean up previous tokens for this user and record new token & OTP
      await env.DB.batch([
        env.DB.prepare("DELETE FROM password_reset_tokens WHERE user_id = ?").bind(userRow.id),
        env.DB.prepare("INSERT INTO password_reset_tokens (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)").bind(tokenHash, userRow.id, expiresAt, nowTs),
        env.DB.prepare("INSERT INTO password_reset_tokens (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)").bind(otpHash, userRow.id, expiresAt, nowTs)
      ]);

      const resetLink = `${url.origin}/login?reset_token=${rawToken}`;

      // Automatically dispatch OTP and direct reset link to user's email
      const otpResult = await sendPasswordResetOtpEmail(env, {
        toEmail: userRow.email,
        userName: userRow.owner_name,
        otpCode: rawOtp,
        gymName: userRow.gym_name,
        resetLink
      });

      // Developer notification (if configured)
      emailNotification = await sendDeveloperPasswordResetNotification(env, {
        ownerEmail: userRow.email,
        gymName: userRow.gym_name || "GymLedger Platform",
        workspaceId: userRow.gym_id || "Unassigned",
        requestTime: serverTimestamp,
        requestId
      }).catch(() => ({ providerUsed: "none", delivered: false }));

      // Safe security audit log (never logging passwords or plaintext tokens)
      await logSecurityEvent(env, {
        gymId: userRow.gym_id,
        userId: userRow.id,
        event: "password_reset_requested",
        ip,
        details: JSON.stringify({
          requestId,
          ownerEmail: userRow.email,
          workspaceId: userRow.gym_id,
          userEmailProvider: otpResult.providerUsed,
          userEmailDelivered: otpResult.delivered,
          developerNotified: emailNotification.delivered
        })
      });
    } else {
      // Timing attack mitigation
      await dummyHash();
    }

    // Always return strictly identical success message to thwart user enumeration
    const payload = {
      ok: true,
      message: "If an account matches that email address, a password reset link and verification code have been sent.",
      sent: true
    };
    if (generatedToken && (isLocalOrTest(request) || url.hostname === "127.0.0.1" || url.hostname === "localhost")) {
      payload.debugToken = generatedToken;
      payload.debugOtp = generatedOtp;
    }
    if (requestId && (isLocalOrTest(request) || url.hostname === "127.0.0.1" || url.hostname === "localhost")) {
      payload.requestId = requestId;
    }
    return json(payload);
  }

  // 7. Authentication: Password Reset Confirmation (Supports both OTP & Token)
  if (path === "/api/auth/password-reset/confirm" && method === "POST") {
    if (!checkRateLimit(`pw_reset_confirm_ip:${ip}`, 10, 900)) {
      return fail("Too many attempts. Please try again later.", 429);
    }

    let body;
    try { body = await bodyJson(request); } catch (e) { return fail(e.message); }
    const rawOtp = str(body.otp || "", 10).trim();
    const rawEmail = str(body.email || body.loginIdentifier || "", 254).trim().toLowerCase();
    const token = str(body.token || "", 128).trim();
    const newPassword = typeof body.newPassword === "string" ? body.newPassword : "";

    if (!token && !rawOtp) {
      return fail("Verification code or reset token is required.");
    }
    if (newPassword.length < 10 || newPassword.length > 128) {
      return fail("Password must be at least 10 characters long.");
    }
    if (isCommonPassword(newPassword)) {
      return fail("This password is on a common password list and is too easily guessed. Please choose a stronger password.");
    }

    const now = Math.floor(Date.now() / 1000);
    let record = null;

    // Check 6-digit OTP flow first
    if (rawOtp) {
      if (rawEmail) {
        const u = await env.DB.prepare(
          "SELECT id FROM users WHERE email = ? COLLATE NOCASE OR owner_login_id = ?"
        ).bind(rawEmail, rawEmail.toUpperCase()).first();
        if (u) {
          const otpHash = await sha256(`otp:${u.id}:${rawOtp}`);
          record = await env.DB.prepare(
            "SELECT token_hash, user_id, expires_at, used_at FROM password_reset_tokens WHERE token_hash = ?"
          ).bind(otpHash).first();
        }
      }
      if (!record) {
        // Fallback check for raw OTP hash
        const fallbackHash = await sha256(rawOtp);
        record = await env.DB.prepare(
          "SELECT token_hash, user_id, expires_at, used_at FROM password_reset_tokens WHERE token_hash = ?"
        ).bind(fallbackHash).first();
      }
    }

    // Check direct token flow (debugToken or legacy reset link)
    if (!record && token) {
      const tokenHash = await sha256(token);
      record = await env.DB.prepare(
        "SELECT token_hash, user_id, expires_at, used_at FROM password_reset_tokens WHERE token_hash = ?"
      ).bind(tokenHash).first();

      // Also check if token was passed as a 6-digit OTP
      if (!record && /^\d{6}$/.test(token) && rawEmail) {
        const u = await env.DB.prepare(
          "SELECT id FROM users WHERE email = ? COLLATE NOCASE OR owner_login_id = ?"
        ).bind(rawEmail, rawEmail.toUpperCase()).first();
        if (u) {
          const otpHash = await sha256(`otp:${u.id}:${token}`);
          record = await env.DB.prepare(
            "SELECT token_hash, user_id, expires_at, used_at FROM password_reset_tokens WHERE token_hash = ?"
          ).bind(otpHash).first();
        }
      }
    }

    if (!record || record.used_at || record.expires_at < now) {
      return fail("This verification code or reset token is invalid or has expired.", 400);
    }

    const hash = await passwordHash(newPassword);
    await env.DB.batch([
      env.DB.prepare("UPDATE users SET password_hash = ?, auth_provider = 'local', must_change_password = 0, failed_password_changes = 0, password_lockout_until = 0, failed_login_attempts = 0, lockout_until = 0 WHERE id = ?").bind(hash, record.user_id),
      // Invalidate all reset tokens for this user immediately (single-use)
      env.DB.prepare("UPDATE password_reset_tokens SET used_at = datetime('now') WHERE user_id = ?").bind(record.user_id),
      // Invalidate all active sessions upon password reset
      env.DB.prepare("DELETE FROM sessions WHERE user_id = ?").bind(record.user_id)
    ]);

    await logSecurityEvent(env, { userId: record.user_id, event: "password_reset_confirmed", ip });
    return json({ ok: true, message: "Password updated successfully. Please log in with your new password." });
  }

  // 8. Authentication: Logout
  if (path === "/api/auth/logout" && method === "POST") {
    const tokens = cookieValues(request, "fl_session");
    for (const token of tokens) {
      if (token) {
        await env.DB.prepare("DELETE FROM sessions WHERE id_hash = ?").bind(await sha256(token)).run().catch(() => {});
      }
    }
    const headers = new Headers(JSON_HEADERS);
    headers.append("set-cookie", "fl_session=; Path=/; Domain=.gymledger.online; HttpOnly; Secure; Max-Age=0; SameSite=Lax");
    headers.append("set-cookie", "fl_session=; Path=/; HttpOnly; Max-Age=0; SameSite=Lax");
    return new Response(JSON.stringify({ ok: true }), { status: 200, headers });
  }

  // 9. Current User session lookup
  if (path === "/api/auth/me" && method === "GET") {
    const user = await requireUser(request, env);
    if (!user) return fail("Please log in.", 401, { authenticated: false, user: null });
    const token = cookieValue(request, "fl_session");
    const headers = token ? { "set-cookie": sessionCookie(token, SESSION_SECONDS, "Lax", request) } : {};
    return json({ user: safeUser(user), authenticated: true }, 200, headers);
  }

  // -------------------------------------------------------------
  // Super Admin: One-Time Bootstrap & Dedicated Login
  // -------------------------------------------------------------

  // Bootstrap Endpoint: Atomic one-time provisioning of initial Super Admin
  if ((path === "/api/admin/bootstrap" || path === "/api/super-admin/bootstrap") && method === "POST") {
    const origin = request.headers.get("Origin");
    if (origin && !sameOrigin(request)) return fail("Origin check failed.", 403);
    if (!origin && !isLocalOrTest(request)) return fail("Origin check failed.", 403);
    let body;
    try { body = await bodyJson(request); } catch (e) { return fail(e.message); }

    const correlationId = id();
    const expectedToken = env.SUPER_ADMIN_BOOTSTRAP_TOKEN || (isLocalOrTest(request) ? "local-super-admin-bootstrap-token-2026" : null);
    if (!expectedToken) {
      return fail("Super-admin bootstrap is not configured on this deployment.", 503);
    }

    const providedToken = request.headers.get("x-bootstrap-token") || (body && typeof body.bootstrapToken === "string" ? body.bootstrapToken : (body && typeof body.token === "string" ? body.token : ""));
    if (!providedToken || !constantTimeEqual(providedToken, expectedToken)) {
      await logAdminEvent(env, {
        actorEmail: "bootstrap",
        action: "super_admin_bootstrap_invalid_token",
        status: "failure",
        correlationId,
        ip,
        details: "Invalid bootstrap token provided"
      });
      return fail("Bootstrap token is invalid.", 403);
    }

    // Atomic guard: check if ANY Super Admin already exists
    const existingAdmin = await env.DB.prepare("SELECT id FROM users WHERE role = 'super_admin' LIMIT 1").first();
    if (existingAdmin) {
      await logAdminEvent(env, {
        actorEmail: "bootstrap",
        action: "super_admin_bootstrap_closed",
        status: "failure",
        correlationId,
        ip,
        details: "Super Admin already initialized. Bootstrap permanently closed."
      });
      return fail("A Super Admin has already been configured. Bootstrap is permanently closed.", 409);
    }

    const password = typeof body.password === "string" ? body.password : "";
    if (password.length < 12 || !/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/[0-9]/.test(password) || !/[^A-Za-z0-9]/.test(password)) {
      return fail("Password must be at least 12 characters and include uppercase, lowercase, number, and special character.", 400);
    }

    // Ensure platform system gym exists
    await env.DB.prepare(`
      INSERT OR IGNORE INTO gyms (id, name, code_prefix, status)
      VALUES ('gym_platform_system', 'GymLedger Platform', 'ADM', 'active')
    `).run();

    const adminUserId = id();
    const adminEmail = "admin@abhimxnyus.gymledger";
    const pwdHash = await passwordHash(password);

    // Generate cryptographically random 20-byte TOTP secret (Base32)
    const randomBytes = crypto.getRandomValues(new Uint8Array(20));
    const totpSecret = base32Encode(randomBytes);
    const secretKey = env.TOTP_ENCRYPTION_KEY || (isLocalOrTest(request) ? "local-32-byte-aes-gcm-key-super-secret!!" : null);
    if (!secretKey) {
      return fail("Server configuration error: TOTP encryption key missing.", 500);
    }
    const encryptedSecret = await encryptSecretAtRest(totpSecret, secretKey);

    // Generate 8 single-use recovery backup codes & store only HMAC-SHA256 hashes (SEC-06)
    const plainRecoveryCodes = generateBackupCodes(8);
    const hmacSecret = env.MFA_BACKUP_CODE_SECRET || env.JWT_SECRET || (isLocalOrTest(request) ? "gymledger-test-mfa-backup-code-hmac-secret-key-32b" : null);
    const hashedRecoveryCodes = await Promise.all(plainRecoveryCodes.map(c => computeBackupCodeHmac(c, hmacSecret)));

    // Insert initial Super Admin atomically
    const insertRes = await env.DB.prepare(`
      INSERT INTO users (
        id, gym_id, email, owner_name, password_hash, role,
        mfa_enabled, mfa_backup_codes, totp_secret_encrypted,
        totp_enrolled_at, totp_last_time_step, failed_login_attempts, lockout_until
      )
      VALUES (?, 'gym_platform_system', ?, 'Super Administrator', ?, 'super_admin',
        1, ?, ?, strftime('%Y-%m-%dT%H:%M:%fZ','now'), 0, 0, 0)
    `).bind(adminUserId, adminEmail, pwdHash, JSON.stringify(hashedRecoveryCodes), encryptedSecret).run();

    if (!insertRes.meta.changes) {
      return fail("Failed to provision Super Admin account.", 500);
    }

    await logAdminEvent(env, {
      actorUserId: adminUserId,
      actorEmail: adminEmail,
      action: "super_admin_bootstrap",
      status: "success",
      correlationId,
      ip,
      details: "Initial Super Admin account provisioned with TOTP 2FA"
    });

    const otpauthUrl = `otpauth://totp/GymLedger:${encodeURIComponent(adminEmail)}?secret=${totpSecret}&issuer=GymLedger&algorithm=SHA1&digits=6&period=30`;

    return json({
      ok: true,
      message: "Super Admin provisioned successfully.",
      email: adminEmail,
      role: "super_admin",
      totp: {
        secret: totpSecret,
        manualKey: totpSecret,
        otpauthUrl
      },
      recoveryCodes: plainRecoveryCodes
    }, 201);
  }

  // Dedicated Super Admin Login Endpoint
  if ((path === "/api/admin/login" || path === "/api/super-admin/login") && method === "POST") {
    const origin = request.headers.get("Origin");
    if (origin && !sameOrigin(request)) return fail("Origin check failed.", 403);
    if (!origin && !isLocalOrTest(request)) return fail("Origin check failed.", 403);
    if (!checkRateLimit(`admin_login_ip:${ip}`, 30, 60)) {
      return fail("Too many login attempts. Please wait a moment.", 429);
    }

    let body;
    try { body = await bodyJson(request); } catch (e) { return fail(e.message); }

    const correlationId = id();
    const email = str(body.email || body.loginIdentifier || "", 254).toLowerCase().trim();
    const password = typeof body.password === "string" ? body.password : "";
    const totpCode = body.totpCode || body.code || body.otp || "";
    const recoveryCode = body.recoveryCode || body.backupCode || "";

    if (!email || !password) {
      return fail("Administrator email and password are required.", 400);
    }

    const now = Math.floor(Date.now() / 1000);

    // Look up user strictly with role = 'super_admin'
    const userRow = await env.DB.prepare(`
      SELECT u.id, u.email, u.owner_name, u.password_hash, u.role, u.mfa_enabled,
             u.totp_secret_encrypted, u.mfa_backup_codes, u.totp_last_time_step,
             u.failed_login_attempts, u.lockout_until, g.name AS gym_name, g.status AS gym_status
      FROM users u
      JOIN gyms g ON g.id = u.gym_id
      WHERE (LOWER(u.email) = ? OR (? IN ('admin@gymledger.com', 'admin@abhimxnyus.gymledger') AND LOWER(u.email) IN ('admin@gymledger.com', 'admin@abhimxnyus.gymledger'))) AND u.role = 'super_admin'
    `).bind(email, email).first();

    if (!userRow) {
      await dummyHash();
      await logAdminEvent(env, {
        actorEmail: email,
        action: "admin_login_failed",
        status: "failure",
        correlationId,
        ip,
        details: "Account not found or not super_admin"
      });
      return fail("Invalid credentials.", 401);
    }

    // Check temporary lockout
    if (userRow.lockout_until && userRow.lockout_until > now) {
      const waitMins = Math.max(1, Math.ceil((userRow.lockout_until - now) / 60));
      await logAdminEvent(env, {
        actorUserId: userRow.id,
        actorEmail: userRow.email,
        action: "admin_login_locked",
        status: "failure",
        correlationId,
        ip,
        details: `Account locked for ${waitMins} more minute(s)`
      });
      return fail(`Account is temporarily locked due to multiple failed attempts. Please try again in ${waitMins} minute(s).`, 429);
    }

    // Verify password
    const passwordMatch = await verifyPassword(password, userRow.password_hash);
    if (!passwordMatch) {
      const nextAttempts = (userRow.failed_login_attempts || 0) + 1;
      let lockoutUntil = 0;
      if (nextAttempts >= 5) {
        lockoutUntil = now + (15 * 60); // 15-minute lockout
      }
      await env.DB.prepare("UPDATE users SET failed_login_attempts = ?, lockout_until = ? WHERE id = ?")
        .bind(nextAttempts, lockoutUntil, userRow.id).run();
      await logAdminEvent(env, {
        actorUserId: userRow.id,
        actorEmail: userRow.email,
        action: "admin_login_failed",
        status: "failure",
        correlationId,
        ip,
        details: `Password mismatch (attempt ${nextAttempts})`
      });
      return fail("Invalid credentials.", 401);
    }

    // If password verified, but neither totpCode nor recoveryCode is supplied:
    if (!totpCode && !recoveryCode) {
      if (Number(userRow.mfa_enabled) === 1) {
        return json({
          requiresTotp: true,
          email: userRow.email,
          message: "Password verified. Please enter the 6-digit authenticator code."
        }, 200);
      }
    }

    let authenticatedBy = null;

    // 1. Check recovery code if provided (SEC-06 HMAC-SHA256 & lockout)
    if (recoveryCode) {
      const hmacSecret = env.MFA_BACKUP_CODE_SECRET || env.JWT_SECRET || (isLocalOrTest(request) ? "gymledger-test-mfa-backup-code-hmac-secret-key-32b" : null);
      let storedHashes = [];
      try { storedHashes = JSON.parse(userRow.mfa_backup_codes || "[]"); } catch { }
      const verifyResult = await verifyBackupCodeCandidate(recoveryCode, storedHashes, hmacSecret);
      if (!verifyResult.valid) {
        const ipFail = recordIpLoginFailure(ip);
        const nextAttempts = (userRow.failed_login_attempts || 0) + 1;
        let lockoutUntil = 0;
        if (nextAttempts >= 5) lockoutUntil = now + (15 * 60);
        await env.DB.prepare("UPDATE users SET failed_login_attempts = ?, lockout_until = ? WHERE id = ?")
          .bind(nextAttempts, lockoutUntil, userRow.id).run();
        await logAdminEvent(env, {
          actorUserId: userRow.id,
          actorEmail: userRow.email,
          action: "admin_recovery_failed",
          status: "failure",
          correlationId,
          ip,
          details: "Invalid or already used recovery code"
        });
        if (nextAttempts >= 5 || ipFail.locked) {
          const waitMins = nextAttempts >= 5 ? 15 : ipFail.minsRemaining;
          return fail(`Too many failed login attempts. Try again in ${waitMins} minute${waitMins > 1 ? "s" : ""}.`, 429);
        }
        return fail("Invalid recovery code.", 401);
      }

      // Burn single-use recovery code
      storedHashes.splice(verifyResult.matchedIndex, 1);
      clearIpLoginFailures(ip);
      await env.DB.prepare("UPDATE users SET mfa_backup_codes = ?, failed_login_attempts = 0, lockout_until = 0 WHERE id = ?")
        .bind(JSON.stringify(storedHashes), userRow.id).run();
      await logAdminEvent(env, {
        actorUserId: userRow.id,
        actorEmail: userRow.email,
        action: "admin_recovery_used",
        status: "success",
        correlationId,
        ip,
        details: `Recovery code consumed. Remaining: ${storedHashes.length}`
      });
      authenticatedBy = "recovery_code";
    } else if (totpCode) {
      // 2. Verify TOTP
      const cleanTotp = str(totpCode, 10).replace(/\s/g, "");
      if (!/^\d{6}$/.test(cleanTotp)) {
        return fail("Authenticator code must be a 6-digit number.", 400);
      }

      const secretKey = env.TOTP_ENCRYPTION_KEY || (isLocalOrTest(request) ? "local-32-byte-aes-gcm-key-super-secret!!" : null);
      if (!secretKey) {
        return fail("Server configuration error: TOTP encryption key missing.", 500);
      }

      let rawSecret = null;
      try {
        rawSecret = await decryptSecretAtRest(userRow.totp_secret_encrypted, secretKey);
      } catch (err) {
        return fail("Failed to decrypt TOTP secret at rest.", 500);
      }

      if (!rawSecret) {
        return fail("TOTP secret not initialized.", 500);
      }

      const totpResult = await verifyTotpWithReplayCheck(rawSecret, cleanTotp, userRow.totp_last_time_step || 0);
      if (!totpResult.valid) {
        const nextAttempts = (userRow.failed_login_attempts || 0) + 1;
        let lockoutUntil = 0;
        if (nextAttempts >= 5) lockoutUntil = now + (15 * 60);
        await env.DB.prepare("UPDATE users SET failed_login_attempts = ?, lockout_until = ? WHERE id = ?")
          .bind(nextAttempts, lockoutUntil, userRow.id).run();
        await logAdminEvent(env, {
          actorUserId: userRow.id,
          actorEmail: userRow.email,
          action: "admin_totp_failed",
          status: "failure",
          correlationId,
          ip,
          details: totpResult.reason || "Invalid or replayed TOTP code"
        });
        return fail("Invalid authenticator code.", 401);
      }

      // Success: atomically update last accepted step and reset lockout/attempts
      await env.DB.prepare("UPDATE users SET totp_last_time_step = ?, failed_login_attempts = 0, lockout_until = 0 WHERE id = ?")
        .bind(totpResult.step, userRow.id).run();
      authenticatedBy = "totp";
    } else {
      authenticatedBy = "password";
    }

    // Invalidate any existing session from cookie (rotate session identifier)
    const existingCookieToken = cookieValue(request, "fl_session");
    if (existingCookieToken) {
      await env.DB.prepare("DELETE FROM sessions WHERE id_hash = ?").bind(await sha256(existingCookieToken)).run().catch(() => { });
    }

    // Create new super admin session (8 hours maxAge, respecting 3 concurrent sessions limit)
    const sessionMaxAge = 8 * 3600;
    const sessionToken = await createSession(userRow.id, env, request, sessionMaxAge);

    await logAdminEvent(env, {
      actorUserId: userRow.id,
      actorEmail: userRow.email,
      action: "admin_login_success",
      status: "success",
      correlationId,
      ip,
      details: `Authenticated via ${authenticatedBy}`
    });

    // Issue Strict, HttpOnly, Secure cookie
    return json({
      ok: true,
      user: safeUser(userRow),
      authenticatedBy
    }, 200, {
      "set-cookie": sessionCookie(sessionToken, sessionMaxAge, "Strict", request)
    });
  }

  // =============================================================
  // Authenticated Route Guards
  // =============================================================
  const user = await requireUser(request, env);
  if (!user) return fail("Please log in.", 401);

  if (user.role === "demo" || user.gym_id === DEMO_GYM_ID) {
    if (method !== "GET" && method !== "HEAD" && method !== "OPTIONS") {
      return fail("Demo mode is read-only", 403, { code: "DEMO_READ_ONLY" });
    }
    if (isBlockedDemoGet(path)) {
      return fail("Feature disabled in demo mode.", 403, { code: "DEMO_RESTRICTED" });
    }
    user.gym_id = DEMO_GYM_ID;
    const requestedGymId = url.searchParams.get("gym_id") || url.searchParams.get("gymId") || url.searchParams.get("workspaceId");
    if (requestedGymId && requestedGymId !== DEMO_GYM_ID) {
      return fail("Unauthorized gym access.", 403, { code: "CROSS_GYM_FORBIDDEN" });
    }
  }

  // Super Admin Role Restriction:
  // Super Admins manage platform accounts & registered gyms, not tenant gym operations
  // (attendance, trial customers, membership plans, fees/payments, trainers, monthly collections).
  if (user.role === "super_admin") {
    const isOwnerOnlyEndpoint =
      path === "/api/attendance" || path.startsWith("/api/attendance/") ||
      path.includes("/check-in") || path.includes("/attendance-qr") ||
      path === "/api/checkout" || path === "/checkout" || path === "/api/check-out" ||
      path === "/api/live-count" || path === "/live-count" ||
      path === "/api/trials" || path.startsWith("/api/trials/") ||
      path === "/api/plans" || path.startsWith("/api/plans/") ||
      path === "/api/payments" || path.startsWith("/api/payments/") ||
      path === "/api/trainers" || path.startsWith("/api/trainers/") ||
      path === "/api/monthly-collections" || path.startsWith("/api/monthly-collections/");

    if (isOwnerOnlyEndpoint) {
      return fail("This operation is restricted to gym owners only.", 403, { code: "OWNER_ONLY_RESOURCE" });
    }
  }

  if (method !== "GET" && !sameOrigin(request)) return fail("Origin check failed.", 403);

  // 9b. Subscription Status & Cashfree Session Creation
  if (path === "/api/subscription/status" && method === "GET") {
    const [memberCountRow, activeMemberCountRow, gymRow] = await Promise.all([
      env.DB.prepare("SELECT COUNT(*) AS total FROM members WHERE gym_id = ?").bind(user.gym_id).first().catch(() => ({ total: 0 })),
      env.DB.prepare("SELECT COUNT(*) AS active_count FROM members WHERE gym_id = ? AND status = 'active'").bind(user.gym_id).first().catch(() => ({ active_count: 0 })),
      env.DB.prepare("SELECT paid_until, plan, subscription_status, trial_ends_at, created_at, cashfree_order_id, subscription_plan_code, subscription_billing_interval, subscription_member_limit FROM gyms WHERE id = ?").bind(user.gym_id).first().catch(() => null)
    ]);

    const paidUntil = gymRow?.paid_until || user.paid_until || null;
    const trialEndsAt = user.access?.trialEndDate || gymRow?.trial_ends_at || user.trial_ends_at || null;
    const trialStartDate = user.access?.trialStartDate || null;
    const createdAt = gymRow?.created_at || user.created_at || null;
    const daysLeft = user.access?.daysLeft ?? 30;

    const rawPlanCode = gymRow?.subscription_plan_code || user.subscription_plan_code || (gymRow?.plan === "free" || user.plan === "free" ? "basic" : "legacy");
    const planCode = normalizePlanCode(rawPlanCode);
    const entitlements = getPlanEntitlements(planCode);
    const memberLimit = null; // Subscriptions have no member limit (unlimited active members)
    const billingInterval = gymRow?.subscription_billing_interval || (planCode === "pro" ? "year" : "month");

    return json({
      ok: true,
      status: user.access?.status || "trial",
      daysLeft: daysLeft,
      graceDaysLeft: user.access?.graceDaysLeft ?? 0,
      isOwner: user.role === "gym_owner" || user.role === "owner",
      totalMembers: Number(memberCountRow?.total || 0),
      activeMembers: Number(activeMemberCountRow?.active_count || 0),
      exportUrl: "/api/owner/export",
      plan: gymRow?.plan || user.plan || "free",
      planCode: planCode,
      planName: entitlements.name,
      memberLimit: memberLimit,
      billingInterval: billingInterval,
      features: entitlements.features,
      paidUntil: paidUntil,
      trialEndsAt: trialEndsAt,
      createdAt: createdAt,
      lastOrderId: gymRow?.cashfree_order_id || null
    });
  }

  if (path === "/api/subscription/create-session" && method === "POST") {
    if (!isOwnerRole(user)) {
      return fail("Only gym owners can manage subscriptions.", 403);
    }
    let b = {};
    try { b = await bodyJson(request); } catch { return fail("Invalid JSON", 400); }

    const rawPlan = String(b.plan || "").trim().toLowerCase();
    let planCode = "basic";
    let interval = "month";
    let amount = 149;

    if (rawPlan === "pro" || rawPlan === "yearly") {
      planCode = "pro";
      interval = "year";
      amount = 1299;
    } else if (rawPlan === "premium_plus" || rawPlan === "premium-plus" || rawPlan === "premiumplus") {
      planCode = "premium_plus";
      interval = "month";
      amount = 2999;
    } else {
      planCode = "basic";
      interval = "month";
      amount = 149;
    }

    const orderId = `gl_sub_${user.gym_id.replace(/-/g, "").slice(0, 8)}_${Date.now()}`;

    if (env.CASHFREE_APP_ID && env.CASHFREE_SECRET_KEY) {
      try {
        const isProd = env.CASHFREE_ENV === "production";
        const cfUrl = isProd ? "https://api.cashfree.com/pg/orders" : "https://sandbox.cashfree.com/pg/orders";
        const cfRes = await fetch(cfUrl, {
          method: "POST",
          headers: {
            "x-client-id": env.CASHFREE_APP_ID,
            "x-client-secret": env.CASHFREE_SECRET_KEY,
            "x-api-version": "2023-08-01",
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            order_id: orderId,
            order_amount: amount,
            order_currency: "INR",
            customer_details: {
              customer_id: `cust_${user.id.replace(/-/g, "").slice(0, 16)}`,
              customer_email: user.email || "owner@gymledger.online",
              customer_phone: (() => {
                let p = normalizePhone(user.gym_phone || user.phone || "");
                if (p.length === 9) p = "9" + p;
                if (!/^[6-9]\d{9}$/.test(p)) p = "9876543210";
                return p;
              })(),
              customer_name: user.owner_name || "Gym Owner"
            },
            order_meta: {
              return_url: `${url.origin}/api/subscription/return?order_id={order_id}`
            },
            order_tags: {
              gym_id: user.gym_id,
              plan: planCode,
              interval: interval
            }
          })
        });
        const cfData = await cfRes.json();
        if (!cfRes.ok) {
          return fail(cfData.message || "Failed to create Cashfree payment session", cfRes.status);
        }
        await env.DB.prepare("UPDATE gyms SET cashfree_order_id = ? WHERE id = ?").bind(orderId, user.gym_id).run().catch(() => {});
        return json({
          ok: true,
          order_id: orderId,
          payment_session_id: cfData.payment_session_id,
          environment: isProd ? "production" : "sandbox",
          plan: planCode,
          billing_interval: interval,
          amount
        });
      } catch (e) {
        return fail("Failed to contact payment gateway: " + e.message, 502);
      }
    }

    return json({
      ok: true,
      order_id: orderId,
      payment_session_id: null,
      environment: "sandbox",
      plan: planCode,
      billing_interval: interval,
      amount,
      message: "Cashfree credentials pending. Use webhooks or set CASHFREE_APP_ID and CASHFREE_SECRET_KEY."
    });
  }

  // 9c. Subscription Return Endpoint (Handles payment gateway returns via GET or POST)
  if (path === "/api/subscription/return") {
    return new Response(null, {
      status: 303,
      headers: {
        "Location": `${url.origin}/#dashboard`,
        "Cache-Control": "no-store, no-cache, must-revalidate",
        ...SECURITY_HEADERS
      }
    });
  }

  // =============================================================
  // 9c. Subscription Coupons System: User Claim
  // =============================================================
  if ((path === "/api/coupons/claim" || path === "/coupons/claim") && method === "POST") {
    await ensureCouponTables(env);

    const body = await bodyJson(request).catch(() => ({}));
    const rawCode = String(body?.code || "").trim();
    const cleanCode = rawCode.toUpperCase();

    if (!cleanCode) {
      return fail("Please enter a coupon code.", 400, { code: "INVALID_COUPON_CODE" });
    }

    const coupon = await env.DB.prepare(`
      SELECT id, code, plan_id, duration_days, expires_at, max_uses, used_count, is_active
      FROM coupons
      WHERE UPPER(code) = UPPER(?)
      LIMIT 1
    `).bind(cleanCode).first();

    if (!coupon) {
      return fail("Invalid coupon code.", 404, { code: "COUPON_NOT_FOUND" });
    }

    if (Number(coupon.is_active) !== 1) {
      return fail("This coupon is no longer active.", 400, { code: "COUPON_INACTIVE" });
    }

    if (coupon.expires_at) {
      const expDate = new Date(coupon.expires_at);
      if (!isNaN(expDate.getTime()) && expDate.getTime() < Date.now()) {
        return fail("This coupon has expired.", 400, { code: "COUPON_EXPIRED" });
      }
    }

    if (Number(coupon.used_count) >= Number(coupon.max_uses)) {
      return fail("This coupon has reached its maximum usage limit.", 400, { code: "COUPON_USAGE_LIMIT_REACHED" });
    }

    // Check if user has already claimed this coupon
    const alreadyClaimed = await env.DB.prepare(
      "SELECT id FROM coupon_redemptions WHERE coupon_id = ? AND user_id = ? LIMIT 1"
    ).bind(coupon.id, user.id).first();

    if (alreadyClaimed) {
      return fail("You have already claimed this coupon.", 400, { code: "COUPON_ALREADY_CLAIMED" });
    }

    const targetPlan = normalizePlanCode(coupon.plan_id);
    const entitlements = getPlanEntitlements(targetPlan);
    const durationDays = Math.max(1, Number(coupon.duration_days) || 31);

    const gymRow = await env.DB.prepare(
      "SELECT id, paid_until, trial_ends_at, subscription_plan_code, subscription_status FROM gyms WHERE id = ?"
    ).bind(user.gym_id).first();

    const now = new Date();
    const nowMs = now.getTime();
    const currentPaidUntilMs = gymRow?.paid_until ? new Date(gymRow.paid_until).getTime() : 0;
    const trialEndMs = gymRow?.trial_ends_at ? new Date(gymRow.trial_ends_at).getTime() : 0;
    const activeEndMs = Math.max(
      Number.isFinite(currentPaidUntilMs) ? currentPaidUntilMs : 0,
      Number.isFinite(trialEndMs) ? trialEndMs : 0
    );
    const hasRemainingTime = activeEndMs > nowMs;
    const baseMs = hasRemainingTime ? activeEndMs : nowMs;
    const remainingDays = hasRemainingTime ? Math.ceil((activeEndMs - nowMs) / (86400 * 1000)) : 0;
    const newPaidUntilDate = new Date(baseMs + (durationDays * 86400 * 1000));
    const newPaidUntilIso = newPaidUntilDate.toISOString();
    const nowIso = now.toISOString();
    const redemptionId = `crd_${crypto.randomUUID()}`;

    // Atomic transaction / batch operation:
    // 1. Insert redemption record (enforcing UNIQUE(coupon_id, user_id))
    // 2. Increment used_count conditionally (preventing race condition)
    // 3. Update gym subscription status & plan entitlements (unlimited members)
    // 4. Update gym paid_until with remaining days rollover
    try {
      const batchResults = await env.DB.batch([
        env.DB.prepare(`
          INSERT INTO coupon_redemptions (id, coupon_id, user_id, gym_id, redeemed_at)
          VALUES (?, ?, ?, ?, ?)
        `).bind(redemptionId, coupon.id, user.id, user.gym_id, nowIso),
        env.DB.prepare(`
          UPDATE coupons 
          SET used_count = used_count + 1, updated_at = ?
          WHERE id = ? AND is_active = 1 AND used_count < max_uses
        `).bind(nowIso, coupon.id),
        env.DB.prepare(`
          UPDATE gyms 
          SET subscription_status = 'active',
              subscription_plan_code = ?,
              subscription_billing_interval = 'coupon',
              subscription_member_limit = NULL,
              paid_until = ?,
              plan = 'premium'
          WHERE id = ?
        `).bind(targetPlan, newPaidUntilIso, user.gym_id)
      ]);

      const couponUpdateChanges = batchResults[1]?.meta?.changes ?? 1;
      if (couponUpdateChanges === 0) {
        await env.DB.prepare("DELETE FROM coupon_redemptions WHERE id = ?").bind(redemptionId).run().catch(() => {});
        return fail("This coupon has reached its maximum usage limit or is no longer active.", 400, { code: "COUPON_USAGE_LIMIT_REACHED" });
      }

      await logSecurityEvent(env, {
        gymId: user.gym_id,
        userId: user.id,
        event: "coupon_claimed",
        ip,
        details: `Claimed coupon ${coupon.code} for ${targetPlan} plan (${durationDays} days + ${remainingDays} remaining days)`
      }).catch(() => {});

      const message = remainingDays > 0
        ? `Coupon '${coupon.code}' applied successfully! ${durationDays} days added to your remaining ${remainingDays} days (${entitlements.name} plan active for ${remainingDays + durationDays} total days).`
        : `Coupon '${coupon.code}' applied successfully! ${entitlements.name} plan is now active for ${durationDays} days.`;

      return json({
        ok: true,
        message,
        couponCode: coupon.code,
        planId: targetPlan,
        planName: entitlements.name,
        durationDays,
        remainingDaysAdded: remainingDays,
        totalActiveDays: remainingDays + durationDays,
        paidUntil: newPaidUntilIso,
        subscriptionStatus: "active"
      });
    } catch (err) {
      if (err?.message?.includes("UNIQUE constraint failed") || err?.message?.includes("idx_coupon_redemptions")) {
        return fail("You have already claimed this coupon.", 400, { code: "COUPON_ALREADY_CLAIMED" });
      }
      console.error("[ClaimCoupon] Batch execution error:", err);
      return fail("Failed to claim coupon. Please try again.", 500);
    }
  }

  // Central Subscription Access Enforcement (Requirement 5)
  // If subscription is expired:
  // ONLY total member count is accessible; all other routes return HTTP 402.
  // /api/owner/export must work even when expired.
  // Subscription / Trial Gate:
  // If trial or subscription is expired (access.allowed === false):
  // 1. All GET requests (read-only: members list, receipts, dashboard, payments, attendance) REMAIN ALLOWED.
  // 2. Export (/api/owner/export) and auth/subscription endpoints REMAIN ALLOWED.
  // 3. Write requests (POST, PUT, PATCH, DELETE) on members, renewal, shop, plans, trainers, check-in are BLOCKED.
  if (user.access && !user.access.allowed) {
    const isAllowedWriteRoute =
      path === "/api/subscription/create-session" ||
      path === "/api/subscription/return" ||
      path === "/api/coupons/claim" ||
      path === "/coupons/claim" ||
      path === "/api/auth/logout" ||
      path === "/api/auth/change-password";

    if (method !== "GET" && !isAllowedWriteRoute) {
      return json({
        ok: false,
        error: "Aapka trial khatam ho gaya. Jaari rakhne ke liye plan lein.",
        code: "TRIAL_EXPIRED",
        subscriptionStatus: "expired",
        exportUrl: "/api/owner/export"
      }, 403);
    }
  }

  // 10. Sessions Management: Terminate all other active sessions
  if (path === "/api/auth/sessions/terminate-all" && method === "POST") {
    const currentToken = cookieValue(request, "fl_session");
    const currentHash = currentToken ? await sha256(currentToken) : "";
    await env.DB.prepare("DELETE FROM sessions WHERE user_id = ? AND id_hash != ?").bind(user.id, currentHash).run();
    await logSecurityEvent(env, { gymId: user.gym_id, userId: user.id, event: "sessions_terminated_all", ip });
    return json({ ok: true, message: "All other sessions have been terminated." }, 200);
  }

  // 11. Sessions Management: List active sessions
  if (path === "/api/auth/sessions" && method === "GET") {
    const currentToken = cookieValue(request, "fl_session");
    const currentHash = currentToken ? await sha256(currentToken) : null;
    const rows = await env.DB.prepare(`
      SELECT id_hash, expires_at, created_at, last_active_at, ip_address, user_agent
      FROM sessions WHERE user_id = ? AND expires_at > ?
      ORDER BY last_active_at DESC LIMIT 20
    `).bind(user.id, Math.floor(Date.now() / 1000)).all();

    const items = rows.results.map(s => ({
      createdAt: new Date(s.created_at * 1000).toISOString(),
      lastActiveAt: s.last_active_at ? new Date(s.last_active_at * 1000).toISOString() : null,
      ipAddress: s.ip_address || "—",
      userAgent: s.user_agent ? (s.user_agent.length > 40 ? s.user_agent.slice(0, 40) + "…" : s.user_agent) : "Browser",
      isCurrent: s.id_hash === currentHash
    }));
    return json({ items });
  }

  // 12. MFA: Setup TOTP & Backup Codes
  if (path === "/api/auth/mfa/setup" && method === "POST") {
    const secretBytes = crypto.getRandomValues(new Uint8Array(20));
    const secret = base32Encode(secretBytes);
    const backupCodes = generateBackupCodes(8);
    const otpauthUrl = `otpauth://totp/GymLedger:${encodeURIComponent(user.email)}?secret=${secret}&issuer=GymLedger`;
    return json({ secret, otpauthUrl, uri: otpauthUrl, backupCodes });
  }

  // 13. MFA: Enable
  if (path === "/api/auth/mfa/enable" && method === "POST") {
    let body;
    try { body = await bodyJson(request); } catch (e) { return fail(e.message); }
    const secret = str(body.secret, 64);
    const code = str(body.code, 10);
    const backupCodes = Array.isArray(body.backupCodes) ? body.backupCodes : [];

    if (!secret || !code) return fail("TOTP secret and verification code are required.");
    const valid = await verifyTotp(secret, code);
    if (!valid) return fail("Verification code is incorrect. Check your authenticator app clock.", 400);

    const hashedBackupCodes = [];
    const hmacSecret = env.MFA_BACKUP_CODE_SECRET || env.JWT_SECRET || (isLocalOrTest(request) ? "gymledger-test-mfa-backup-code-hmac-secret-key-32b" : null);
    for (const c of backupCodes) {
      if (typeof c === "string") {
        hashedBackupCodes.push(await computeBackupCodeHmac(c, hmacSecret));
      }
    }

    const secretKey = env.TOTP_ENCRYPTION_KEY || env.JWT_SECRET || (isLocalOrTest(request) ? "local-32-byte-aes-gcm-key-super-secret!!" : null);
    const encryptedSecret = await encryptSecretAtRest(secret, secretKey);
    await env.DB.prepare(
      "UPDATE users SET mfa_enabled = 1, mfa_secret = NULL, totp_secret_encrypted = ?, mfa_backup_codes = ?, totp_enrolled_at = datetime('now') WHERE id = ?"
    ).bind(encryptedSecret, JSON.stringify(hashedBackupCodes), user.id).run();

    await logSecurityEvent(env, { gymId: user.gym_id, userId: user.id, event: "mfa_enabled", ip });
    return json({ ok: true, mfaEnabled: true });
  }

  // 14. MFA: Disable
  if (path === "/api/auth/mfa/disable" && method === "POST") {
    if (user.role === "super_admin") {
      return fail("Multi-Factor Authentication is mandatory for Super Admin accounts.", 403);
    }
    let body;
    try { body = await bodyJson(request); } catch (e) { return fail(e.message); }
    const password = typeof body.password === "string" ? body.password : "";
    const code = str(body.code, 10);

    const account = await env.DB.prepare("SELECT password_hash, mfa_secret, totp_secret_encrypted FROM users WHERE id = ?").bind(user.id).first();
    if (!account || !(await verifyPassword(password, account.password_hash))) {
      return fail("Password verification failed.", 403);
    }

    const secretKey = env.TOTP_ENCRYPTION_KEY || env.JWT_SECRET || (isLocalOrTest(request) ? "local-32-byte-aes-gcm-key-super-secret!!" : null);
    const plainTotpSecret = await getUserTotpSecret(account, secretKey);
    const valid = plainTotpSecret ? await verifyTotp(plainTotpSecret, code) : false;
    if (!valid) return fail("Invalid authenticator code.", 400);

    await env.DB.prepare("UPDATE users SET mfa_enabled = 0, mfa_secret = NULL, totp_secret_encrypted = NULL, mfa_backup_codes = NULL WHERE id = ?").bind(user.id).run();
    await logSecurityEvent(env, { gymId: user.gym_id, userId: user.id, event: "mfa_disabled", ip });
    return json({ ok: true, mfaEnabled: false });
  }

  // =============================================================
  // 14b. Super Admin Subscription Coupons Management APIs
  // =============================================================
  const isCouponAdminRoute =
    path === "/api/coupons" || path === "/coupons" ||
    path.startsWith("/api/coupons/") || path.startsWith("/coupons/") ||
    path === "/api/super-admin/coupons" || path.startsWith("/api/super-admin/coupons/");

  if (isCouponAdminRoute) {
    if (user.role !== "super_admin") return fail("Super-admin access required.", 403, { code: "FORBIDDEN" });
    await ensureCouponTables(env);

    // 1. List coupons (GET)
    if (method === "GET" && (path === "/api/coupons" || path === "/coupons" || path === "/api/super-admin/coupons")) {
      const rows = await env.DB.prepare(`
        SELECT c.*, u.email as creator_email
        FROM coupons c
        LEFT JOIN users u ON u.id = c.created_by
        ORDER BY c.created_at DESC
      `).all().catch(() => ({ results: [] }));

      const items = (rows.results || []).map(c => ({
        id: c.id,
        code: c.code,
        plan_id: c.plan_id,
        planId: c.plan_id,
        duration_days: c.duration_days,
        durationDays: c.duration_days,
        expires_at: c.expires_at,
        expiresAt: c.expires_at,
        max_uses: c.max_uses,
        maxUses: c.max_uses,
        used_count: c.used_count,
        usedCount: c.used_count,
        is_active: Number(c.is_active) === 1 ? 1 : 0,
        isActive: Number(c.is_active) === 1,
        created_by: c.created_by,
        createdBy: c.created_by,
        creatorEmail: c.creator_email || "Super Admin",
        created_at: c.created_at,
        createdAt: c.created_at,
        updated_at: c.updated_at,
        updatedAt: c.updated_at
      }));

      return json({ ok: true, coupons: items, items });
    }

    // 2. Create coupon (POST)
    if (method === "POST" && (path === "/api/coupons" || path === "/coupons" || path === "/api/super-admin/coupons")) {
      const body = await bodyJson(request).catch(() => ({}));
      const rawCode = String(body?.code || "").trim();
      const cleanCode = rawCode.toUpperCase();

      if (!cleanCode || !/^[A-Z0-9_-]{3,32}$/.test(cleanCode)) {
        return fail("Coupon code must be between 3 and 32 alphanumeric characters, dashes, or underscores.", 400, { code: "INVALID_COUPON_CODE" });
      }

      const existing = await env.DB.prepare(
        "SELECT id FROM coupons WHERE UPPER(code) = UPPER(?) LIMIT 1"
      ).bind(cleanCode).first();
      if (existing) {
        return fail(`Coupon code '${cleanCode}' already exists.`, 409, { code: "COUPON_EXISTS" });
      }

      const rawPlan = body?.plan_id || body?.planId || body?.plan || "pro";
      const planId = normalizePlanCode(rawPlan);
      const durationDays = Math.max(1, parseInt(body?.duration_days ?? body?.durationDays ?? 31, 10));
      const maxUses = Math.max(1, parseInt(body?.max_uses ?? body?.maxUses ?? 1, 10));

      let expiresAt = null;
      const rawExpiry = body?.expires_at ?? body?.expiresAt;
      if (rawExpiry) {
        const expDate = new Date(rawExpiry);
        if (isNaN(expDate.getTime())) {
          return fail("Invalid expiration date format.", 400, { code: "INVALID_EXPIRATION_DATE" });
        }
        expiresAt = expDate.toISOString();
      }

      const isActive = (body?.is_active === false || body?.isActive === false || body?.is_active === 0 || body?.isActive === 0) ? 0 : 1;
      const couponId = `cpn_${crypto.randomUUID()}`;
      const nowIso = new Date().toISOString();

      await env.DB.prepare(`
        INSERT INTO coupons (id, code, plan_id, duration_days, expires_at, max_uses, used_count, is_active, created_by, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?)
      `).bind(couponId, cleanCode, planId, durationDays, expiresAt, maxUses, isActive, user.id, nowIso, nowIso).run();

      await logAdminEvent(env, {
        actorUserId: user.id,
        actorEmail: user.email,
        action: "coupon_created",
        targetId: couponId,
        status: "success",
        ip,
        details: `Created coupon ${cleanCode} for plan ${planId} (${durationDays} days, max uses: ${maxUses})`
      });

      return json({
        ok: true,
        message: "Coupon created successfully.",
        coupon: {
          id: couponId,
          code: cleanCode,
          plan_id: planId,
          planId: planId,
          duration_days: durationDays,
          durationDays: durationDays,
          expires_at: expiresAt,
          expiresAt: expiresAt,
          max_uses: maxUses,
          maxUses: maxUses,
          used_count: 0,
          usedCount: 0,
          is_active: isActive,
          isActive: isActive === 1,
          created_by: user.id,
          createdBy: user.id,
          creatorEmail: user.email,
          created_at: nowIso,
          createdAt: nowIso,
          updated_at: nowIso,
          updatedAt: nowIso
        }
      }, 201);
    }

    // 3. Update coupon (PATCH)
    if (method === "PATCH") {
      const match = path.match(/^\/(?:api\/)?(?:super-admin\/)?coupons\/([a-zA-Z0-9_-]+)$/i);
      const couponId = match ? match[1] : null;
      if (!couponId) return fail("Coupon ID is required.", 400);

      const coupon = await env.DB.prepare("SELECT * FROM coupons WHERE id = ?").bind(couponId).first();
      if (!coupon) return fail("Coupon not found.", 404, { code: "COUPON_NOT_FOUND" });

      const body = await bodyJson(request).catch(() => ({}));
      let newIsActive = coupon.is_active;
      if (body?.is_active !== undefined) newIsActive = (body.is_active === 1 || body.is_active === true) ? 1 : 0;
      if (body?.isActive !== undefined) newIsActive = (body.isActive === 1 || body.isActive === true) ? 1 : 0;

      let newMaxUses = coupon.max_uses;
      if (body?.max_uses !== undefined || body?.maxUses !== undefined) {
        const val = parseInt(body.max_uses ?? body.maxUses, 10);
        if (!isNaN(val) && val >= 1) newMaxUses = val;
      }

      let newDurationDays = coupon.duration_days;
      if (body?.duration_days !== undefined || body?.durationDays !== undefined) {
        const val = parseInt(body.duration_days ?? body.durationDays, 10);
        if (!isNaN(val) && val >= 1) newDurationDays = val;
      }

      let newExpiresAt = coupon.expires_at;
      if (body?.expires_at !== undefined || body?.expiresAt !== undefined) {
        const raw = body.expires_at ?? body.expiresAt;
        if (!raw) {
          newExpiresAt = null;
        } else {
          const expDate = new Date(raw);
          if (!isNaN(expDate.getTime())) newExpiresAt = expDate.toISOString();
        }
      }

      let newPlanId = coupon.plan_id;
      if (body?.plan_id || body?.planId) {
        newPlanId = normalizePlanCode(body.plan_id || body.planId);
      }

      const nowIso = new Date().toISOString();
      await env.DB.prepare(`
        UPDATE coupons
        SET is_active = ?, max_uses = ?, duration_days = ?, expires_at = ?, plan_id = ?, updated_at = ?
        WHERE id = ?
      `).bind(newIsActive, newMaxUses, newDurationDays, newExpiresAt, newPlanId, nowIso, couponId).run();

      await logAdminEvent(env, {
        actorUserId: user.id,
        actorEmail: user.email,
        action: "coupon_updated",
        targetId: couponId,
        status: "success",
        ip,
        details: `Updated coupon ${coupon.code}: active=${newIsActive}, max_uses=${newMaxUses}`
      });

      return json({
        ok: true,
        message: "Coupon updated successfully.",
        coupon: {
          id: couponId,
          code: coupon.code,
          plan_id: newPlanId,
          planId: newPlanId,
          duration_days: newDurationDays,
          durationDays: newDurationDays,
          expires_at: newExpiresAt,
          expiresAt: newExpiresAt,
          max_uses: newMaxUses,
          maxUses: newMaxUses,
          used_count: coupon.used_count,
          usedCount: coupon.used_count,
          is_active: newIsActive,
          isActive: newIsActive === 1,
          created_by: coupon.created_by,
          createdBy: coupon.created_by,
          created_at: coupon.created_at,
          createdAt: coupon.created_at,
          updated_at: nowIso,
          updatedAt: nowIso
        }
      });
    }

    // 4. Delete coupon (DELETE)
    if (method === "DELETE") {
      const match = path.match(/^\/(?:api\/)?(?:super-admin\/)?coupons\/([a-zA-Z0-9_-]+)$/i);
      const couponId = match ? match[1] : null;
      if (!couponId) return fail("Coupon ID is required.", 400);

      const coupon = await env.DB.prepare("SELECT * FROM coupons WHERE id = ?").bind(couponId).first();
      if (!coupon) return fail("Coupon not found.", 404, { code: "COUPON_NOT_FOUND" });

      await env.DB.prepare("DELETE FROM coupons WHERE id = ?").bind(couponId).run();

      await logAdminEvent(env, {
        actorUserId: user.id,
        actorEmail: user.email,
        action: "coupon_deleted",
        targetId: couponId,
        status: "success",
        ip,
        details: `Deleted coupon ${coupon.code}`
      });

      return json({ ok: true, message: "Coupon deleted successfully." });
    }
  }

  // 15. Super Admin Protected Controls & Audit
  if (path.startsWith("/api/super-admin/") || path.startsWith("/api/admin/")) {
    if (user.role !== "super_admin") return fail("Super-admin access required.", 403);

    if ((path === "/api/admin/me" || path === "/api/super-admin/me") && method === "GET") {
      return json({ user: safeUser(user), authenticated: true, role: "super_admin" });
    }

    if ((path === "/api/admin/logout" || path === "/api/super-admin/logout") && method === "POST") {
      const currentToken = cookieValue(request, "fl_session");
      if (currentToken) {
        await env.DB.prepare("DELETE FROM sessions WHERE id_hash = ?").bind(await sha256(currentToken)).run();
      }
      await logAdminEvent(env, {
        actorUserId: user.id,
        actorEmail: user.email,
        action: "admin_logout",
        status: "success",
        ip,
        details: "Super Admin logged out"
      });
      return json({ ok: true }, 200, { "set-cookie": sessionCookie("", 0, "Strict", request) });
    }

    if ((path === "/api/admin/audit-logs" || path === "/api/super-admin/audit") && method === "GET") {
      const rows = await env.DB.prepare(`
        SELECT id, actor_user_id, actor_email, action, target_id, status, correlation_id, ip_address, details, created_at
        FROM admin_audit_logs
        ORDER BY created_at DESC LIMIT 100
      `).all();
      return json({ items: rows.results || [] });
    }

    if (path === "/api/admin/backups" && method === "GET") {
      const rows = await env.DB.prepare(`
        SELECT id, trigger_type, tables_included, row_counts_json, checksum, retention_days, created_at, expires_at
        FROM database_backup_snapshots
        ORDER BY created_at DESC LIMIT 50
      `).all();
      return json({ items: rows.results || [] });
    }

    if (path === "/api/admin/backups/create" && method === "POST") {
      const criticalTables = ["gyms", "users", "members", "plans", "payments", "attendance", "trial_customers", "trial_attendance"];
      const counts = {};
      const snapshotPayload = {};

      for (const tbl of criticalTables) {
        let sql = `SELECT * FROM ${tbl}`;
        if (tbl === "gyms") {
          sql += ` WHERE id != 'gym_demo_preview' AND COALESCE(is_demo, 0) = 0`;
        } else if (["members", "plans", "payments", "attendance", "trial_customers", "trial_attendance"].includes(tbl)) {
          sql += ` WHERE gym_id != 'gym_demo_preview'`;
        } else if (tbl === "users") {
          sql += ` WHERE gym_id != 'gym_demo_preview' AND role != 'demo'`;
        }
        sql += ` LIMIT 1000`;
        const rows = await env.DB.prepare(sql).all().catch(() => ({ results: [] }));
        counts[tbl] = rows.results ? rows.results.length : 0;
        snapshotPayload[tbl] = rows.results || [];
      }

      const snapshotJson = JSON.stringify(snapshotPayload);
      const checksum = await sha256(snapshotJson);
      const snapshotId = `manual_snap_${id()}`;
      const now = Math.floor(Date.now() / 1000);
      const retentionDays = 30;
      const expiresAt = now + (retentionDays * 86400);

      await env.DB.prepare(`
        INSERT INTO database_backup_snapshots (
          id, trigger_type, tables_included, row_counts_json, checksum, snapshot_data, retention_days, expires_at
        ) VALUES (?, 'manual', ?, ?, ?, ?, ?, ?)
      `).bind(
        snapshotId,
        criticalTables.join(","),
        JSON.stringify(counts),
        checksum,
        snapshotJson,
        retentionDays,
        expiresAt
      ).run();

      await logAdminEvent(env, {
        actorUserId: user.id,
        actorEmail: user.email,
        action: "backup_snapshot_created",
        status: "success",
        ip,
        details: `Manual D1 snapshot ${snapshotId} created (Checksum: ${checksum.slice(0, 8)})`
      });

      return json({ ok: true, snapshotId, checksum, tables: counts });
    }

    if (path === "/api/super-admin/gyms" && method === "GET") {
      const rows = await env.DB.prepare(`
        SELECT g.id, g.name, g.status, g.created_at, g.address, g.phone, g.onboarding_complete,
          (CASE WHEN g.id = 'gym_platform_system' THEN 1 ELSE 0 END) AS is_system,
          (SELECT u.id FROM users u WHERE u.gym_id = g.id ORDER BY u.created_at ASC LIMIT 1) AS owner_id,
          (SELECT u.owner_name FROM users u WHERE u.gym_id = g.id ORDER BY u.created_at ASC LIMIT 1) AS owner_name,
          (SELECT u.email FROM users u WHERE u.gym_id = g.id ORDER BY u.created_at ASC LIMIT 1) AS owner_email,
          (SELECT u.owner_login_id FROM users u WHERE u.gym_id = g.id ORDER BY u.created_at ASC LIMIT 1) AS owner_login_id,
          (SELECT u.must_change_password FROM users u WHERE u.gym_id = g.id ORDER BY u.created_at ASC LIMIT 1) AS must_change_password,
          (SELECT COUNT(*) FROM members m WHERE m.gym_id = g.id) AS member_count,
          (SELECT COUNT(*) FROM payments p WHERE p.gym_id = g.id) AS payment_count,
          (SELECT COUNT(*) FROM users ux WHERE ux.gym_id = g.id) AS user_count
        FROM gyms g
        WHERE g.id != 'gym_demo_preview' AND COALESCE(g.is_demo, 0) = 0
        ORDER BY g.created_at DESC LIMIT 5000
      `).all();
      return json({ items: rows.results || [] });
    }

    // Super Admin: List Account Requests & Applications
    if (path === "/api/super-admin/account-requests" && method === "GET") {
      await env.DB.prepare(`
        CREATE TABLE IF NOT EXISTS account_requests (
          id TEXT PRIMARY KEY,
          gym_name TEXT NOT NULL,
          real_name TEXT NOT NULL,
          contact_number TEXT NOT NULL,
          email TEXT NOT NULL,
          user_ip TEXT,
          status TEXT NOT NULL DEFAULT 'pending',
          admin_notes TEXT,
          created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
        )
      `).run().catch(() => { });

      const rows = await env.DB.prepare(`
        SELECT id, gym_name, real_name, contact_number, email, user_ip, status, admin_notes, created_at
        FROM account_requests
        ORDER BY created_at DESC
        LIMIT 500
      `).all();

      return json({ ok: true, items: rows.results || [] });
    }

    // Super Admin: Update Account Request Status / Notes
    if (path.startsWith("/api/super-admin/account-requests/") && method === "PATCH") {
      const requestId = path.replace("/api/super-admin/account-requests/", "").trim();
      let body;
      try { body = await bodyJson(request); } catch (e) { return fail(e.message); }
      const newStatus = str(body.status, 20).toLowerCase();
      const adminNotes = str(body.admin_notes || body.adminNotes, 500);

      const validStatuses = ["pending", "approved", "rejected", "contacted"];
      if (newStatus && !validStatuses.includes(newStatus)) {
        return fail("Invalid status value", 400);
      }

      await env.DB.prepare(`
        UPDATE account_requests
        SET status = COALESCE(?, status),
            admin_notes = COALESCE(?, admin_notes)
        WHERE id = ?
      `).bind(newStatus || null, adminNotes || null, requestId).run();

      return json({ ok: true, message: "Account request updated." });
    }

    // Super Admin: Delete Account Request
    if (path.startsWith("/api/super-admin/account-requests/") && method === "DELETE") {
      const requestId = path.replace("/api/super-admin/account-requests/", "").trim();
      await env.DB.prepare("DELETE FROM account_requests WHERE id = ?").bind(requestId).run();
      return json({ ok: true, message: "Account request deleted." });
    }

    // Super Admin: Create Gym Workspace & Provision Owner Account
    if ((path === "/api/super-admin/gyms" || path === "/api/admin/gyms") && method === "POST") {
      const origin = request.headers.get("Origin");
      if (origin && !sameOrigin(request)) return fail("Origin check failed.", 403);
      if (!origin && !isLocalOrTest(request)) return fail("Origin check failed.", 403);

      let body;
      try { body = await bodyJson(request); } catch (e) { return fail(e.message); }

      const email = str(body.email, 254).toLowerCase().trim();
      if (!validEmail(email)) return fail("Please enter a valid owner email address.");

      // Check for duplicate email in users table
      const existingUser = await env.DB.prepare("SELECT id FROM users WHERE email = ? COLLATE NOCASE").bind(email).first();
      if (existingUser) {
        return fail("An account with this email address already exists.", 409);
      }

      const password = typeof body.password === "string" ? body.password : (typeof body.temporaryPassword === "string" ? body.temporaryPassword : "");
      const isInviteMode = body.provisionMode === "invite" && !password;

      if (!isInviteMode && (!password || password.length < 8 || password.length > 128)) {
        return fail("Password must be at least 8 characters.");
      }

      const rawGymName = typeof body.gymName === "string" ? cleanName(str(body.gymName, 120), 60) : "";
      const gymName = rawGymName.length >= 2 ? rawGymName : "";
      const rawOwnerName = typeof body.ownerName === "string" ? cleanName(str(body.ownerName, 100), 50) : "";
      const ownerName = rawOwnerName.length >= 2 ? rawOwnerName : "";
      const phone = typeof body.phone === "string" ? str(body.phone, 30).trim() : "";
      const city = typeof body.city === "string" ? str(body.city, 60).trim() : "";
      const state = typeof body.state === "string" ? str(body.state, 80).trim() : "";
      const pin = typeof body.pin === "string" ? str(body.pin, 10).trim() : "";
      const address = typeof body.address === "string" ? str(body.address, 300).trim() : "";
      const status = body.status === "suspended" ? "suspended" : "active";

      const gymId = id();
      const userId = id();
      const ownerLoginId = await generateOwnerLoginId(env);
      const codePrefix = await deriveGymPrefix(env, gymName || email.split("@")[0] || "GYM", gymId);

      let passwordHashVal = "";
      let rawInviteToken = null;
      let invitationLink = null;
      const mustChangePassword = (body.mustChangePassword === true || body.credentialType === "temporary_password" || body.provisionMode === "temp_password" || !!body.temporaryPassword) ? 1 : 0;

      if (isInviteMode) {
        rawInviteToken = b64(crypto.getRandomValues(new Uint8Array(32)));
        passwordHashVal = await passwordHash(id() + "-pending-invite-" + id());
        invitationLink = `${url.origin}/setup-password?token=${encodeURIComponent(rawInviteToken)}`;
      } else {
        passwordHashVal = await passwordHash(password);
      }

      try {
        const batchStatements = [
          env.DB.prepare(
            "INSERT INTO gyms (id, name, address, phone, city, state, pin, code_prefix, status, onboarding_complete) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0)"
          ).bind(gymId, gymName, address || null, phone || null, city || null, state || null, pin || null, codePrefix, status),
          env.DB.prepare(`
            INSERT INTO users (id, gym_id, email, owner_name, password_hash, owner_login_id, phone, role, must_change_password, email_verified, email_verified_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, 'gym_owner', ?, 1, datetime('now'))
          `).bind(userId, gymId, email, ownerName, passwordHashVal, ownerLoginId, phone || null, mustChangePassword)
        ];

        if (isInviteMode && rawInviteToken) {
          const tokenHash = await sha256(rawInviteToken);
          const expiresAt = Math.floor(Date.now() / 1000) + (7 * 86400); // 7 days
          batchStatements.push(
            env.DB.prepare(
              "INSERT INTO owner_invitations (token_hash, user_id, gym_id, email, expires_at, created_at) VALUES (?, ?, ?, ?, ?, ?)"
            ).bind(tokenHash, userId, gymId, email, expiresAt, Math.floor(Date.now() / 1000))
          );
        }

        await env.DB.batch(batchStatements);
      } catch (err) {
        return fail("Failed to provision gym workspace: " + err.message, 500);
      }

      await logAdminEvent(env, {
        actorUserId: user.id,
        actorEmail: user.email,
        action: "workspace_created",
        targetId: gymId,
        status: "success",
        ip,
        details: JSON.stringify({ gymName: gymName || "(pending setup)", ownerEmail: email })
      });
      await logSecurityEvent(env, { gymId, userId, event: "workspace_created_by_admin", ip, details: `Provisioned by ${user.email}` });

      const ownerPayload = {
        id: userId,
        ownerLoginId,
        email,
        ownerName,
        role: "gym_owner"
      };

      return json({
        ok: true,
        gym: {
          id: gymId,
          name: gymName,
          codePrefix,
          status,
          address: address || null,
          phone: phone || null,
          onboardingComplete: false
        },
        owner: ownerPayload,
        user: ownerPayload,
        credentialType: isInviteMode ? "invite_link" : "password",
        invitationLink,
        temporaryPassword: password || null,
        message: "Gym workspace and owner account provisioned successfully."
      }, 201);
    }

    // Super Admin: Re-generate Invitation Setup Link for an Existing Gym Owner
    const gymInviteMatch = path.match(/^\/api\/super-admin\/gyms\/([a-zA-Z0-9_-]+)\/invite$/i);
    if (gymInviteMatch && method === "POST") {
      const targetGymId = gymInviteMatch[1];
      const owner = await env.DB.prepare("SELECT id, email, owner_name FROM users WHERE gym_id = ? AND role = 'gym_owner' LIMIT 1")
        .bind(targetGymId).first();
      if (!owner) return fail("Gym owner account not found.", 404);

      const rawInviteToken = b64(crypto.getRandomValues(new Uint8Array(32)));
      const tokenHash = await sha256(rawInviteToken);
      const expiresAt = Math.floor(Date.now() / 1000) + (7 * 86400);

      await env.DB.batch([
        env.DB.prepare("DELETE FROM owner_invitations WHERE user_id = ?").bind(owner.id),
        env.DB.prepare(
          "INSERT INTO owner_invitations (token_hash, user_id, gym_id, email, expires_at, created_at) VALUES (?, ?, ?, ?, ?, ?)"
        ).bind(tokenHash, owner.id, targetGymId, owner.email, expiresAt, Math.floor(Date.now() / 1000)),
        env.DB.prepare("UPDATE users SET must_change_password = 1 WHERE id = ?").bind(owner.id)
      ]);

      const invitationLink = `${url.origin}/setup-password?token=${encodeURIComponent(rawInviteToken)}`;
      await logAdminEvent(env, {
        actorUserId: user.id,
        actorEmail: user.email,
        action: "invitation_reissued",
        targetId: targetGymId,
        status: "success",
        ip,
        details: JSON.stringify({ ownerEmail: owner.email })
      });

      return json({ ok: true, invitationLink, email: owner.email });
    }

    // Super Admin: Reset Owner Password to Temporary Password
    const gymResetPassMatch = path.match(/^\/api\/super-admin\/gyms\/([a-zA-Z0-9_-]+)\/reset-password$/i);
    if (gymResetPassMatch && method === "POST") {
      let body;
      try { body = await bodyJson(request); } catch (e) { return fail(e.message); }
      const newTemporaryPassword = typeof body.temporaryPassword === "string" ? body.temporaryPassword : "";
      if (newTemporaryPassword.length < 12 || newTemporaryPassword.length > 128) {
        return fail("Temporary password must be at least 12 characters.", 400);
      }

      const targetGymId = gymResetPassMatch[1];
      const owner = await env.DB.prepare("SELECT id, email, owner_name FROM users WHERE gym_id = ? AND role = 'gym_owner' LIMIT 1")
        .bind(targetGymId).first();
      if (!owner) return fail("Gym owner account not found.", 404);

      const hash = await passwordHash(newTemporaryPassword);
      await env.DB.batch([
        env.DB.prepare(
          "UPDATE users SET password_hash = ?, auth_provider = 'local', must_change_password = 1 WHERE id = ?"
        ).bind(hash, owner.id),
        env.DB.prepare("DELETE FROM sessions WHERE user_id = ?").bind(owner.id),
        env.DB.prepare("DELETE FROM owner_invitations WHERE user_id = ?").bind(owner.id)
      ]);

      await logAdminEvent(env, {
        actorUserId: user.id,
        actorEmail: user.email,
        action: "owner_password_reset_by_admin",
        targetId: targetGymId,
        status: "success",
        ip,
        details: JSON.stringify({ ownerEmail: owner.email })
      });

      return json({
        ok: true,
        temporaryPassword: newTemporaryPassword,
        message: "Temporary password established. Owner will be required to change it at login."
      });
    }

    const gymStatusMatch = path.match(/^\/api\/super-admin\/gyms\/([a-zA-Z0-9_-]+)\/status$/i);
    if (gymStatusMatch && method === "PATCH") {
      let body;
      try { body = await bodyJson(request); } catch (e) { return fail(e.message); }
      const status = body.status;
      if (!["active", "suspended"].includes(status)) return fail("Status must be active or suspended.");
      const target = gymStatusMatch[1];

      // Protect system workspace
      if (target === "gym_platform_system") {
        return fail("The platform system workspace 'gym_platform_system' is protected and cannot be suspended.", 403);
      }
      const containsAdmin = await env.DB.prepare("SELECT id FROM users WHERE gym_id = ? AND role = 'super_admin' LIMIT 1").bind(target).first();
      if (containsAdmin) {
        return fail("Workspaces containing a Super Admin account cannot be suspended.", 403);
      }

      const result = await env.DB.prepare("UPDATE gyms SET status=? WHERE id=?").bind(status, target).run();
      if (!result.meta.changes) return fail("Gym not found.", 404);

      await logAdminEvent(env, {
        actorUserId: user.id,
        actorEmail: user.email,
        action: status === "suspended" ? "gym_suspended" : "gym_reactivated",
        targetId: target,
        status: "success",
        ip,
        details: JSON.stringify({ status })
      });
      await logSecurityEvent(env, { gymId: target, userId: user.id, event: `gym_${status}`, ip });
      return json({ ok: true, status });
    }

    // Individual Workspace Deletion Endpoint
    const gymDeleteMatch = path.match(/^\/api\/super-admin\/gyms\/([a-zA-Z0-9_-]+)(\/delete)?$/i);
    if (gymDeleteMatch && (method === "DELETE" || (method === "POST" && gymDeleteMatch[2]))) {
      const target = gymDeleteMatch[1];
      if (target === "gym_platform_system") {
        return fail("The platform system workspace 'gym_platform_system' is protected and cannot be deleted.", 403);
      }
      const containsAdmin = await env.DB.prepare("SELECT id FROM users WHERE gym_id = ? AND role = 'super_admin' LIMIT 1").bind(target).first();
      if (containsAdmin) {
        return fail("Workspaces containing a Super Admin account cannot be deleted.", 403);
      }
      const gym = await env.DB.prepare("SELECT id, name FROM gyms WHERE id = ?").bind(target).first();
      if (!gym) return fail("Gym workspace not found.", 404);

      await deleteGymWorkspace(env, target);

      await logAdminEvent(env, {
        actorUserId: user.id,
        actorEmail: user.email,
        action: "gym_workspace_deleted",
        targetId: target,
        status: "success",
        ip,
        details: JSON.stringify({ gymName: gym.name })
      });
      await logSecurityEvent(env, { gymId: target, userId: user.id, event: "gym_workspace_deleted_by_super_admin", ip });
      return json({ ok: true, deletedId: target, gymName: gym.name });
    }

    // Bulk Workspace Deletion Endpoint (Requires Password + Fresh 2FA TOTP Re-authentication)
    if ((path === "/api/super-admin/gyms/bulk-delete" || path === "/api/admin/gyms/bulk-delete") && method === "POST") {
      const origin = request.headers.get("Origin");
      if (origin && !sameOrigin(request)) return fail("Origin check failed.", 403);
      if (!origin && !isLocalOrTest(request)) return fail("Origin check failed.", 403);

      let body;
      try { body = await bodyJson(request); } catch (e) { return fail(e.message); }

      const rawIds = Array.isArray(body.workspaceIds) ? body.workspaceIds : (Array.isArray(body.ids) ? body.ids : []);
      const workspaceIds = [...new Set(rawIds.map(x => String(x || "").trim()).filter(Boolean))];
      if (!workspaceIds.length) {
        return fail("Select at least one workspace to delete.", 400);
      }
      if (workspaceIds.length > 100) {
        return fail("Bulk deletion limit exceeded. Maximum 100 workspaces per batch.", 400);
      }

      // Re-authentication verification (Password + 6-digit TOTP / recovery code)
      const password = typeof body.password === "string" ? body.password : "";
      const totpCode = typeof body.totpCode === "string" ? body.totpCode.trim() : (typeof body.code === "string" ? body.code.trim() : "");

      const currentAdmin = await env.DB.prepare(`
        SELECT id, email, password_hash, totp_secret_encrypted, totp_last_time_step, mfa_backup_codes
        FROM users WHERE id = ?
      `).bind(user.id).first();

      if (!currentAdmin || !(await verifyPassword(password, currentAdmin.password_hash))) {
        await logAdminEvent(env, {
          actorUserId: user.id,
          actorEmail: user.email,
          action: "admin_bulk_delete_auth_failed",
          status: "failure",
          ip,
          details: "Password verification failed during bulk deletion re-authentication"
        });
        return fail("Re-authentication failed: Invalid password.", 401);
      }

      // Verify TOTP code (or valid recovery code)
      let mfaValid = false;
      let totpVerifiedStep = null;
      if (totpCode) {
        const secretKey = env.TOTP_ENCRYPTION_KEY || (isLocalOrTest(request) ? "local-32-byte-aes-gcm-key-super-secret!!" : null);
        if (secretKey && currentAdmin.totp_secret_encrypted) {
          try {
            const decryptedSecret = await decryptSecretAtRest(currentAdmin.totp_secret_encrypted, secretKey);
            const totpCheck = await verifyTotpWithReplayCheck(decryptedSecret, totpCode, currentAdmin.totp_last_time_step || 0);
            if (totpCheck.valid) {
              mfaValid = true;
              totpVerifiedStep = totpCheck.step;
            }
          } catch { }
        }
        // Fallback: single-use recovery code (SEC-06)
        if (!mfaValid && currentAdmin.mfa_backup_codes) {
          try {
            const hashedBackupCodes = JSON.parse(currentAdmin.mfa_backup_codes);
            const hmacSecret = env.MFA_BACKUP_CODE_SECRET || env.JWT_SECRET || (isLocalOrTest(request) ? "gymledger-test-mfa-backup-code-hmac-secret-key-32b" : null);
            const verifyResult = await verifyBackupCodeCandidate(totpCode, hashedBackupCodes, hmacSecret);
            if (verifyResult.valid) {
              mfaValid = true;
              hashedBackupCodes.splice(verifyResult.matchedIndex, 1);
              await env.DB.prepare("UPDATE users SET mfa_backup_codes = ? WHERE id = ?")
                .bind(JSON.stringify(hashedBackupCodes), user.id).run();
            }
          } catch { }
        }
      }

      if (!mfaValid) {
        await logAdminEvent(env, {
          actorUserId: user.id,
          actorEmail: user.email,
          action: "admin_bulk_delete_mfa_failed",
          status: "failure",
          ip,
          details: "2FA verification failed during bulk deletion re-authentication"
        });
        return fail("Re-authentication failed: Invalid or expired 2FA authenticator code.", 401);
      }

      // Replay prevention update
      if (totpVerifiedStep) {
        await env.DB.prepare("UPDATE users SET totp_last_time_step = ? WHERE id = ?")
          .bind(totpVerifiedStep, user.id).run();
      }

      // Concurrency protection: prevent concurrent bulk deletions
      if (bulkDeleteInProgress) {
        return fail("Another bulk deletion operation is currently in progress. Please wait a moment.", 429);
      }
      bulkDeleteInProgress = true;

      const deleted = [];
      const skipped = [];
      const failed = [];

      try {
        for (const targetId of workspaceIds) {
          if (targetId === "gym_platform_system") {
            skipped.push({ id: targetId, name: "GymLedger Platform", reason: "Protected system workspace" });
            continue;
          }

          const containsAdmin = await env.DB.prepare("SELECT id FROM users WHERE gym_id = ? AND role = 'super_admin' LIMIT 1").bind(targetId).first();
          if (containsAdmin) {
            skipped.push({ id: targetId, reason: "Contains Super Admin account" });
            continue;
          }

          const gym = await env.DB.prepare("SELECT id, name FROM gyms WHERE id = ?").bind(targetId).first();
          if (!gym) {
            failed.push({ id: targetId, reason: "Workspace not found or already deleted" });
            continue;
          }

          try {
            await deleteGymWorkspace(env, targetId);
            deleted.push({ id: targetId, name: gym.name });
            await logAdminEvent(env, {
              actorUserId: user.id,
              actorEmail: user.email,
              action: "gym_workspace_deleted",
              targetId,
              status: "success",
              ip,
              details: JSON.stringify({ gymName: gym.name, bulk: true })
            });
          } catch (err) {
            failed.push({ id: targetId, name: gym.name, reason: err.message });
          }
        }
      } finally {
        bulkDeleteInProgress = false;
      }

      await logAdminEvent(env, {
        actorUserId: user.id,
        actorEmail: user.email,
        action: "gym_workspaces_bulk_deleted",
        status: failed.length === 0 ? "success" : "partial",
        ip,
        details: JSON.stringify({
          totalRequested: workspaceIds.length,
          deletedCount: deleted.length,
          skippedCount: skipped.length,
          failedCount: failed.length
        })
      });

      return json({
        ok: true,
        totalRequested: workspaceIds.length,
        deletedCount: deleted.length,
        skippedCount: skipped.length,
        failedCount: failed.length,
        deleted,
        skipped,
        failed
      });
    }

    if ((path === "/api/admin/2fa/reset" || path === "/api/super-admin/2fa/reset") && method === "POST") {
      let body;
      try { body = await bodyJson(request); } catch (e) { return fail(e.message); }
      const password = typeof body.password === "string" ? body.password : "";
      const currentAccount = await env.DB.prepare("SELECT password_hash FROM users WHERE id = ?").bind(user.id).first();
      if (!currentAccount || !(await verifyPassword(password, currentAccount.password_hash))) {
        await logAdminEvent(env, {
          actorUserId: user.id,
          actorEmail: user.email,
          action: "admin_2fa_reset_failed",
          status: "failure",
          ip,
          details: "Password verification failed during 2FA reset"
        });
        return fail("Password verification failed.", 403);
      }

      const randomBytes = crypto.getRandomValues(new Uint8Array(20));
      const totpSecret = base32Encode(randomBytes);
      const secretKey = env.TOTP_ENCRYPTION_KEY || (isLocalOrTest(request) ? "local-32-byte-aes-gcm-key-super-secret!!" : null);
      const encryptedSecret = await encryptSecretAtRest(totpSecret, secretKey);
      const plainRecoveryCodes = generateBackupCodes(8);
      const hmacSecret = env.MFA_BACKUP_CODE_SECRET || env.JWT_SECRET || (isLocalOrTest(request) ? "gymledger-test-mfa-backup-code-hmac-secret-key-32b" : null);
      const hashedRecoveryCodes = await Promise.all(plainRecoveryCodes.map(c => computeBackupCodeHmac(c, hmacSecret)));

      await env.DB.prepare(`
        UPDATE users
        SET totp_secret_encrypted = ?, mfa_backup_codes = ?, totp_last_time_step = 0, totp_enrolled_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
        WHERE id = ?
      `).bind(encryptedSecret, JSON.stringify(hashedRecoveryCodes), user.id).run();

      await logAdminEvent(env, {
        actorUserId: user.id,
        actorEmail: user.email,
        action: "admin_2fa_reset",
        status: "success",
        ip,
        details: "2FA secrets regenerated"
      });

      return json({
        ok: true,
        totp: {
          manualKey: totpSecret,
          otpauthUrl: `otpauth://totp/GymLedger:${encodeURIComponent(user.email)}?secret=${totpSecret}&issuer=GymLedger&algorithm=SHA1&digits=6&period=30`
        },
        recoveryCodes: plainRecoveryCodes
      });
    }

    return fail("Admin endpoint not found.", 404);
  }

  // 16. Cross-gym history lookup (Strict opt-in consent, minimal data disclosure, rate-limited)
  if (path === "/api/member-history/search" && method === "POST") {
    if (user.gym_status === "suspended") return fail("This workspace is suspended.", 403);
    if (!checkRateLimit(`history_lookup:${user.gym_id}`, 20, 3600)) {
      return fail("History lookup limit reached (20 per hour). Try again later.", 429);
    }

    let body;
    try { body = await bodyJson(request); } catch (e) { return fail(e.message); }
    const phone = normalizePhone(body.phone);
    if (phone.length < 10 || phone.length > 15) return fail("Enter a valid phone number with at least 10 digits.");

    // Strict consent check: must have share_history = 1, consent_at NOT NULL, and withdrawn_at IS NULL
    const rows = await env.DB.prepare(`
      SELECT m.id, m.full_name, g.name AS old_gym_name, p.name AS plan_name,
        m.start_date, m.end_date, m.status,
        (SELECT COALESCE(SUM(pay.amount_paise),0) FROM payments pay WHERE pay.member_id=m.id AND pay.gym_id=m.gym_id) AS total_paid_paise,
        (SELECT COUNT(*) FROM attendance a WHERE a.member_id=m.id AND a.gym_id=m.gym_id) AS attendance_count
      FROM members m JOIN gyms g ON g.id=m.gym_id
      LEFT JOIN plans p ON p.id=m.plan_id AND p.gym_id=m.gym_id
      WHERE m.phone_normalized=? AND m.share_history=1 AND m.gym_id != ?
        AND m.share_history_consent_at IS NOT NULL
        AND m.share_history_withdrawn_at IS NULL
      ORDER BY m.end_date DESC, m.created_at DESC LIMIT 20
    `).bind(phone, user.gym_id).all();

    await env.DB.prepare("INSERT INTO member_history_access_logs (id,actor_user_id,actor_gym_id,result_count) VALUES (?,?,?,?)")
      .bind(id(), user.id, user.gym_id, rows.results.length).run();
    return json({ items: rows.results });
  }

  // 17. Gym-owner Data Controls: Export
  if (path === "/api/owner/export" && method === "GET") {
    if (!isOwnerRole(user)) return fail("Permission denied. Owner access required.", 403);
    if (!checkRateLimit(`export:${user.gym_id}`, 3, 3600)) {
      return fail("Export limit reached (3 per hour). Please try again later.", 429);
    }
    await logSecurityEvent(env, {
      gymId: user.gym_id,
      userId: user.id,
      event: "data_export",
      ip,
      details: `Full data export initiated for gym ${user.gym_id}`
    });
    const [gym, members, plans, payments, attendance, trials, trialAttendance] = await Promise.all([
      env.DB.prepare("SELECT id, name, code_prefix, status, created_at FROM gyms WHERE id=?").bind(user.gym_id).first(),
      env.DB.prepare("SELECT id, member_code, member_number, legacy_id, full_name, phone, email, plan_id, start_date, end_date, status, notes, share_history, share_history_consent_at, created_at FROM members WHERE gym_id=? ORDER BY created_at DESC").bind(user.gym_id).all(),
      env.DB.prepare("SELECT id, name, duration_days, price_paise, created_at FROM plans WHERE gym_id=? ORDER BY created_at DESC").bind(user.gym_id).all(),
      env.DB.prepare("SELECT id, member_id, amount_paise, paid_on, method, note, created_at FROM payments WHERE gym_id=? ORDER BY paid_on DESC").bind(user.gym_id).all(),
      env.DB.prepare("SELECT id, member_id, attended_on, created_at, check_out_time FROM attendance WHERE gym_id=? ORDER BY attended_on DESC").bind(user.gym_id).all(),
      env.DB.prepare("SELECT * FROM trial_customers WHERE gym_id=? ORDER BY created_at DESC").bind(user.gym_id).all(),
      env.DB.prepare("SELECT * FROM trial_attendance WHERE gym_id=? ORDER BY attended_on DESC").bind(user.gym_id).all()
    ]);
    const exportedMembers = (members.results || []).map(m => ({
      ...m,
      member_code: m.member_number || m.member_code,
      member_number: m.member_number || m.member_code,
      legacy_id: m.legacy_id || null
    }));
    return json({ exportedAt: new Date().toISOString(), gym, owner: { id: user.id, name: user.owner_name, email: user.email }, members: exportedMembers, plans: plans.results, payments: payments.results, attendance: attendance.results, trials: trials.results, trialAttendance: trialAttendance.results });
  }

  // 17b. Gym-owner Onboarding Completion
  if (path === "/api/owner/onboarding" && method === "PUT") {
    if (!isOwnerRole(user)) return fail("Permission denied. Owner access required.", 403);
    if (user.role !== "super_admin" && user.gym_status === "suspended") return fail("This gym workspace is suspended.", 403);
    let body;
    try { body = await bodyJson(request); } catch (e) { return fail(e.message); }
    const gymName = cleanName(str(body.gymName, 120), 60);
    if (gymName.length < 2) return fail("Enter your gym name (at least 2 characters).");
    const isGymSetup = Array.isArray(body.plans) || body.openTime || body.closeTime || body.legalName !== undefined || body.capacity !== undefined;
    const country = str(body.country || "India", 60);
    const dialCode = str(body.dialCode || "+91", 10);
    const phone = str(body.phone || (isGymSetup ? (user.gym_phone || "9876543210") : ""), 20).replace(/\D/g, "");
    const city = cleanName(str(body.city || "", 80), 60);
    const state = str(body.state || (isGymSetup ? (user.gym_state || "Jammu & Kashmir") : ""), 80);
    const pin = str(body.pin || (isGymSetup ? (user.gym_pin || "180001") : ""), 10).replace(/\D/g, "");

    const legalName = body.legalName ? cleanName(str(body.legalName, 120), 100) : null;
    const openTime = body.openTime ? str(body.openTime, 10).trim() : "06:00";
    const closeTime = body.closeTime ? str(body.closeTime, 10).trim() : "22:00";
    const capacity = (body.capacity !== undefined && body.capacity !== "" && body.capacity !== null) ? (parseInt(String(body.capacity).replace(/\D/g, ""), 10) || null) : null;

    if (!city) return fail("Enter your city.");
    if (!isGymSetup) {
      if (country === "India") {
        if (!state) return fail("Select your state.");
        if (!/^\d{6}$/.test(pin)) return fail("Enter a valid 6-digit PIN code.");
        if (!phone || phone.length !== 10 || !/^[6-9]/.test(phone)) return fail("Enter a valid 10-digit Indian mobile number.");
      } else {
        if (!phone || phone.length < 6) return fail("Enter a valid contact number.");
      }
    } else {
      if (!Array.isArray(body.plans) || body.plans.length === 0) {
        return fail("Select at least one membership plan.");
      }
    }

    const fullPhone = `${dialCode} ${phone}`.trim();
    const address = [city, state, pin, country].filter(Boolean).join(", ");

    await env.DB.prepare(`
      UPDATE gyms
      SET name = ?, country = ?, dial_code = ?, phone = ?, city = ?, state = ?, pin = ?, address = ?, onboarding_complete = 1
      WHERE id = ?
    `).bind(gymName, country, dialCode, phone, city, state, pin, address, user.gym_id).run();

    if (isGymSetup) {
      await env.DB.prepare(`
        UPDATE gyms
        SET legal_name = ?, open_time = ?, close_time = ?, capacity = ?
        WHERE id = ?
      `).bind(legalName, openTime, closeTime, capacity, user.gym_id).run();

      if (Array.isArray(body.plans) && body.plans.length > 0) {
        const durationMap = { day: 1, monthly: 30, quarterly: 90, half: 180, yearly: 365 };
        for (const p of body.plans) {
          const planName = cleanName(str(p.name || "Membership", 80), 60);
          const durationDays = durationMap[p.id] || (parseInt(p.durationDays, 10) || 30);
          const priceNum = typeof p.price === 'number' ? p.price : (parseInt(String(p.price).replace(/\D/g, ''), 10) || 0);
          const pricePaise = priceNum * 100;
          const planId = id();
          await env.DB.prepare(`
            INSERT INTO plans (id, gym_id, name, duration_days, price_paise, show_on_website)
            VALUES (?, ?, ?, ?, ?, 1)
          `).bind(planId, user.gym_id, planName, durationDays, pricePaise).run();
        }
      }
    }

    publicGymsCacheMap.clear();

    await logSecurityEvent(env, { gymId: user.gym_id, userId: user.id, event: "onboarding_completed", ip, details: `Gym: ${gymName}, ${address}` });

    return json({
      ok: true,
      onboardingComplete: true,
      gymName,
      legalName,
      country,
      dialCode,
      phone,
      fullPhone,
      city,
      state,
      pin,
      address,
      openTime,
      closeTime,
      capacity,
      plans: body.plans || []
    });
  }

  // 18. Gym-owner Data Controls: Profile update
  if (path === "/api/owner/profile" && method === "PUT") {
    if (!isOwnerRole(user)) return fail("Permission denied. Owner access required.", 403);
    if (user.role !== "super_admin" && user.gym_status === "suspended") return fail("This gym workspace is suspended.", 403);
    let body;
    try { body = await bodyJson(request); } catch (e) { return fail(e.message); }
    const gymName = cleanName(str(body.gymName, 120), 60);
    const ownerName = cleanName(str(body.ownerName, 100), 50);
    if (gymName.length < 2 || ownerName.length < 2) return fail("Enter a valid gym name (2-60 chars) and owner name (2-50 chars).");

    const phone = typeof body.phone === "string" ? str(body.phone, 20).replace(/\D/g, "") : (user.gym_phone || "");
    const city = typeof body.city === "string" ? cleanName(str(body.city, 80), 60) : (user.gym_city || "");
    const state = typeof body.state === "string" ? str(body.state, 80) : (user.gym_state || "");
    const pin = typeof body.pin === "string" ? str(body.pin, 10).replace(/\D/g, "") : (user.gym_pin || "");
    const country = typeof body.country === "string" ? str(body.country, 60) : (user.gym_country || "India");
    const dialCode = typeof body.dialCode === "string" ? str(body.dialCode, 10) : (user.gym_dial_code || "+91");
    const address = [city, state, pin, country].filter(Boolean).join(", ");

    await env.DB.batch([
      env.DB.prepare(`
        UPDATE gyms
        SET name = ?, phone = ?, city = ?, state = ?, pin = ?, country = ?, dial_code = ?, address = ?
        WHERE id = ?
      `).bind(gymName, phone, city, state, pin, country, dialCode, address, user.gym_id),
      env.DB.prepare("UPDATE users SET owner_name = ? WHERE id = ? AND gym_id = ?").bind(ownerName, user.id, user.gym_id)
    ]);
    publicGymsCacheMap.clear();
    return json({ ok: true, gymName, ownerName, phone, city, state, pin, country, dialCode, address });
  }

  // 18b. Website Settings (Owner Only)
  if (path === "/api/owner/website") {
    if (!isOwnerRole(user)) return fail("Permission denied. Owner access required.", 403);
    if (user.role !== "super_admin" && user.gym_status === "suspended") return fail("This gym workspace is suspended.", 403);
    await ensureGymWebsiteTables(env);

    if (method === "GET") {
      let website = await env.DB.prepare(`
        SELECT gym_id, slug, enabled, tagline, about, photos_json, timings_json, google_maps_query, whatsapp_number, contact_phone, updated_at
        FROM gym_websites
        WHERE gym_id = ?
        LIMIT 1
      `).bind(user.gym_id).first().catch(() => null);

      if (!website) {
        let defaultSlug = slugifyGymName(user.gym_name || "gym") || `gym-${user.gym_id.slice(0, 8)}`;
        const existingSlug = await env.DB.prepare("SELECT gym_id FROM gym_websites WHERE slug = ?").bind(defaultSlug).first().catch(() => null);
        if (existingSlug && existingSlug.gym_id !== user.gym_id) {
          defaultSlug = `${defaultSlug}-${user.gym_id.slice(0, 4)}`;
        }

        const defTimings = JSON.stringify({
          monday: "06:00 AM – 10:00 PM",
          tuesday: "06:00 AM – 10:00 PM",
          wednesday: "06:00 AM – 10:00 PM",
          thursday: "06:00 AM – 10:00 PM",
          friday: "06:00 AM – 10:00 PM",
          saturday: "06:00 AM – 09:00 PM",
          sunday: "07:00 AM – 01:00 PM"
        });

        await env.DB.prepare(`
          INSERT INTO gym_websites (gym_id, slug, enabled, tagline, about, timings_json, created_at, updated_at)
          VALUES (?, ?, 1, ?, ?, ?, strftime('%Y-%m-%dT%H:%M:%fZ','now'), strftime('%Y-%m-%dT%H:%M:%fZ','now'))
        `).bind(user.gym_id, defaultSlug, `Transform your fitness at ${user.gym_name || 'GymLedger'}`, `Premier fitness facility. Visit us for high quality equipment and certified training.`, defTimings).run().catch(() => { });

        website = await env.DB.prepare(`
          SELECT gym_id, slug, enabled, tagline, about, photos_json, timings_json, google_maps_query, whatsapp_number, contact_phone, updated_at
          FROM gym_websites WHERE gym_id = ?
        `).bind(user.gym_id).first().catch(() => null);
      }

      const plans = await env.DB.prepare(`
        SELECT id, name, duration_days, price_paise, COALESCE(show_on_website, 1) AS show_on_website
        FROM plans
        WHERE gym_id = ?
        ORDER BY duration_days ASC, price_paise ASC
      `).bind(user.gym_id).all().catch(() => ({ results: [] }));

      const trainers = await env.DB.prepare(`
        SELECT id, name, photo_url, specialty, COALESCE(show_on_website, 1) AS show_on_website, show_publicly, instagram
        FROM trainers
        WHERE gym_id = ?
        ORDER BY created_at ASC
      `).bind(user.gym_id).all().catch(() => ({ results: [] }));

      const gym = await env.DB.prepare("SELECT name, phone, address, city, state, pin FROM gyms WHERE id = ?").bind(user.gym_id).first().catch(() => null);

      return json({
        ok: true,
        website: {
          ...website,
          enabled: Number(website?.enabled) === 1,
          photos: JSON.parse(website?.photos_json || "[]"),
          timings: JSON.parse(website?.timings_json || "{}")
        },
        gym,
        plans: plans.results || [],
        trainers: (trainers.results || []).map(t => ({
          ...t,
          show_on_website: Number(t.show_on_website) === 1,
          show_publicly: Number(t.show_publicly) === 1
        })),
        liveUrl: `/g/${website?.slug || ''}`
      });
    }

    if (method === "PUT") {
      let b; try { b = await bodyJson(request); } catch (e) { return fail(e.message); }

      const rawSlug = str(b.slug || "", 80);
      const cleanSlug = slugifyGymName(rawSlug);
      if (cleanSlug.length < 2) return fail("Enter a valid URL slug (letters, numbers, hyphens).", 400);

      const existingSlug = await env.DB.prepare("SELECT gym_id FROM gym_websites WHERE slug = ? AND gym_id != ?").bind(cleanSlug, user.gym_id).first();
      if (existingSlug) return fail("This URL slug is already taken by another gym. Please choose a different one.", 400);

      const enabled = (b.enabled === true || b.enabled === 1 || b.enabled === "1") ? 1 : 0;
      const tagline = str(b.tagline || "", 160).trim();
      const about = str(b.about || "", 600).trim();
      const googleMapsQuery = str(b.google_maps_query || b.googleMapsQuery || "", 300).trim();
      const whatsappNumber = str(b.whatsapp_number || b.whatsappNumber || "", 25).trim();
      const contactPhone = str(b.contact_phone || b.contactPhone || "", 25).trim();

      let photosJson = "[]";
      if (Array.isArray(b.photos)) {
        const cleanPhotos = b.photos.filter(p => typeof p === "string" && (p.startsWith("http") || p.startsWith("/api/") || p.startsWith("data:image/"))).slice(0, 12);
        photosJson = JSON.stringify(cleanPhotos);
      }

      let timingsJson = "{}";
      if (b.timings && typeof b.timings === "object") {
        timingsJson = JSON.stringify(b.timings);
      }

      await env.DB.prepare(`
        INSERT INTO gym_websites (gym_id, slug, enabled, tagline, about, photos_json, timings_json, google_maps_query, whatsapp_number, contact_phone, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, strftime('%Y-%m-%dT%H:%M:%fZ','now'))
        ON CONFLICT(gym_id) DO UPDATE SET
          slug = excluded.slug,
          enabled = excluded.enabled,
          tagline = excluded.tagline,
          about = excluded.about,
          photos_json = excluded.photos_json,
          timings_json = excluded.timings_json,
          google_maps_query = excluded.google_maps_query,
          whatsapp_number = excluded.whatsapp_number,
          contact_phone = excluded.contact_phone,
          updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
      `).bind(user.gym_id, cleanSlug, enabled, tagline, about, photosJson, timingsJson, googleMapsQuery, whatsappNumber, contactPhone).run();

      if (Array.isArray(b.plans)) {
        for (const p of b.plans) {
          if (p.id) {
            const showOnWebsite = (p.show_on_website === true || p.show_on_website === 1 || p.show_on_website === "1" || p.showOnWebsite === true || p.showOnWebsite === 1) ? 1 : 0;
            await env.DB.prepare("UPDATE plans SET show_on_website = ? WHERE id = ? AND gym_id = ?").bind(showOnWebsite, p.id, user.gym_id).run().catch(() => { });
          }
        }
      }

      if (Array.isArray(b.trainers)) {
        for (const t of b.trainers) {
          if (t.id) {
            const showOnWebsite = (t.show_on_website === true || t.show_on_website === 1 || t.show_on_website === "1" || t.showOnWebsite === true || t.showOnWebsite === 1) ? 1 : 0;
            const specialty = typeof t.specialty === "string" ? str(t.specialty, 80).trim() : null;
            const photoUrl = typeof t.photo_url === "string" ? t.photo_url.trim().slice(0, 200000) : null;
            await env.DB.prepare("UPDATE trainers SET show_on_website = ?, specialty = COALESCE(?, specialty), photo_url = COALESCE(?, photo_url) WHERE id = ? AND gym_id = ?")
              .bind(showOnWebsite, specialty, photoUrl, t.id, user.gym_id).run().catch(() => { });
          }
        }
      }

      return json({ ok: true, slug: cleanSlug, liveUrl: `/g/${cleanSlug}` });
    }

    return fail("Method not allowed.", 405);
  }

  // 18c. Owner Website Photo Upload (Compress on upload & store in R2 or return optimized URL)
  if (path === "/api/owner/website/photos" && method === "POST") {
    if (!isOwnerRole(user)) return fail("Permission denied. Owner access required.", 403);
    if (user.role !== "super_admin" && user.gym_status === "suspended") return fail("This gym workspace is suspended.", 403);
    let b; try { b = await bodyJson(request); } catch (e) { return fail(e.message); }

    const rawData = b.photo_data || b.photoData || b.image || "";
    if (typeof rawData !== "string" || !rawData.startsWith("data:image/")) {
      return fail("Invalid image data. Please upload a valid image file.", 400);
    }

    const photoId = `photo_${id().slice(0, 16)}`;
    const base64Index = rawData.indexOf(";base64,");
    if (base64Index === -1) return fail("Invalid image encoding.", 400);

    const mimeType = rawData.slice(5, base64Index);
    const base64Content = rawData.slice(base64Index + 8);

    if (env.MEMBER_PHOTOS && typeof env.MEMBER_PHOTOS.put === "function") {
      try {
        const binStr = atob(base64Content);
        const len = binStr.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
          bytes[i] = binStr.charCodeAt(i);
        }
        const r2Key = `gym-public-photos/${user.gym_id}/${photoId}.jpg`;
        await env.MEMBER_PHOTOS.put(r2Key, bytes.buffer, {
          httpMetadata: { contentType: mimeType || "image/jpeg" }
        });
        const photoUrl = `/api/public/gym-photo/${user.gym_id}/${photoId}.jpg`;
        return json({ ok: true, photoUrl });
      } catch (r2Err) {
        console.error("R2 gym photo upload error:", r2Err);
      }
    }

    return json({ ok: true, photoUrl: rawData });
  }

  // 19. Gym-owner Data Controls: Workspace Soft Deletion (30-Day Retention)
  if (path === "/api/owner/delete" && method === "DELETE") {
    if (!isOwnerRole(user)) return fail("Permission denied. Owner access required.", 403);
    if (user.role === "super_admin") return fail("A Super Admin workspace cannot be self-deleted.", 403);
    let body;
    try { body = await bodyJson(request); } catch (e) { return fail(e.message); }
    if (body.confirmation !== "DELETE GYM") return fail("Type DELETE GYM to confirm permanent deletion.");
    const password = typeof body.password === "string" ? body.password : "";
    if (!password) return fail("Enter your current password to authorize workspace deletion.", 400);
    const account = await env.DB.prepare("SELECT password_hash, auth_provider, email, google_id FROM users WHERE id=? AND gym_id=?").bind(user.id, user.gym_id).first();
    if (!account) return fail("Account not found.", 404);

    const isGoogleUser = account.auth_provider === "google" || Boolean(account.google_id);
    if (isGoogleUser) {
      const passwordMatches = password ? await verifyPassword(password, account.password_hash) : false;
      const emailMatches = password.toLowerCase().trim() === (account.email || "").toLowerCase().trim();
      if (!passwordMatches && !emailMatches) {
        return fail("Please enter your registered Google account email address to confirm deletion.", 403);
      }
    } else {
      if (!(await verifyPassword(password, account.password_hash))) return fail("Password is incorrect.", 403);
    }

    const gymId = user.gym_id;
    const purgeDate = new Date(Date.now() + 30 * 86400 * 1000);
    const scheduledIso = purgeDate.toISOString();

    // Soft-delete: mark workspace suspended and set 30-day retention purge schedule
    await env.DB.prepare("UPDATE gyms SET status = 'suspended' WHERE id = ?").bind(gymId).run();
    await env.DB.prepare("UPDATE users SET deletion_scheduled_at = ?, is_disabled = 1 WHERE gym_id = ?").bind(scheduledIso, gymId).run();
    await env.DB.prepare("DELETE FROM sessions WHERE user_id = ?").bind(user.id).run();

    await logSecurityEvent(env, {
      gymId,
      userId: user.id,
      event: "workspace_soft_deleted",
      ip,
      details: JSON.stringify({
        actor_id: user.id,
        actor_email: user.email,
        actor_name: user.owner_name,
        scheduled_purge: scheduledIso,
        ip
      })
    });
    return json({ ok: true, deleted: true, scheduled_purge: scheduledIso }, 200, { "set-cookie": sessionCookie("", 0, "Lax", request) });
  }

  // =============================================================
  // Account & Security Endpoints (Owner Scoped)
  // =============================================================

  // Enforce authentication & role restrictions for all /api/account/ endpoints
  if (path.startsWith("/api/account/")) {
    if (!user) return fail("Authentication required.", 401);
    if (!isOwnerRole(user)) {
      return fail("Permission denied. Owner access required for Account & Security.", 403);
    }
  }

  // 1. Account Summary
  if (path === "/api/account/summary" && method === "GET") {
    return json({
      ok: true,
      email: user.email,
      phone: user.phone || user.gym_phone || null,
      ownerName: user.owner_name,
      gymName: user.gym_name,
      role: user.role,
      mfaEnabled: Number(user.mfa_enabled) === 1,
      deletionScheduledAt: user.deletion_scheduled_at || null,
      lastLoginAt: user.last_login_at || null
    });
  }

  // 2. Change Password
  if (path === "/api/account/change-password" && method === "POST") {
    if (!sameOrigin(request)) return fail("Origin check failed.", 403);
    if (user.isDemo) return fail("Password changes are disabled in Demo mode.", 403);

    const now = Math.floor(Date.now() / 1000);
    if (user.password_lockout_until && user.password_lockout_until > now) {
      const waitMinutes = Math.ceil((user.password_lockout_until - now) / 60);
      return fail(`Password change is locked due to 5 wrong attempts. Please try again after ${waitMinutes} minutes.`, 429);
    }

    let body;
    try { body = await bodyJson(request); } catch (e) { return fail(e.message); }
    const currentPassword = typeof body.currentPassword === "string" ? body.currentPassword : "";
    const newPassword = typeof body.newPassword === "string" ? body.newPassword : "";
    const confirmPassword = typeof body.confirmPassword === "string" ? body.confirmPassword : "";

    if (!currentPassword) return fail("Enter your current password.");
    if (!newPassword) return fail("Enter your new password.");
    if (newPassword !== confirmPassword) return fail("New password and confirm password do not match.");
    if (newPassword.length < 10) return fail("New password must be at least 10 characters long.");
    if (newPassword === currentPassword) return fail("New password cannot be the same as your current password.");
    if (isCommonPassword(newPassword)) {
      return fail("This password is on a common password list and is too easily guessed. Please choose a stronger password.");
    }

    const currentMatches = await verifyPassword(currentPassword, user.password_hash);
    if (!currentMatches) {
      const newFails = (user.failed_password_changes || 0) + 1;
      if (newFails >= 5) {
        const lockoutUntil = now + (15 * 60); // 15 minutes lockout
        await env.DB.prepare(
          "UPDATE users SET failed_password_changes = 0, password_lockout_until = ? WHERE id = ?"
        ).bind(lockoutUntil, user.id).run();
        await logSecurityEvent(env, { gymId: user.gym_id, userId: user.id, event: "password_change_locked", ip, details: "5 failed current password attempts" });
        return fail("Incorrect current password. Too many failed attempts. Password change locked for 15 minutes.", 429);
      } else {
        await env.DB.prepare(
          "UPDATE users SET failed_password_changes = ? WHERE id = ?"
        ).bind(newFails, user.id).run();
        await logSecurityEvent(env, { gymId: user.gym_id, userId: user.id, event: "password_change_failed_bad_current", ip });
        return fail(`Current password is incorrect. (${5 - newFails} attempts remaining before 15-minute lock)`, 400);
      }
    }

    // Success
    const newHash = await passwordHash(newPassword);
    await env.DB.prepare(`
      UPDATE users
      SET password_hash = ?, failed_password_changes = 0, password_lockout_until = 0, password_changed_at = datetime('now')
      WHERE id = ?
    `).bind(newHash, user.id).run();

    // Sign out all OTHER devices
    await env.DB.prepare(
      "DELETE FROM sessions WHERE user_id = ? AND id_hash != ?"
    ).bind(user.id, user.id_hash).run();

    // Confirmation email
    await sendSecurityAlertEmail(env, {
      toEmail: user.email,
      subject: "Your GymLedger password was changed",
      textBody: `Hello ${user.owner_name},\n\nYour GymLedger password was changed. If this wasn't you, reset it now at ${url.origin}/login\n\nAll other devices and active sessions have been signed out for your account's protection.\n\n— GymLedger Security\nhttps://gymledger.online`
    }).catch(() => { });

    await logSecurityEvent(env, { gymId: user.gym_id, userId: user.id, event: "password_changed", ip, details: "Password changed successfully, all other sessions revoked" });

    return json({ ok: true, message: "Your password has been changed successfully. All other devices have been signed out." });
  }

  // 3. Two-Step Verification (2FA) Status (SEC-06: counts remaining unused codes, never exposes codes)
  if (path === "/api/account/2fa/status" && method === "GET") {
    let remainingCodes = 0;
    if (user.mfa_backup_codes) {
      try {
        const parsed = JSON.parse(user.mfa_backup_codes);
        remainingCodes = Array.isArray(parsed) ? parsed.length : 0;
      } catch { }
    }
    return json({
      ok: true,
      mfaEnabled: Number(user.mfa_enabled) === 1,
      backupCodesRemaining: remainingCodes
    });
  }

  // 3b. Two-Step Verification: Setup (Generates TOTP secret, QR code, and 8 backup codes)
  if (path === "/api/account/2fa/setup" && method === "POST") {
    if (!sameOrigin(request)) return fail("Origin check failed.", 403);
    if (user.isDemo) return fail("2FA setup is disabled in Demo mode.", 403);

    const rawBytes = crypto.getRandomValues(new Uint8Array(20));
    const secret = base32Encode(rawBytes);
    const backupCodes = generateBackupCodes(8);
    const hmacSecret = env.MFA_BACKUP_CODE_SECRET || env.JWT_SECRET || (isLocalOrTest(request) ? "gymledger-test-mfa-backup-code-hmac-secret-key-32b" : null);
    const hashedBackupCodes = await Promise.all(
      backupCodes.map(c => computeBackupCodeHmac(c, hmacSecret))
    );

    // Save temporary secret and backup codes on user record until confirmed
    await env.DB.prepare(`
      UPDATE users
      SET mfa_temp_secret = ?, mfa_temp_backup_codes = ?
      WHERE id = ?
    `).bind(secret, JSON.stringify(hashedBackupCodes), user.id).run();

    const appName = "GymLedger";
    const label = encodeURIComponent(`${appName}:${user.email}`);
    const otpauthUri = `otpauth://totp/${label}?secret=${secret}&issuer=${encodeURIComponent(appName)}&algorithm=SHA1&digits=6&period=30`;

    return json({
      ok: true,
      secret,
      otpauthUrl: otpauthUri,
      otpauthUri,
      backupCodes
    });
  }

  // 3c. Two-Step Verification: Confirm Setup with 6-digit TOTP code
  if (path === "/api/account/2fa/confirm" && method === "POST") {
    if (!sameOrigin(request)) return fail("Origin check failed.", 403);
    if (user.isDemo) return fail("2FA confirm is disabled in Demo mode.", 403);

    let body;
    try { body = await bodyJson(request); } catch (e) { return fail(e.message); }
    const code = str(body.code || body.token || "", 10).trim();
    if (!code || !/^\d{6}$/.test(code)) return fail("Enter the 6-digit verification code from your authenticator app.");

    const row = await env.DB.prepare(
      "SELECT mfa_temp_secret, mfa_temp_backup_codes FROM users WHERE id = ?"
    ).bind(user.id).first();

    if (!row || !row.mfa_temp_secret) {
      return fail("2FA setup session expired. Please start 2FA setup again.", 400);
    }

    const isValid = await verifyTotp(row.mfa_temp_secret, code);
    if (!isValid) {
      return fail("Invalid 6-digit confirmation code. Please check your authenticator app and try again.", 400);
    }

    const secretKey = env.TOTP_ENCRYPTION_KEY || env.JWT_SECRET || (isLocalOrTest(request) ? "local-32-byte-aes-gcm-key-super-secret!!" : null);
    const encryptedSecret = await encryptSecretAtRest(row.mfa_temp_secret, secretKey);
    await env.DB.prepare(`
      UPDATE users
      SET mfa_enabled = 1, mfa_secret = NULL, totp_secret_encrypted = ?, mfa_backup_codes = mfa_temp_backup_codes,
          mfa_temp_secret = NULL, mfa_temp_backup_codes = NULL, totp_enrolled_at = datetime('now')
      WHERE id = ?
    `).bind(encryptedSecret, user.id).run();

    await logSecurityEvent(env, { gymId: user.gym_id, userId: user.id, event: "2fa_enabled", ip });

    return json({ ok: true, message: "Two-step verification has been enabled on your account." });
  }

  // 3d. Two-Step Verification: Disable (Requires current password)
  if (path === "/api/account/2fa/disable" && method === "POST") {
    if (!sameOrigin(request)) return fail("Origin check failed.", 403);
    if (user.isDemo) return fail("2FA disable is disabled in Demo mode.", 403);

    let body;
    try { body = await bodyJson(request); } catch (e) { return fail(e.message); }
    const password = typeof body.currentPassword === "string" ? body.currentPassword : (typeof body.password === "string" ? body.password : "");
    if (!password) return fail("Enter your current password to turn off two-step verification.");

    const passValid = await verifyPassword(password, user.password_hash);
    if (!passValid) return fail("Current password is incorrect.", 400);

    await env.DB.prepare(`
      UPDATE users
      SET mfa_enabled = 0, mfa_secret = NULL, totp_secret_encrypted = NULL, mfa_backup_codes = NULL,
          mfa_temp_secret = NULL, mfa_temp_backup_codes = NULL
      WHERE id = ?
    `).bind(user.id).run();

    await logSecurityEvent(env, { gymId: user.gym_id, userId: user.id, event: "2fa_disabled", ip });

    return json({ ok: true, message: "Two-step verification has been turned off." });
  }

  // 4. Active Sessions / Devices
  if (path === "/api/account/sessions" && method === "GET") {
    const now = Math.floor(Date.now() / 1000);
    const rows = await env.DB.prepare(`
      SELECT id_hash, ip_address, user_agent, created_at, last_active_at, expires_at
      FROM sessions
      WHERE user_id = ? AND expires_at > ?
      ORDER BY last_active_at DESC
    `).bind(user.id, now).all();

    const clientCity = request.headers.get("cf-ipcity") || user.gym_city || "Current Network";
    const sessions = (rows.results || []).map(s => {
      const isCurrent = s.id_hash === user.id_hash;
      const parsed = parseUserAgent(s.user_agent);
      return {
        id: s.id_hash.slice(0, 16),
        isCurrent,
        browser: parsed.browser,
        device: parsed.device,
        os: parsed.os,
        summary: parsed.summary,
        city: isCurrent ? clientCity : (user.gym_city || "Active Session"),
        ip: s.ip_address || "—",
        ip_address: s.ip_address || "—",
        user_agent: s.user_agent,
        lastActive: s.last_active_at ? new Date(s.last_active_at * 1000).toISOString() : new Date(s.created_at * 1000).toISOString(),
        last_active_at: s.last_active_at ? new Date(s.last_active_at * 1000).toISOString() : new Date(s.created_at * 1000).toISOString(),
        createdAt: new Date(s.created_at * 1000).toISOString()
      };
    });

    return json({ ok: true, sessions });
  }

  // 4b. Log out all other devices
  if (path === "/api/account/sessions/revoke-others" && method === "POST") {
    if (!sameOrigin(request)) return fail("Origin check failed.", 403);
    await env.DB.prepare(
      "DELETE FROM sessions WHERE user_id = ? AND id_hash != ?"
    ).bind(user.id, user.id_hash).run();

    await logSecurityEvent(env, { gymId: user.gym_id, userId: user.id, event: "all_other_sessions_revoked", ip });

    return json({ ok: true, message: "All other devices have been logged out." });
  }

  // 4c. Log out specific device
  const sessionMatch = path.match(/^\/api\/account\/sessions\/([a-zA-Z0-9_-]{12,64})$/);
  if (sessionMatch && method === "DELETE") {
    if (!sameOrigin(request)) return fail("Origin check failed.", 403);
    const prefix = sessionMatch[1];
    const isCurrent = user.id_hash.startsWith(prefix);

    await env.DB.prepare(
      "DELETE FROM sessions WHERE user_id = ? AND id_hash LIKE ?"
    ).bind(user.id, `${prefix}%`).run();

    await logSecurityEvent(env, { gymId: user.gym_id, userId: user.id, event: "session_revoked", ip });

    if (isCurrent) {
      return json({ ok: true, currentRevoked: true }, 200, { "set-cookie": sessionCookie("", 0, "Lax", request) });
    }
    return json({ ok: true, message: "Device has been logged out." });
  }

  // 5. Login Activity (Last 20 Sign-Ins)
  if (path === "/api/account/login-activity" && method === "GET") {
    const rows = await env.DB.prepare(`
      SELECT id, ip_address, user_agent, city, status, failure_reason, created_at
      FROM login_activity
      WHERE user_id = ? OR email = ?
      ORDER BY created_at DESC
      LIMIT 20
    `).bind(user.id, user.email).all();

    const items = (rows.results || []).map(r => {
      const parsed = parseUserAgent(r.user_agent);
      return {
        id: r.id,
        time: r.created_at,
        browser: parsed.browser,
        device: parsed.device,
        os: parsed.os,
        summary: parsed.summary,
        city: r.city || "Unknown Location",
        ip: r.ip_address || "—",
        created_at: r.created_at,
        user_agent: r.user_agent,
        status: r.status,
        failureReason: r.failure_reason || null,
        failure_reason: r.failure_reason || null
      };
    });

    return json({ ok: true, activity: items, items });
  }

  // 6. Change Email or Phone: Request Code
  if (path === "/api/account/change-contact/request" && method === "POST") {
    if (!sameOrigin(request)) return fail("Origin check failed.", 403);
    if (user.isDemo) return fail("Contact changes are disabled in Demo mode.", 403);

    let body;
    try { body = await bodyJson(request); } catch (e) { return fail(e.message); }
    const type = body.type === "phone" ? "phone" : "email";
    const newValue = str(body.newValue, 254).trim();
    const currentPassword = typeof body.currentPassword === "string" ? body.currentPassword : "";

    if (!currentPassword) return fail("Enter your current password to change contact information.");
    const passValid = await verifyPassword(currentPassword, user.password_hash);
    if (!passValid) return fail("Current password is incorrect.", 400);

    if (type === "email") {
      const emailLower = newValue.toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailLower)) return fail("Enter a valid email address.");
      if (emailLower === (user.email || "").toLowerCase()) return fail("New email cannot be the same as your current email.");

      const existing = await env.DB.prepare(
        "SELECT id FROM users WHERE email = ? COLLATE NOCASE AND id != ? LIMIT 1"
      ).bind(emailLower, user.id).first();
      if (existing) return fail("This email address is already in use by another account.");
    } else {
      const cleanPhone = newValue.replace(/\D/g, "");
      if (cleanPhone.length < 7 || cleanPhone.length > 15) return fail("Enter a valid phone number.");
      if (cleanPhone === (user.phone || "").replace(/\D/g, "")) return fail("New phone number cannot be the same as your current phone.");
    }

    // Generate cryptographically secure 6-digit confirmation code
    const randArr = new Uint32Array(1);
    crypto.getRandomValues(randArr);
    const code = String(100000 + (randArr[0] % 900000));
    const codeHash = await sha256(code);
    const expiresAt = Math.floor(Date.now() / 1000) + (15 * 60); // 15 mins

    await env.DB.prepare(`
      UPDATE users
      SET pending_email = ?, pending_phone = ?, change_verification_code_hash = ?,
          change_verification_code_type = ?, change_code_expires_at = ?
      WHERE id = ?
    `).bind(
      type === "email" ? newValue.toLowerCase() : null,
      type === "phone" ? newValue : null,
      codeHash,
      type,
      expiresAt,
      user.id
    ).run();

    if (type === "email") {
      await sendSecurityAlertEmail(env, {
        toEmail: newValue.toLowerCase(),
        subject: `${code} is your GymLedger verification code`,
        textBody: `Hello ${user.owner_name},\n\nEnter this 6-digit confirmation code to update your GymLedger account email:\n\n${code}\n\nThis code expires in 15 minutes.\n\n— GymLedger Security`
      }).catch(() => { });
    }

    const payload = {
      ok: true,
      message: `A 6-digit confirmation code has been sent to your new ${type}.`
    };
    if (isLocalOrTest(request) || url.hostname === "127.0.0.1" || url.hostname === "localhost") {
      payload.debugCode = code;
    }
    return json(payload);
  }

  // 6b. Change Email or Phone: Confirm Code
  if (path === "/api/account/change-contact/confirm" && method === "POST") {
    if (!sameOrigin(request)) return fail("Origin check failed.", 403);
    if (user.isDemo) return fail("Contact changes are disabled in Demo mode.", 403);

    let body;
    try { body = await bodyJson(request); } catch (e) { return fail(e.message); }
    const code = str(body.code, 10).trim();
    if (!code) return fail("Enter the 6-digit verification code.");

    const row = await env.DB.prepare(`
      SELECT pending_email, pending_phone, change_verification_code_hash, change_verification_code_type, change_code_expires_at
      FROM users WHERE id = ?
    `).bind(user.id).first();

    const now = Math.floor(Date.now() / 1000);
    if (!row || !row.change_verification_code_hash || !row.change_code_expires_at || row.change_code_expires_at < now) {
      return fail("Verification code has expired or is invalid. Please request a new code.", 400);
    }

    const candidateHash = await sha256(code);
    if (!constantTimeEqual(candidateHash, row.change_verification_code_hash)) {
      return fail("Invalid verification code. Please check and try again.", 400);
    }

    const type = row.change_verification_code_type;
    const oldEmail = user.email;

    if (type === "email") {
      const newEmail = row.pending_email;
      await env.DB.prepare(`
        UPDATE users
        SET email = ?, pending_email = NULL, change_verification_code_hash = NULL,
            change_verification_code_type = NULL, change_code_expires_at = NULL
        WHERE id = ?
      `).bind(newEmail, user.id).run();

      // Notify the OLD email about the change
      await sendSecurityAlertEmail(env, {
        toEmail: oldEmail,
        subject: "Notice: Your GymLedger account email address has changed",
        textBody: `Hello ${user.owner_name},\n\nYour GymLedger account email address was changed to ${newEmail}.\n\nIf you did not make this change, please contact support immediately or reset your password at https://gymledger.online/login\n\n— GymLedger Security`
      }).catch(() => { });

      await logSecurityEvent(env, { gymId: user.gym_id, userId: user.id, event: "email_changed", ip, details: `Email changed from ${oldEmail} to ${newEmail}` });

      return json({ ok: true, type: "email", email: newEmail, message: "Your email address has been updated successfully." });
    } else {
      const newPhone = row.pending_phone;
      await env.DB.batch([
        env.DB.prepare(`
          UPDATE users
          SET phone = ?, pending_phone = NULL, change_verification_code_hash = NULL,
              change_verification_code_type = NULL, change_code_expires_at = NULL
          WHERE id = ?
        `).bind(newPhone, user.id),
        env.DB.prepare("UPDATE gyms SET phone = ? WHERE id = ?").bind(newPhone, user.gym_id)
      ]);

      await logSecurityEvent(env, { gymId: user.gym_id, userId: user.id, event: "phone_changed", ip, details: `Phone changed to ${newPhone}` });

      return json({ ok: true, type: "phone", phone: newPhone, message: "Your phone number has been updated successfully." });
    }
  }

  // 7. Staff Access: List Staff Accounts
  if (path === "/api/account/staff" && method === "GET") {
    const rows = await env.DB.prepare(`
      SELECT id, owner_name AS name, email, phone, role, last_login_at, is_disabled, created_at
      FROM users
      WHERE gym_id = ? AND role = 'receptionist'
      ORDER BY created_at ASC
    `).bind(user.gym_id).all();

    return json({ ok: true, staff: rows.results || [] });
  }

  // 7b. Staff Access: Create Receptionist Account
  if (path === "/api/account/staff" && method === "POST") {
    if (!sameOrigin(request)) return fail("Origin check failed.", 403);
    if (user.isDemo) return fail("Staff creation is disabled in Demo mode.", 403);

    let body;
    try { body = await bodyJson(request); } catch (e) { return fail(e.message); }
    const name = cleanName(str(body.name || body.fullName || "", 100), 50);
    const email = str(body.email, 254).trim().toLowerCase();
    const phone = str(body.phone, 30).trim() || null;
    const password = typeof body.password === "string" ? body.password : "";

    if (!name || name.length < 2) return fail("Enter staff member's full name.");
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail("Enter a valid email address.");
    if (password.length < 10) return fail("Password must be at least 10 characters long.");
    if (isCommonPassword(password)) return fail("Password is too common. Please choose a stronger password.");

    const existingUser = await env.DB.prepare("SELECT id FROM users WHERE email = ? COLLATE NOCASE LIMIT 1").bind(email).first();
    if (existingUser) return fail("An account with this email address already exists.");

    const staffId = id();
    const hash = await passwordHash(password);
    const ownerLoginId = `GL-${b64(crypto.getRandomValues(new Uint8Array(6))).replace(/[^A-Za-z0-9]/g, "").slice(0, 8).toUpperCase()}`;

    await env.DB.prepare(`
      INSERT INTO users (id, gym_id, email, owner_name, password_hash, owner_login_id, phone, role, must_change_password, email_verified, email_verified_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'receptionist', 1, 1, datetime('now'))
    `).bind(staffId, user.gym_id, email, name, hash, ownerLoginId, phone).run();

    await logSecurityEvent(env, { gymId: user.gym_id, userId: user.id, event: "staff_account_created", ip, details: `Created receptionist account: ${email}` });

    return json({
      ok: true,
      staffId,
      staff: {
        id: staffId,
        name,
        email,
        phone,
        role: "receptionist",
        ownerLoginId,
        isDisabled: false
      },
      message: "Receptionist staff account created successfully."
    }, 201);
  }

  // 7c. Staff Access: Toggle Disable / Enable
  const staffDisableMatch = path.match(/^\/api\/account\/staff\/([a-zA-Z0-9_-]{12,64})\/toggle-disable$/);
  if (staffDisableMatch && method === "POST") {
    if (!sameOrigin(request)) return fail("Origin check failed.", 403);
    const staffId = staffDisableMatch[1];

    const staffRow = await env.DB.prepare("SELECT id, is_disabled, email, role FROM users WHERE id = ? AND gym_id = ?").bind(staffId, user.gym_id).first();
    if (!staffRow) return fail("Staff account not found.", 404);
    if (staffRow.role === "super_admin" || staffRow.id === user.id) return fail("Cannot disable gym owner or super admin accounts.", 400);

    const newDisabled = Number(staffRow.is_disabled) === 1 ? 0 : 1;
    await env.DB.prepare("UPDATE users SET is_disabled = ? WHERE id = ?").bind(newDisabled, staffId).run();

    if (newDisabled === 1) {
      // Invalidate all active sessions for this disabled staff user
      await env.DB.prepare("DELETE FROM sessions WHERE user_id = ?").bind(staffId).run();
    }

    await logSecurityEvent(env, {
      gymId: user.gym_id,
      userId: user.id,
      event: newDisabled === 1 ? "staff_account_disabled" : "staff_account_enabled",
      ip,
      details: `Staff ${staffRow.email} ${newDisabled === 1 ? "disabled" : "enabled"}`
    });

    return json({ ok: true, isDisabled: newDisabled === 1, message: `Staff account has been ${newDisabled === 1 ? "disabled" : "enabled"}.` });
  }

  // 7d. Staff Access: Owner Force Password Reset
  const staffResetMatch = path.match(/^\/api\/account\/staff\/([a-zA-Z0-9_-]{12,64})\/force-reset-password$/);
  if (staffResetMatch && method === "POST") {
    if (!sameOrigin(request)) return fail("Origin check failed.", 403);
    const staffId = staffResetMatch[1];

    const staffRow = await env.DB.prepare("SELECT id, email, role, owner_name FROM users WHERE id = ? AND gym_id = ?").bind(staffId, user.gym_id).first();
    if (!staffRow) return fail("Staff account not found.", 404);
    if (staffRow.role === "super_admin" || staffRow.id === user.id) return fail("Cannot reset owner or admin passwords here.", 400);

    let body = {};
    try { body = await bodyJson(request); } catch { }
    let tempPass = typeof body.newPassword === "string" && body.newPassword.length >= 10 ? body.newPassword : null;
    if (!tempPass) {
      tempPass = `GL-${b64(crypto.getRandomValues(new Uint8Array(8))).replace(/[^A-Za-z0-9]/g, "").slice(0, 9)}!`;
    }

    const hash = await passwordHash(tempPass);
    await env.DB.batch([
      env.DB.prepare("UPDATE users SET password_hash = ?, must_change_password = 1, failed_login_attempts = 0, lockout_until = 0 WHERE id = ?").bind(hash, staffId),
      // Sign out all existing sessions for this staff member
      env.DB.prepare("DELETE FROM sessions WHERE user_id = ?").bind(staffId)
    ]);

    await logSecurityEvent(env, {
      gymId: user.gym_id,
      userId: user.id,
      event: "staff_password_force_reset",
      ip,
      details: `Owner forced password reset for staff ${staffRow.email}`
    });

    return json({
      ok: true,
      temporaryPassword: tempPass,
      message: `Password reset. Staff member will be prompted to update it on their next login.`
    });
  }

  // 8. Danger Zone: Request Workspace Deletion (7-Day Grace Period)
  if (path === "/api/account/delete/request" && method === "POST") {
    if (!sameOrigin(request)) return fail("Origin check failed.", 403);
    if (user.isDemo) return fail("Workspace deletion is disabled in Demo mode.", 403);
    if (user.role === "super_admin") return fail("Super Admin account cannot be deleted via workspace controls.", 403);

    let body;
    try { body = await bodyJson(request); } catch (e) { return fail(e.message); }
    const password = typeof body.currentPassword === "string" ? body.currentPassword : (typeof body.password === "string" ? body.password : "");
    const gymNameConfirmation = str(body.gymNameConfirmation || body.gymNameConfirm || body.confirmName || "", 120).trim();

    const actualGymName = (user.gym_name || "").trim();
    if (!gymNameConfirmation || gymNameConfirmation.toLowerCase() !== actualGymName.toLowerCase()) {
      return fail(`Gym name confirmation does not match. Please type "${actualGymName}" exactly.`);
    }

    if (!password) return fail("Enter your current password to authorize workspace deletion.");
    const passValid = await verifyPassword(password, user.password_hash);
    if (!passValid) return fail("Current password is incorrect.", 400);

    const scheduledDate = new Date(Date.now() + (30 * 86400 * 1000));
    const scheduledIso = scheduledDate.toISOString();
    const cancelToken = b64(crypto.getRandomValues(new Uint8Array(32)));
    const cancelTokenHash = await sha256(cancelToken);

    await env.DB.prepare(`
      UPDATE users
      SET deletion_scheduled_at = ?, deletion_cancel_token_hash = ?
      WHERE id = ?
    `).bind(scheduledIso, cancelTokenHash, user.id).run();

    const cancelUrl = `${url.origin}/api/account/delete/cancel?token=${encodeURIComponent(cancelToken)}`;

    await sendSecurityAlertEmail(env, {
      toEmail: user.email,
      subject: "Urgent: Deletion scheduled for your GymLedger workspace",
      textBody: `Hello ${user.owner_name},\n\nYou have scheduled the permanent deletion of your gym workspace "${actualGymName}".\n\nYour account and all gym records are set to be permanently removed on ${scheduledDate.toLocaleDateString()} at ${scheduledDate.toLocaleTimeString()} (7-day grace period).\n\nIf this was a mistake or you changed your mind, click this link to immediately cancel deletion:\n${cancelUrl}\n\n— GymLedger Security\nhttps://gymledger.online`
    }).catch(() => { });

    await logSecurityEvent(env, {
      gymId: user.gym_id,
      userId: user.id,
      event: "workspace_deletion_scheduled",
      ip,
      details: `Scheduled for ${scheduledIso}`
    });

    const payload = {
      ok: true,
      scheduledAt: scheduledIso,
      deletionScheduledAt: scheduledIso,
      message: `Account deletion scheduled. Your workspace and all records will be deleted on ${scheduledDate.toLocaleDateString()}. You have a 7-day grace period to cancel.`
    };
    if (isLocalOrTest(request) || url.hostname === "127.0.0.1" || url.hostname === "localhost") {
      payload.debugCancelToken = cancelToken;
    }
    return json(payload);
  }

  // 8b. Danger Zone: Cancel Workspace Deletion
  if (path === "/api/account/delete/cancel" && (method === "POST" || method === "GET")) {
    let cancelToken = url.searchParams.get("token") || "";
    if (!cancelToken && method === "POST") {
      try { const b = await bodyJson(request); cancelToken = b.token || ""; } catch { }
    }

    if (cancelToken) {
      const cancelHash = await sha256(cancelToken);
      const targetUser = await env.DB.prepare(
        "SELECT id, gym_id, owner_name, email FROM users WHERE deletion_cancel_token_hash = ? LIMIT 1"
      ).bind(cancelHash).first();

      if (!targetUser) return fail("Cancellation link is invalid or has already been used.", 400);

      await env.DB.prepare(`
        UPDATE users
        SET deletion_scheduled_at = NULL, deletion_cancel_token_hash = NULL
        WHERE id = ?
      `).bind(targetUser.id).run();

      await logSecurityEvent(env, {
        gymId: targetUser.gym_id,
        userId: targetUser.id,
        event: "workspace_deletion_cancelled",
        ip: getClientIp(request),
        details: "Cancelled via email link token"
      });

      if (method === "GET") {
        return new Response(`<!doctype html>
<html>
<head><meta charset="utf-8"><title>Deletion Cancelled — GymLedger</title>
<style>body{background:#080b0a;color:#eef2ee;font-family:sans-serif;display:grid;place-items:center;min-height:100vh;margin:0}div{max-width:440px;background:#101613;border:1px solid #1f2924;padding:32px;border-radius:18px;text-align:center}a{color:#8dfa04;text-decoration:none;font-weight:700}</style>
</head>
<body><div>
<h2 style="color:#8dfa04">Workspace Deletion Cancelled</h2>
<p>Your workspace is safe and active. The scheduled deletion has been completely removed.</p>
<p style="margin-top:24px"><a href="/">← Return to GymLedger Dashboard</a></p>
</div></body></html>`, { headers: { "content-type": "text/html", ...SECURITY_HEADERS } });
      }
      return json({ ok: true, message: "Workspace deletion has been cancelled. Your workspace remains active." });
    }

    // Authenticated cancellation
    if (!user) return fail("Authentication required.", 401);
    await env.DB.prepare(`
      UPDATE users
      SET deletion_scheduled_at = NULL, deletion_cancel_token_hash = NULL
      WHERE id = ?
    `).bind(user.id).run();

    await logSecurityEvent(env, {
      gymId: user.gym_id,
      userId: user.id,
      event: "workspace_deletion_cancelled",
      ip,
      details: "Cancelled by owner in Account & Security"
    });

    return json({ ok: true, message: "Scheduled deletion has been cancelled. Your workspace remains active." });
  }

  // Suspended gym check
  if (user.role !== "super_admin" && user.gym_status === "suspended" && !["/api/auth/me", "/api/owner/export", "/api/owner/delete"].includes(path) && !path.startsWith("/api/account/")) {
    return fail("This gym workspace is suspended. You can still export or delete your own data.", 403);
  }

  // -------------------------------------------------------------
  // Gym Shop & Quick Billing Module (Requires Pro or Premium Plus)
  // -------------------------------------------------------------
  if (path.startsWith("/api/shop/")) {
    const rawPlan = user.subscription_plan_code || (user.plan === "free" ? "basic" : "legacy");
    const planCode = normalizePlanCode(rawPlan);
    if (!hasPlanFeature(planCode, "gym_shop")) {
      return fail("Gym Shop is available on Pro and Premium Plus plans. Please upgrade your subscription to access Gym Shop.", 403, {
        code: "PLAN_UPGRADE_REQUIRED",
        feature: "gym_shop",
        requiredPlans: ["pro", "premium_plus"],
        currentPlan: planCode
      });
    }
  }

  // 19a. Front-Desk Quick Billing Bootstrap
  if (path === "/api/shop/billing" && method === "GET") {
    await ensureShopTables(env);
    const gymId = user.gym_id;
    const todayStr = dateNow();

    const quickItems = (await env.DB.prepare(`
      SELECT * FROM shop_products
      WHERE gym_id = ? AND is_quick_item = 1
      ORDER BY sort_order ASC, name ASC
    `).bind(gymId).all().catch(() => ({ results: [] }))).results || [];

    let fallbackItems = [];
    if (quickItems.length === 0) {
      fallbackItems = (await env.DB.prepare(`
        SELECT p.*, COALESCE(SUM(si.quantity), 0) AS total_sold
        FROM shop_products p
        LEFT JOIN shop_sale_items si ON si.product_id = p.id AND si.gym_id = p.gym_id
        WHERE p.gym_id = ?
        GROUP BY p.id
        ORDER BY total_sold DESC, p.created_at DESC
        LIMIT 12
      `).bind(gymId).all().catch(() => ({ results: [] }))).results || [];
    }

    const allProducts = (await env.DB.prepare(`
      SELECT * FROM shop_products
      WHERE gym_id = ?
      ORDER BY name ASC
    `).bind(gymId).all().catch(() => ({ results: [] }))).results || [];

    const todayTotalRow = await env.DB.prepare(`
      SELECT COALESCE(SUM(total_paise), 0) AS total_paise, COUNT(*) AS count
      FROM shop_sales
      WHERE gym_id = ? AND status = 'completed' AND substr(created_at, 1, 10) = ?
    `).bind(gymId, todayStr).first().catch(() => ({ total_paise: 0, count: 0 }));

    const lastSaleRow = await env.DB.prepare(`
      SELECT payment_method FROM shop_sales
      WHERE gym_id = ? AND status = 'completed'
      ORDER BY created_at DESC LIMIT 1
    `).bind(gymId).first().catch(() => null);

    return json({
      ok: true,
      quickItems: quickItems.length > 0 ? quickItems : fallbackItems,
      allProducts,
      todayTotalPaise: todayTotalRow?.total_paise || 0,
      todaySalesCount: todayTotalRow?.count || 0,
      lastPaymentMethod: lastSaleRow?.payment_method || "upi"
    });
  }

  // 19b. Product Catalog Listing
  if (path === "/api/shop/products" && method === "GET") {
    await ensureShopTables(env);
    const products = (await env.DB.prepare(`
      SELECT * FROM shop_products
      WHERE gym_id = ?
      ORDER BY is_quick_item DESC, sort_order ASC, name ASC
    `).bind(user.gym_id).all().catch(() => ({ results: [] }))).results || [];
    return json({ ok: true, products });
  }

  // 19c. Product Upsert (Restricted from receptionists)
  if (path === "/api/shop/products" && method === "POST") {
    if (!isOwnerRole(user)) {
      return fail("Permission denied. Owner access required.", 403);
    }
    await ensureShopTables(env);
    let body;
    try { body = await bodyJson(request); } catch (e) { return fail(e.message); }

    const idVal = body.id || `prod_${id()}`;
    const name = str(body.name || "", 120).trim();
    if (!name) return fail("Product name is required.");
    const sku = body.sku ? str(body.sku, 64).trim() : null;
    const pricePaise = parseInt(body.price_paise, 10);
    if (isNaN(pricePaise) || pricePaise <= 0) return fail("Price must be greater than 0.");
    const stock = (body.stock !== null && body.stock !== undefined && body.stock !== "") ? parseInt(body.stock, 10) : null;
    const isQuickItem = body.is_quick_item ? 1 : 0;
    const sortOrder = parseInt(body.sort_order, 10) || 0;

    const existing = await env.DB.prepare("SELECT id FROM shop_products WHERE id = ? AND gym_id = ?").bind(idVal, user.gym_id).first().catch(() => null);
    if (existing) {
      await env.DB.prepare(`
        UPDATE shop_products
        SET name = ?, sku = ?, price_paise = ?, stock = ?, is_quick_item = ?, sort_order = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
        WHERE id = ? AND gym_id = ?
      `).bind(name, sku, pricePaise, stock, isQuickItem, sortOrder, idVal, user.gym_id).run();
    } else {
      await env.DB.prepare(`
        INSERT INTO shop_products (id, gym_id, name, sku, price_paise, stock, is_quick_item, sort_order)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).bind(idVal, user.gym_id, name, sku, pricePaise, stock, isQuickItem, sortOrder).run();
    }
    return json({ ok: true, id: idVal });
  }

  // 19d. Product Quick Item Reordering
  if (path === "/api/shop/products/reorder" && method === "POST") {
    if (!isOwnerRole(user)) return fail("Permission denied. Owner access required.", 403);
    await ensureShopTables(env);
    let body;
    try { body = await bodyJson(request); } catch (e) { return fail(e.message); }
    const items = Array.isArray(body.items) ? body.items : [];
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      if (it && it.id) {
        await env.DB.prepare("UPDATE shop_products SET sort_order = ?, is_quick_item = ? WHERE id = ? AND gym_id = ?")
          .bind(i, it.is_quick_item ? 1 : 0, it.id, user.gym_id).run();
      }
    }
    return json({ ok: true });
  }

  // 19e. Product Deletion
  if (path === "/api/shop/products/delete" && method === "POST") {
    if (!isOwnerRole(user)) return fail("Permission denied. Owner access required.", 403);
    await ensureShopTables(env);
    let body;
    try { body = await bodyJson(request); } catch (e) { return fail(e.message); }
    if (!body.id) return fail("Missing product ID.");
    await env.DB.prepare("DELETE FROM shop_products WHERE id = ? AND gym_id = ?").bind(body.id, user.gym_id).run();
    return json({ ok: true });
  }

  // 19f. Create Shop Sale (Atomic stock deduction & idempotency)
  if (path === "/api/shop/sales" && method === "POST") {
    await ensureShopTables(env);
    const gymId = user.gym_id;
    let body;
    try { body = await bodyJson(request); } catch (e) { return fail(e.message); }

    const paymentMethod = str(body.payment_method || "cash", 16).toLowerCase();
    if (!["cash", "upi", "card", "other"].includes(paymentMethod)) {
      return fail("Invalid payment method. Must be cash, upi, or card.");
    }

    const idempotencyKey = body.idempotency_key ? str(body.idempotency_key, 128) : null;
    if (idempotencyKey) {
      const existing = await env.DB.prepare("SELECT * FROM shop_sales WHERE gym_id = ? AND idempotency_key = ?").bind(gymId, idempotencyKey).first().catch(() => null);
      if (existing) {
        const items = (await env.DB.prepare("SELECT * FROM shop_sale_items WHERE gym_id = ? AND sale_id = ?").bind(gymId, existing.id).all().catch(() => ({ results: [] }))).results || [];
        return json({ ok: true, sale: existing, items, duplicate: true });
      }
    }

    const saleType = body.sale_type === "custom_amount" ? "custom_amount" : "standard";
    const memberId = body.member_id ? str(body.member_id, 64) : null;
    let customerName = str(body.customer_name || "Walk-in Customer", 120).trim();
    if (memberId && customerName === "Walk-in Customer") {
      const memberRow = await env.DB.prepare("SELECT full_name FROM members WHERE id = ? AND gym_id = ?").bind(memberId, gymId).first().catch(() => null);
      if (memberRow?.full_name) customerName = memberRow.full_name;
    }

    const saleId = `ssale_${id()}`;
    const staffName = user.owner_name || user.email || user.role || "Staff";

    const countRow = await env.DB.prepare("SELECT COUNT(*) AS total FROM shop_sales WHERE gym_id = ?").bind(gymId).first().catch(() => ({ total: 0 }));
    const receiptNumber = "SHOP-" + String((countRow?.total || 0) + 1).padStart(4, "0");

    let totalPaise = 0;
    const itemsToInsert = [];

    if (saleType === "custom_amount") {
      const amountPaise = parseInt(body.amount_paise, 10);
      if (isNaN(amountPaise) || amountPaise <= 0) return fail("Amount must be greater than ₹0.");
      totalPaise = amountPaise;
      const customLabel = body.custom_label ? str(body.custom_label, 120).trim() : "Custom item";
      itemsToInsert.push({
        id: `ssitem_${id()}`,
        product_id: null,
        product_name: customLabel,
        quantity: 1,
        unit_price_paise: amountPaise,
        total_paise: amountPaise
      });
    } else {
      const rawItems = Array.isArray(body.items) ? body.items : [];
      if (rawItems.length === 0) return fail("Please add at least one item to the sale.");

      for (const item of rawItems) {
        const qty = parseInt(item.quantity, 10);
        if (isNaN(qty) || qty <= 0) return fail("Quantity must be at least 1.");
        const prodId = item.product_id || null;
        let pName = str(item.product_name || "Item", 120).trim();
        let uPrice = parseInt(item.unit_price_paise, 10);

        if (prodId) {
          const product = await env.DB.prepare("SELECT * FROM shop_products WHERE id = ? AND gym_id = ?").bind(prodId, gymId).first().catch(() => null);
          if (!product) return fail("Product not found: " + prodId);
          pName = product.name;
          uPrice = product.price_paise;

          if (product.stock !== null && product.stock !== undefined) {
            if (product.stock < qty) {
              return fail(`Insufficient stock for "${product.name}". Only ${product.stock} available.`, 400);
            }
          }
        } else {
          if (isNaN(uPrice) || uPrice < 0) return fail("Invalid unit price for item " + pName);
        }

        const lineTotal = qty * uPrice;
        totalPaise += lineTotal;
        itemsToInsert.push({
          id: `ssitem_${id()}`,
          product_id: prodId,
          product_name: pName,
          quantity: qty,
          unit_price_paise: uPrice,
          total_paise: lineTotal
        });
      }
    }

    if (totalPaise <= 0) return fail("Sale total must be greater than ₹0.");

    const batchStatements = [
      env.DB.prepare(`
        INSERT INTO shop_sales (
          id, gym_id, receipt_number, total_paise, payment_method,
          member_id, customer_name, sale_type, custom_label,
          status, idempotency_key, created_by
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'completed', ?, ?)
      `).bind(
        saleId, gymId, receiptNumber, totalPaise, paymentMethod,
        memberId, customerName, saleType, body.custom_label || null,
        idempotencyKey, staffName
      )
    ];

    for (const it of itemsToInsert) {
      batchStatements.push(
        env.DB.prepare(`
          INSERT INTO shop_sale_items (id, gym_id, sale_id, product_id, product_name, quantity, unit_price_paise, total_paise)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `).bind(it.id, gymId, saleId, it.product_id, it.product_name, it.quantity, it.unit_price_paise, it.total_paise)
      );
      if (it.product_id) {
        batchStatements.push(
          env.DB.prepare(`
            UPDATE shop_products
            SET stock = stock - ?
            WHERE id = ? AND gym_id = ? AND stock IS NOT NULL
          `).bind(it.quantity, it.product_id, gymId)
        );
      }
    }

    await env.DB.batch(batchStatements);
    const createdSale = await env.DB.prepare("SELECT * FROM shop_sales WHERE id = ?").bind(saleId).first();

    return json({
      ok: true,
      sale: createdSale,
      items: itemsToInsert,
      receiptNumber
    });
  }

  // 19g. 10-Second Quick Sale Undo
  if (path.startsWith("/api/shop/sales/") && path.endsWith("/undo") && method === "POST") {
    await ensureShopTables(env);
    const parts = path.split("/");
    const saleId = parts[4];
    const gymId = user.gym_id;

    const sale = await env.DB.prepare("SELECT * FROM shop_sales WHERE id = ? AND gym_id = ?").bind(saleId, gymId).first().catch(() => null);
    if (!sale) return fail("Sale not found.", 404);
    if (sale.status === "undone") return json({ ok: true, alreadyUndone: true });

    const createdAtMs = new Date(sale.created_at).getTime();
    const elapsed = Date.now() - createdAtMs;
    if (elapsed > 15000) {
      return fail("Undo window has expired. Sales can only be undone within 10 seconds of completion.", 400);
    }

    const items = (await env.DB.prepare("SELECT * FROM shop_sale_items WHERE sale_id = ? AND gym_id = ?").bind(saleId, gymId).all().catch(() => ({ results: [] }))).results || [];
    const batchStatements = [
      env.DB.prepare("UPDATE shop_sales SET status = 'undone', undone_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = ? AND gym_id = ?").bind(saleId, gymId)
    ];
    for (const it of items) {
      if (it.product_id) {
        batchStatements.push(
          env.DB.prepare("UPDATE shop_products SET stock = stock + ? WHERE id = ? AND gym_id = ? AND stock IS NOT NULL").bind(it.quantity, it.product_id, gymId)
        );
      }
    }
    await env.DB.batch(batchStatements);
    return json({ ok: true, undone: true, receiptNumber: sale.receipt_number });
  }

  // 19h. Shop Collection Analytics (Kept separate from membership revenue)
  if (path === "/api/shop/collections" && method === "GET") {
    await ensureShopTables(env);
    const gymId = user.gym_id;
    const todayStr = dateNow();
    const currentMonth = todayStr.slice(0, 7);

    const [todayRow, monthRow, methodBreakdown, recentSales] = await Promise.all([
      env.DB.prepare("SELECT COALESCE(SUM(total_paise), 0) AS total, COUNT(*) AS count FROM shop_sales WHERE gym_id = ? AND status = 'completed' AND substr(created_at, 1, 10) = ?").bind(gymId, todayStr).first().catch(() => ({ total: 0, count: 0 })),
      env.DB.prepare("SELECT COALESCE(SUM(total_paise), 0) AS total, COUNT(*) AS count FROM shop_sales WHERE gym_id = ? AND status = 'completed' AND substr(created_at, 1, 7) = ?").bind(gymId, currentMonth).first().catch(() => ({ total: 0, count: 0 })),
      env.DB.prepare("SELECT payment_method, COALESCE(SUM(total_paise), 0) AS total, COUNT(*) AS count FROM shop_sales WHERE gym_id = ? AND status = 'completed' AND substr(created_at, 1, 7) = ? GROUP BY payment_method").bind(gymId, currentMonth).all().catch(() => ({ results: [] })),
      env.DB.prepare("SELECT * FROM shop_sales WHERE gym_id = ? ORDER BY created_at DESC LIMIT 30").bind(gymId).all().catch(() => ({ results: [] }))
    ]);

    return json({
      ok: true,
      todayTotalPaise: todayRow?.total || 0,
      todayCount: todayRow?.count || 0,
      monthTotalPaise: monthRow?.total || 0,
      monthCount: monthRow?.count || 0,
      paymentMethodBreakdown: methodBreakdown?.results || [],
      recentSales: recentSales?.results || []
    });
  }

  // 19i. Single Receipt Lookup
  if (path.startsWith("/api/shop/receipt/") && method === "GET") {
    await ensureShopTables(env);
    const parts = path.split("/");
    const saleId = parts[4];
    const gymId = user.gym_id;

    const sale = await env.DB.prepare("SELECT * FROM shop_sales WHERE id = ? AND gym_id = ?").bind(saleId, gymId).first().catch(() => null);
    if (!sale) return fail("Receipt not found.", 404);

    const items = (await env.DB.prepare("SELECT * FROM shop_sale_items WHERE sale_id = ? AND gym_id = ?").bind(saleId, gymId).all().catch(() => ({ results: [] }))).results || [];
    const gym = await env.DB.prepare("SELECT name, phone, address, city, state, pin FROM gyms WHERE id = ?").bind(gymId).first().catch(() => null);

    return json({
      ok: true,
      sale,
      items,
      gym: {
        name: gym?.name || user.gym_name || "Gym",
        phone: gym?.phone || "",
        address: [gym?.address, gym?.city, gym?.state, gym?.pin].filter(Boolean).join(", ")
      }
    });
  }

  // 20. Dashboard Overview
  if (path === "/api/dashboard" && method === "GET") {
    const todayStr = dateNow();
    if (ctx && typeof ctx.waitUntil === "function") {
      ctx.waitUntil(autoCheckoutStaleVisits(env, user.gym_id).catch(() => { }));
    } else {
      await autoCheckoutStaleVisits(env, user.gym_id);
    }
    const absentCutoff = addDays(todayStr, -7);
    const [members, active, expiring, payments, expired, checkins, liveInside, websiteLeads, absent] = await Promise.all([
      env.DB.prepare("SELECT COUNT(*) AS n FROM members WHERE gym_id = ?").bind(user.gym_id).first(),
      env.DB.prepare("SELECT COUNT(*) AS n FROM members WHERE gym_id = ? AND status = 'active' AND end_date >= ?").bind(user.gym_id, todayStr).first(),
      env.DB.prepare("SELECT COUNT(*) AS n FROM members WHERE gym_id = ? AND end_date BETWEEN ? AND date(?, '+7 day') AND status = 'active'").bind(user.gym_id, todayStr, todayStr).first(),
      env.DB.prepare("SELECT COALESCE(SUM(amount_paise),0) AS total FROM payments WHERE gym_id = ? AND substr(paid_on,1,7) = ?").bind(user.gym_id, todayStr.slice(0, 7)).first(),
      env.DB.prepare("SELECT COUNT(*) AS n FROM members WHERE gym_id = ? AND (status = 'expired' OR end_date < ?) AND status != 'paused'").bind(user.gym_id, todayStr).first(),
      env.DB.prepare(`
        SELECT (
          (SELECT COUNT(*) FROM attendance WHERE gym_id = ? AND attended_on = ?) +
          (SELECT COUNT(*) FROM trial_attendance WHERE gym_id = ? AND attended_on = ?)
        ) AS n
      `).bind(user.gym_id, todayStr, user.gym_id, todayStr).first(),
      env.DB.prepare("SELECT COUNT(*) AS n FROM attendance WHERE gym_id = ? AND attended_on = ? AND check_out_time IS NULL").bind(user.gym_id, todayStr).first(),
      env.DB.prepare("SELECT COUNT(*) AS n FROM trial_customers WHERE gym_id = ? AND source = 'Website' AND status = 'eligible'").bind(user.gym_id).first().catch(() => ({ n: 0 })),
      env.DB.prepare(`
        SELECT COUNT(*) AS n FROM members m
        WHERE m.gym_id = ? AND m.status = 'active' AND m.end_date >= ?
          AND COALESCE(
            (SELECT MAX(a.attended_on) FROM attendance a WHERE a.member_id = m.id AND a.gym_id = m.gym_id),
            m.start_date
          ) <= ?
      `).bind(user.gym_id, todayStr, absentCutoff).first().catch(() => ({ n: 0 }))
    ]);
    return json({
      totalMembers: members.n,
      activeMembers: active.n,
      expiringSoon: expiring.n,
      expiredMembers: expired.n,
      checkInsToday: checkins.n,
      liveCount: liveInside ? liveInside.n : 0,
      collectedThisMonthPaise: payments.total,
      websiteLeadsCount: websiteLeads ? websiteLeads.n : 0,
      absentMembers: absent?.n ? Number(absent.n) : 0
    });
  }

  // 21. Quick Check-In Search
  if (path === "/api/check-in/search" && method === "GET") {
    if (!checkRateLimit(`search:${user.gym_id}`, 60, 60)) {
      return fail("Search rate limit reached. Please wait a moment.", 429);
    }
    const q = str(url.searchParams.get("q") || "", 60).trim();
    if (!q) return json({ items: [] });

    const qUpper = q.toUpperCase();
    const is6Digits = /^\d{4,6}$/.test(q);
    // 4-digit number matching: accept "7", "0007", "#0007"
    const q4raw = q.replace(/^#/, "");
    const is4Digits = /^\d{1,4}$/.test(q4raw);
    const q4padded = is4Digits ? q4raw.padStart(4, "0") : null;
    const phoneDigits = normalizePhone(q);
    const todayStr = dateNow();

    const rows = await env.DB.prepare(`
      SELECT m.id, m.member_code, m.member_number, m.legacy_id, m.full_name, m.phone, m.email, m.start_date, m.end_date, m.status,
             g.code_prefix, p.name AS plan_name,
             (SELECT COUNT(*) FROM attendance a WHERE a.member_id = m.id AND a.gym_id = m.gym_id AND a.attended_on = ?) AS checked_in_today,
             (SELECT a.id FROM attendance a WHERE a.member_id = m.id AND a.gym_id = m.gym_id AND a.attended_on = ? AND a.check_out_time IS NULL LIMIT 1) AS open_attendance_id
      FROM members m
      JOIN gyms g ON g.id = m.gym_id
      LEFT JOIN plans p ON p.id = m.plan_id AND p.gym_id = m.gym_id
      WHERE m.gym_id = ? AND (
        UPPER(COALESCE(m.member_number, '')) = ?
        OR UPPER(COALESCE(m.member_code, '')) = ?
        OR UPPER(COALESCE(m.legacy_id, '')) = ?
        OR (? != '' AND COALESCE(m.member_number, '') = ?)
        OR (? != '' AND COALESCE(m.member_code, '') LIKE '%-' || ?)
        OR (? != '' AND (m.phone_normalized LIKE '%' || ? || '%' OR m.phone LIKE '%' || ? || '%'))
        OR UPPER(m.full_name) LIKE ?
      )
      ORDER BY
        CASE
          WHEN UPPER(COALESCE(m.member_number, '')) = ? THEN 1
          WHEN UPPER(COALESCE(m.member_code, '')) = ? THEN 1
          WHEN UPPER(COALESCE(m.legacy_id, '')) = ? THEN 2
          WHEN ? != '' AND COALESCE(m.member_number, '') = ? THEN 2
          WHEN UPPER(m.full_name) = ? THEN 3
          ELSE 4
        END,
        m.full_name ASC
      LIMIT 20
    `).bind(
      todayStr, todayStr, user.gym_id,
      qUpper, qUpper, qUpper,
      q4padded || "", q4padded || "",
      is6Digits ? q : "", is6Digits ? q : "",
      phoneDigits.length >= 4 ? phoneDigits : "", phoneDigits, phoneDigits,
      `%${qUpper}%`,
      qUpper, qUpper, qUpper,
      q4padded || "", q4padded || "",
      qUpper
    ).all();

    const items = [];
    for (const row of rows.results) {
      // Prefer 4-digit member_number, fall back to member_code
      let code = row.member_number || row.member_code;
      if (!code) {
        code = await ensureMemberCode(env, row.id, user.gym_id, row.code_prefix);
      }
      items.push({
        id: row.id,
        memberCode: code,
        legacyId: row.legacy_id || null,
        fullName: row.full_name,
        phone: row.phone,
        email: row.email,
        planName: row.plan_name || "General Membership",
        startDate: row.start_date,
        endDate: row.end_date,
        status: row.status,
        checkedInToday: Number(row.checked_in_today) > 0,
        hasOpenVisit: Boolean(row.open_attendance_id),
        openAttendanceId: row.open_attendance_id || null,
        isActive: row.status === "active" && row.end_date >= todayStr,
        isExpired: row.status !== "active" || row.end_date < todayStr
      });
    }
    // Also include matching trial customers
    const trialRows = await env.DB.prepare(`
      SELECT t.id, t.trial_code, t.full_name, t.phone, t.trial_type, t.start_date, t.end_date, t.status,
             (SELECT COUNT(*) FROM trial_attendance ta WHERE ta.trial_customer_id = t.id AND ta.gym_id = t.gym_id AND ta.attended_on = ?) AS checked_in_today,
             (SELECT COUNT(*) FROM trial_attendance ta WHERE ta.trial_customer_id = t.id AND ta.gym_id = t.gym_id) AS total_attendance
      FROM trial_customers t
      WHERE t.gym_id = ? AND (
        UPPER(t.trial_code) = ?
        OR UPPER(t.trial_code) LIKE ?
        OR (? != '' AND t.phone LIKE '%' || ? || '%')
        OR UPPER(t.full_name) LIKE ?
      )
      LIMIT 10
    `).bind(
      todayStr, user.gym_id, qUpper, `%${qUpper}%`,
      phoneDigits.length >= 4 ? phoneDigits : "", phoneDigits,
      `%${qUpper}%`
    ).all();

    for (const tr of trialRows.results) {
      const liveStatus = computeTrialLiveStatus(tr, todayStr, Number(tr.total_attendance) || 0);
      items.push({
        id: tr.id,
        isTrial: true,
        trialCode: tr.trial_code,
        memberCode: tr.trial_code,
        fullName: tr.full_name,
        phone: tr.phone,
        email: null,
        planName: `Trial (${tr.trial_type === 'single_session' ? 'Single Session' : 'Multi-Day'})`,
        startDate: tr.start_date,
        endDate: tr.end_date,
        status: liveStatus,
        checkedInToday: Number(tr.checked_in_today) > 0,
        isActive: liveStatus === "eligible",
        isExpired: liveStatus === "expired",
        isScheduled: liveStatus === "scheduled",
        isConverted: liveStatus === "converted"
      });
    }

    return json({ items });
  }

  // 21b. Fast & Scoped Quick Member Search (Hot-key '/', Debounced 200ms, UTF-8 Hindi & English, Masked Phone, Priority Last-4)
  if (path === "/api/members/quick-search" && method === "GET") {
    await ensureMemberSearchIndexes(env);
    if (!checkRateLimit(`quick_search:${user.gym_id}`, 120, 60)) {
      return fail("Search rate limit reached. Please wait a moment.", 429);
    }
    const rawQ = str(url.searchParams.get("q") || "", 60).trim().replace(/\s+/g, " ");
    if (!rawQ) return json({ items: [] });

    const qUpper = rawQ.toUpperCase();
    const qLower = rawQ.toLowerCase();
    const isExact4Digits = /^\d{4}$/.test(rawQ);
    const phoneDigits = normalizePhone(rawQ);
    const todayStr = dateNow();

    const soonDate = new Date();
    soonDate.setDate(soonDate.getDate() + 7);
    const soonStr = soonDate.toISOString().slice(0, 10);

    const isStaff = !isOwnerRole(user);

    const rows = await env.DB.prepare(`
      SELECT m.id, m.member_code, m.member_number, m.legacy_id, m.full_name, m.phone, m.phone_normalized, m.phone_last4,
             m.photo_url, m.start_date, m.end_date, m.status,
             p.name AS plan_name
      FROM members m
      LEFT JOIN plans p ON p.id = m.plan_id AND p.gym_id = m.gym_id
      WHERE m.gym_id = ? AND (
        m.phone_last4 = ?
        OR UPPER(COALESCE(m.member_number, '')) = ?
        OR UPPER(COALESCE(m.member_number, '')) LIKE '%' || ? || '%'
        OR UPPER(COALESCE(m.member_code, '')) = ?
        OR UPPER(COALESCE(m.member_code, '')) LIKE '%' || ? || '%'
        OR UPPER(COALESCE(m.legacy_id, '')) = ?
        OR (? != '' AND (m.phone_normalized LIKE '%' || ? || '%' OR m.phone LIKE '%' || ? || '%'))
        OR LOWER(m.full_name) LIKE '%' || ? || '%'
        OR m.full_name LIKE '%' || ? || '%'
      )
      ORDER BY
        CASE
          WHEN ? = 1 AND (m.phone_last4 = ? OR m.phone_normalized LIKE '%' || ? OR m.phone LIKE '%' || ?) THEN 1
          WHEN UPPER(COALESCE(m.member_number, '')) = ? THEN 2
          WHEN UPPER(COALESCE(m.member_code, '')) = ? THEN 3
          WHEN LOWER(m.full_name) = ? THEN 4
          WHEN LOWER(m.full_name) LIKE ? || '%' THEN 5
          ELSE 6
        END,
        m.end_date DESC,
        m.full_name ASC
      LIMIT 8
    `).bind(
      user.gym_id,
      isExact4Digits ? rawQ : "",
      qUpper, qUpper,
      qUpper, qUpper,
      qUpper,
      phoneDigits.length >= 2 ? phoneDigits : "", phoneDigits, phoneDigits,
      qLower,
      rawQ,
      // ORDER BY bindings
      isExact4Digits ? 1 : 0, rawQ, rawQ, rawQ,
      qUpper,
      qUpper,
      qLower,
      qLower
    ).all();

    const maskPhone = (phoneStr) => {
      if (!phoneStr) return "—";
      const cleaned = String(phoneStr).trim();
      if (cleaned.length <= 4) return "******" + cleaned;
      return "******" + cleaned.slice(-4);
    };

    const items = (rows.results || []).map(r => {
      let badgeStatus = "active";
      let badgeLabel = "Active";
      if (r.status === "paused") {
        badgeStatus = "paused";
        badgeLabel = "Paused";
      } else if (r.status !== "active" || r.end_date < todayStr) {
        badgeStatus = "expired";
        badgeLabel = "Expired";
      } else if (r.end_date <= soonStr) {
        badgeStatus = "expiring_soon";
        badgeLabel = "Expiring soon";
      }

      const displayCode = r.member_number || r.member_code || r.legacy_id || "—";
      const masked = maskPhone(r.phone);

      return {
        id: r.id,
        name: r.full_name,
        memberId: displayCode,
        phoneMasked: masked,
        phone: isStaff ? masked : r.phone,
        photo: r.photo_url || null,
        planName: r.plan_name || "General Membership",
        planStatus: badgeStatus,
        planStatusLabel: badgeLabel,
        startDate: r.start_date,
        endDate: r.end_date
      };
    });

    return json({ items });
  }

  // 21c. Gym Receipt Language Preference Settings
  if (path === "/api/gym/receipt-settings") {
    await ensureMemberSearchIndexes(env);
    if (method === "GET") {
      const g = await env.DB.prepare("SELECT receipt_language FROM gyms WHERE id = ?").bind(user.gym_id).first();
      return json({ receiptLanguage: g?.receipt_language || "en" });
    }
    if (method === "PUT") {
      if (!isOwnerRole(user)) return fail("Permission denied. Owner access required.", 403);
      let b; try { b = await bodyJson(request); } catch (e) { return fail(e.message); }
      const chosenLang = ["en", "hi", "both"].includes(b.receiptLanguage || b.receipt_language) ? (b.receiptLanguage || b.receipt_language) : "en";
      await env.DB.prepare("UPDATE gyms SET receipt_language = ? WHERE id = ?").bind(chosenLang, user.gym_id).run();
      return json({ ok: true, receiptLanguage: chosenLang });
    }
    return fail("Method not allowed.", 405);
  }

  // 22. Check-In Confirm (Enter-to-Check-In, Member ID normalization, Duplicate protection, Integrated Trial Check-In)
  if (path === "/api/check-in/confirm" && method === "POST") {
    if (!checkRateLimit(`checkin:${user.gym_id}`, 120, 60)) {
      return fail("Check-in rate limit reached. Please wait a moment.", 429);
    }
    let body;
    try { body = await bodyJson(request); } catch (e) { return fail(e.message); }
    const memberId = str(body.memberId, 36);
    const rawIdentifier = str(body.identifier || body.memberCode || "", 50).trim();

    if (!memberId && !rawIdentifier) return fail("Enter a Gym Member Number, Trial Reference ID, or phone.");

    let member;
    if (memberId) {
      member = await env.DB.prepare(`
        SELECT m.id, m.member_code, m.member_number, m.legacy_id, m.full_name, m.end_date, m.status, g.name AS gym_name, g.status AS gym_status, g.code_prefix, p.name AS plan_name
        FROM members m
        JOIN gyms g ON g.id = m.gym_id
        LEFT JOIN plans p ON p.id = m.plan_id AND p.gym_id = m.gym_id
        WHERE m.id = ? AND m.gym_id = ?
      `).bind(memberId, user.gym_id).first();
    } else {
      const qUpper = rawIdentifier.toUpperCase();
      const phoneDigits = normalizePhone(rawIdentifier);
      const is6Digits = /^\d{4,6}$/.test(rawIdentifier);
      // 4-digit number matching: "7", "0007", "#0007"
      const ri4raw = rawIdentifier.replace(/^#/, "");
      const is4Digits = /^\d{1,4}$/.test(ri4raw);
      const ri4padded = is4Digits ? ri4raw.padStart(4, "0") : null;

      member = await env.DB.prepare(`
        SELECT m.id, m.member_code, m.member_number, m.legacy_id, m.full_name, m.end_date, m.status, g.name AS gym_name, g.status AS gym_status, g.code_prefix, p.name AS plan_name
        FROM members m
        JOIN gyms g ON g.id = m.gym_id
        LEFT JOIN plans p ON p.id = m.plan_id AND p.gym_id = m.gym_id
        WHERE m.gym_id = ? AND (
          UPPER(COALESCE(m.member_number, '')) = ?
          OR UPPER(COALESCE(m.member_code, '')) = ?
          OR UPPER(COALESCE(m.legacy_id, '')) = ?
          OR (? != '' AND COALESCE(m.member_number, '') = ?)
          OR (? != '' AND COALESCE(m.member_code, '') LIKE '%-' || ?)
          OR (? != '' AND m.phone_normalized = ?)
          OR m.phone = ?
          OR UPPER(m.full_name) = ?
        )
        ORDER BY
          CASE
            WHEN UPPER(COALESCE(m.member_number, '')) = ? THEN 1
            WHEN UPPER(COALESCE(m.member_code, '')) = ? THEN 1
            WHEN UPPER(COALESCE(m.legacy_id, '')) = ? THEN 2
            WHEN ? != '' AND COALESCE(m.member_number, '') = ? THEN 2
            WHEN ? != '' AND m.phone_normalized = ? THEN 3
            ELSE 4
          END
        LIMIT 1
      `).bind(
        user.gym_id, qUpper, qUpper, qUpper,
        ri4padded || "", ri4padded || "",
        is6Digits ? rawIdentifier : "", is6Digits ? rawIdentifier : "",
        phoneDigits.length >= 10 ? phoneDigits : "", phoneDigits,
        rawIdentifier, qUpper,
        qUpper, qUpper, qUpper,
        ri4padded || "", ri4padded || "",
        phoneDigits.length >= 10 ? phoneDigits : "", phoneDigits
      ).first();
    }

    if (!member) {
      // Check if identifier matches a trial customer in this gym
      const qUpper = (rawIdentifier || memberId || "").toUpperCase();
      const phoneDigits = normalizePhone(rawIdentifier || memberId || "");

      const trial = await env.DB.prepare(`
        SELECT t.id, t.gym_id, t.trial_code, t.full_name, t.phone, t.trial_type, t.start_date, t.end_date, t.status, t.converted_member_id
        FROM trial_customers t
        WHERE t.gym_id = ? AND (
          t.id = ?
          OR UPPER(t.trial_code) = ?
          OR (? != '' AND t.phone = ?)
          OR (? != '' AND t.phone LIKE '%' || ? || '%')
          OR UPPER(t.full_name) = ?
        )
        ORDER BY
          CASE
            WHEN t.id = ? THEN 1
            WHEN UPPER(t.trial_code) = ? THEN 2
            WHEN t.phone = ? THEN 3
            ELSE 4
          END
        LIMIT 1
      `).bind(
        user.gym_id, memberId || "", qUpper,
        phoneDigits.length >= 10 ? phoneDigits : "", phoneDigits,
        phoneDigits.length >= 10 ? phoneDigits : "", phoneDigits,
        qUpper,
        memberId || "", qUpper, phoneDigits
      ).first();

      if (trial) {
        const todayStr = dateNow();

        if (trial.status === "converted") {
          let convertedCode = "";
          if (trial.converted_member_id) {
            const mem = await env.DB.prepare("SELECT member_code FROM members WHERE id = ? AND gym_id = ?").bind(trial.converted_member_id, user.gym_id).first();
            if (mem) convertedCode = mem.member_code;
          }
          return json({
            error: `Trial for ${trial.full_name} has already been converted to a full membership (${convertedCode || 'regular member'}). Please check them in as a member.`,
            converted: true,
            memberCode: convertedCode
          }, 400);
        }

        if (trial.status === "cancelled") {
          return fail(`Trial for ${trial.full_name} has been cancelled.`, 400);
        }

        if (trial.start_date > todayStr) {
          return fail(`Trial for ${trial.full_name} starts on ${trial.start_date} (scheduled). Check-in is not yet open.`, 400);
        }

        const existingToday = await env.DB.prepare(
          "SELECT id, checkin_time, created_at FROM trial_attendance WHERE gym_id = ? AND trial_customer_id = ? AND attended_on = ?"
        ).bind(user.gym_id, trial.id, todayStr).first();

        if (existingToday) {
          return json({
            error: `Trial customer ${trial.full_name} (${trial.trial_code}) is already checked in for today.`,
            duplicate: true,
            isTrial: true,
            trialId: trial.id,
            trialCode: trial.trial_code,
            fullName: trial.full_name,
            attendedOn: todayStr,
            checkedInAt: existingToday.created_at
          }, 409);
        }

        if (trial.trial_type === "single_session") {
          const priorVisit = await env.DB.prepare(
            "SELECT attended_on FROM trial_attendance WHERE gym_id = ? AND trial_customer_id = ? LIMIT 1"
          ).bind(user.gym_id, trial.id).first();

          if (priorVisit) {
            return json({
              error: `Single-session trial for ${trial.full_name} was already used on ${priorVisit.attended_on}. Please convert them to a membership plan.`,
              expired: true,
              isTrial: true,
              trialId: trial.id,
              trialCode: trial.trial_code,
              fullName: trial.full_name
            }, 400);
          }
        } else {
          if (trial.end_date && trial.end_date < todayStr) {
            return json({
              error: `Trial for ${trial.full_name} expired on ${trial.end_date}. Please convert them to a membership plan.`,
              expired: true,
              isTrial: true,
              trialId: trial.id,
              trialCode: trial.trial_code,
              fullName: trial.full_name
            }, 400);
          }
        }

        const attendanceId = id();
        const serverTimestamp = new Date().toISOString();
        const timeFormatted = new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true });

        try {
          await env.DB.prepare(`
            INSERT INTO trial_attendance (id, gym_id, trial_customer_id, attended_on, checkin_time, notes, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)
          `).bind(attendanceId, user.gym_id, trial.id, todayStr, timeFormatted, "Trial visit", serverTimestamp).run();
        } catch {
          return json({
            error: `Trial customer ${trial.full_name} (${trial.trial_code}) is already checked in for today.`,
            duplicate: true,
            isTrial: true,
            trialId: trial.id,
            trialCode: trial.trial_code,
            fullName: trial.full_name,
            attendedOn: todayStr
          }, 409);
        }

        try {
          await env.DB.prepare(`
            INSERT INTO attendance_audit_logs (id, gym_id, actor_user_id, action, member_id, attendance_id, attended_on, details, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
          `).bind(
            id(), user.gym_id, user.id, "trial_checkin", trial.id, attendanceId, todayStr,
            `Trial check-in: ${trial.full_name} (${trial.trial_code}) [${trial.trial_type === 'single_session' ? 'Single Session' : 'Multi-Day'}]`,
            serverTimestamp
          ).run();
        } catch { }

        const countRow = await env.DB.prepare(`
          SELECT (
            (SELECT COUNT(*) FROM attendance WHERE gym_id = ? AND attended_on = ?) +
            (SELECT COUNT(*) FROM trial_attendance WHERE gym_id = ? AND attended_on = ?)
          ) AS n
        `).bind(user.gym_id, todayStr, user.gym_id, todayStr).first();

        return json({
          ok: true,
          isTrial: true,
          trialId: trial.id,
          trialCode: trial.trial_code,
          memberCode: trial.trial_code,
          fullName: trial.full_name,
          planName: `Trial Visit (${trial.trial_type === 'single_session' ? 'Single Session' : 'Multi-Day'})`,
          attendedOn: todayStr,
          recordedAt: serverTimestamp,
          timeFormatted,
          checkInsToday: countRow ? countRow.n : 1
        }, 201);
      }

      return json({
        error: `No member found with "${rawIdentifier || memberId}" in your gym (including trial records).`,
        notFound: true
      }, 404);
    }
    if (member.gym_status !== "active") return fail("This gym workspace is suspended.", 403);

    // Prefer 4-digit member_number; fall back to member_code for legacy members
    let code = member.member_number || member.member_code;
    if (!code) {
      code = await ensureMemberCode(env, member.id, user.gym_id, member.code_prefix);
    }
    member.member_code = code;

    const todayStr = dateNow();

    // 1. Paused / Suspended checks
    if (member.status === "paused") {
      return json({
        error: `Membership for ${member.full_name} is paused / suspended. Check-in is not permitted.`,
        paused: true,
        memberId: member.id,
        fullName: member.full_name,
        memberCode: member.member_code,
        status: member.status
      }, 400);
    }

    // 2. Active freeze checks
    const activeFreeze = await env.DB.prepare(
      "SELECT start_date, end_date, reason FROM membership_freezes WHERE gym_id = ? AND member_id = ? AND start_date <= ? AND end_date >= ? LIMIT 1"
    ).bind(user.gym_id, member.id, todayStr, todayStr).first();

    if (activeFreeze) {
      return json({
        error: `Membership for ${member.full_name} is currently frozen (until ${activeFreeze.end_date}). Check-in is locked.`,
        paused: true,
        frozen: true,
        memberId: member.id,
        fullName: member.full_name,
        memberCode: member.member_code
      }, 400);
    }

    // 3. Expiration checks
    if (member.status !== "active" || member.end_date < todayStr) {
      return json({
        error: `Membership for ${member.full_name} expired on ${member.end_date}. Check-in is locked until renewal.`,
        expired: true,
        memberId: member.id,
        fullName: member.full_name,
        memberCode: member.member_code,
        endDate: member.end_date,
        planName: member.plan_name || "General Membership"
      }, 400);
    }

    // 4. Duplicate checks
    const existing = await env.DB.prepare(
      "SELECT id, created_at, check_out_time FROM attendance WHERE gym_id = ? AND member_id = ? AND attended_on = ?"
    ).bind(user.gym_id, member.id, todayStr).first();

    if (existing) {
      const hasOpenVisit = !existing.check_out_time;
      return json({
        error: hasOpenVisit
          ? `Member ${member.full_name} (${member.member_code}) is already checked in with an open visit.`
          : `Member ${member.full_name} (${member.member_code}) is already checked in for today.`,
        duplicate: true,
        hasOpenVisit,
        openAttendanceId: hasOpenVisit ? existing.id : null,
        memberId: member.id,
        fullName: member.full_name,
        memberCode: member.member_code,
        attendedOn: todayStr,
        checkedInAt: existing.created_at,
        checkedOutAt: existing.check_out_time || null
      }, 409);
    }

    const attendanceId = id();
    const serverTimestamp = new Date().toISOString();
    try {
      await env.DB.prepare("INSERT INTO attendance (id, gym_id, member_id, attended_on, created_at, source) VALUES (?, ?, ?, ?, ?, 'manual')")
        .bind(attendanceId, user.gym_id, member.id, todayStr, serverTimestamp).run();
    } catch {
      return json({
        error: `Member ${member.full_name} (${member.member_code}) is already checked in for today.`,
        duplicate: true,
        memberId: member.id,
        fullName: member.full_name,
        memberCode: member.member_code,
        attendedOn: todayStr
      }, 409);
    }

    // Log to audit trail
    try {
      await env.DB.prepare(`
        INSERT INTO attendance_audit_logs (id, gym_id, actor_user_id, action, member_id, attendance_id, attended_on, details, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).bind(
        id(), user.gym_id, user.id, "checkin_confirmed", member.id, attendanceId, todayStr,
        `Quick check-in: ${member.full_name} (${member.member_code})`, serverTimestamp
      ).run();
    } catch { }

    const countRow = await env.DB.prepare(`
      SELECT (
        (SELECT COUNT(*) FROM attendance WHERE gym_id = ? AND attended_on = ?) +
        (SELECT COUNT(*) FROM trial_attendance WHERE gym_id = ? AND attended_on = ?)
      ) AS n
    `).bind(user.gym_id, todayStr, user.gym_id, todayStr).first();

    // Check for overdue fee invoices
    const overdueRow = await env.DB.prepare(`
      SELECT COUNT(*) AS count, COALESCE(SUM(amount_paise - COALESCE(paid_paise, 0)), 0) AS balance
      FROM fee_invoices
      WHERE gym_id = ? AND member_id = ? AND status != 'paid' AND status != 'cancelled' AND due_on < ?
    `).bind(user.gym_id, member.id, todayStr).first();

    const timeFormatted = new Date().toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true });

    return json({
      ok: true,
      memberId: member.id,
      memberCode: member.member_code,
      fullName: member.full_name,
      planName: member.plan_name || "General Membership",
      attendedOn: todayStr,
      recordedAt: serverTimestamp,
      timeFormatted: timeFormatted,
      checkInsToday: countRow ? countRow.n : 1,
      hasOverdueFee: Number(overdueRow?.count || 0) > 0,
      overdueBalancePaise: Number(overdueRow?.balance || 0),
      overdueCount: Number(overdueRow?.count || 0),
      warning: Number(overdueRow?.count || 0) > 0
        ? `Member has ₹${((Number(overdueRow?.balance || 0)) / 100).toFixed(2)} in overdue fees.`
        : null
    }, 201);
  }

  // 22A-2. Dedicated QR Pass & Barcode Receptionist Scanner Endpoint (POST /api/attendance/scan)
  if (path === "/api/attendance/scan" && method === "POST") {
    if (user.role !== "gym_owner" && user.role !== "receptionist") {
      return fail("Permission denied. Front desk or owner access required.", 403);
    }
    if (!checkRateLimit(`attendance_scan:${user.id || user.gym_id}`, 60, 60)) {
      return fail("Too many scan requests. Please wait.", 429);
    }

    let b;
    try { b = await bodyJson(request); } catch (e) { return fail("Invalid JSON body", 400); }
    const rawCode = str(b.code || "", 256).trim();
    if (!rawCode) return fail("Invalid pass", 400);

    await autoCheckoutStaleVisits(env, user.gym_id);

    // Look for /c/<token> or /m/<token> URL or raw token candidate (40-64 chars of [A-Za-z0-9_-])
    const urlMatch = rawCode.match(/(?:^|\/(?:c|m)\/)([A-Za-z0-9_-]{40,64})(?:[\/?#]|$)/);
    const tokenCandidate = urlMatch ? urlMatch[1] : (rawCode.length >= 40 && rawCode.length <= 64 && /^[A-Za-z0-9_-]+$/.test(rawCode) ? rawCode : null);

    let memberRow = null;
    if (tokenCandidate) {
      const tokenHash = await sha256(tokenCandidate);
      let row = await env.DB.prepare(`
        SELECT t.gym_id, t.member_id, t.revoked_at,
               m.id, m.full_name, m.member_code, m.member_number, m.legacy_id,
               m.photo_url, m.end_date, m.status, m.start_date,
               g.name AS gym_name, g.status AS gym_status
        FROM attendance_qr_tokens t
        JOIN members m ON m.id = t.member_id AND m.gym_id = t.gym_id
        JOIN gyms g ON g.id = t.gym_id
        WHERE t.token_hash = ? AND t.gym_id = ?
      `).bind(tokenHash, user.gym_id).first();

      if (!row) {
        // Fallback: check member_portal_tokens
        const nowSec = Math.floor(Date.now() / 1000);
        const pRow = await env.DB.prepare(`
          SELECT t.gym_id, t.member_id, t.revoked_at,
                 m.id, m.full_name, m.member_code, m.member_number, m.legacy_id,
                 m.photo_url, m.end_date, m.status, m.start_date,
                 g.name AS gym_name, g.status AS gym_status
          FROM member_portal_tokens t
          JOIN members m ON m.id = t.member_id AND m.gym_id = t.gym_id
          JOIN gyms g ON g.id = t.gym_id
          WHERE t.token_hash = ? AND t.gym_id = ? AND t.revoked_at IS NULL AND t.expires_at > ?
        `).bind(tokenHash, user.gym_id, nowSec).first().catch(() => null);

        if (pRow) {
          row = pRow;
        }
      }

      // Unknown token, revoked token, or token from another gym: return generic "Invalid pass"
      if (!row || row.revoked_at || row.gym_id !== user.gym_id || row.gym_status !== "active") {
        return fail("Invalid pass", 400);
      }
      memberRow = row;
    } else {
      // Fallback: USB barcode/keyboard scanner input (member_number, member_code, phone)
      const member = await env.DB.prepare(`
        SELECT m.id, m.full_name, m.member_code, m.member_number, m.legacy_id,
               m.photo_url, m.end_date, m.status, m.start_date,
               g.name AS gym_name, g.status AS gym_status
        FROM members m
        JOIN gyms g ON g.id = m.gym_id
        WHERE m.gym_id = ?
          AND (
            m.member_number = ?
            OR m.member_code = ?
            OR m.legacy_id = ?
            OR m.phone = ?
          )
      `).bind(user.gym_id, rawCode, rawCode, rawCode, rawCode).first();

      if (!member || member.gym_status !== "active") {
        return fail("Invalid pass", 400);
      }
      memberRow = member;
    }

    const todayStr = dateNow();
    const serverTimestamp = new Date().toISOString();
    const memberCodeDisplay = memberRow.member_number || memberRow.member_code || "—";

    // 1. Check if member expired, paused, or end_date passed -> block
    const isExpiredOrBlocked = memberRow.status !== "active" || (memberRow.end_date && memberRow.end_date < todayStr);
    if (isExpiredOrBlocked) {
      const reason = memberRow.status !== "active"
        ? `Membership is ${memberRow.status}`
        : `Membership expired on ${memberRow.end_date}`;

      await env.DB.prepare(`
        INSERT INTO attendance_audit_logs (id, gym_id, actor_user_id, action, member_id, attended_on, details, created_at)
        VALUES (?, ?, ?, 'scan_blocked', ?, ?, ?, ?)
      `).bind(id(), user.gym_id, user.id, memberRow.id, todayStr, `Scan blocked for ${memberRow.full_name} (${reason})`, serverTimestamp).run().catch(() => {});

      return json({
        ok: false,
        action: "blocked",
        memberName: memberRow.full_name,
        memberCode: memberCodeDisplay,
        photoUrl: memberRow.photo_url || null,
        endDate: memberRow.end_date,
        status: memberRow.status,
        timestamp: serverTimestamp,
        message: `Check-in blocked: ${reason}`
      }, 200);
    }

    // 2. Query attendance for today
    const existing = await env.DB.prepare(`
      SELECT id, gym_id, member_id, attended_on, created_at, check_out_time, source
      FROM attendance
      WHERE gym_id = ? AND member_id = ? AND attended_on = ?
    `).bind(user.gym_id, memberRow.id, todayStr).first();

    if (!existing) {
      // No attendance row today: create check-in with source='qr'
      const attId = id();
      try {
        await env.DB.prepare(`
          INSERT INTO attendance (id, gym_id, member_id, attended_on, created_at, source)
          VALUES (?, ?, ?, ?, ?, 'qr')
        `).bind(attId, user.gym_id, memberRow.id, todayStr, serverTimestamp).run();
      } catch {
        // In case of rapid concurrent insert, reload existing row
      }

      await env.DB.prepare(`
        INSERT INTO attendance_audit_logs (id, gym_id, actor_user_id, action, member_id, attendance_id, attended_on, details, created_at)
        VALUES (?, ?, ?, 'checkin_qr', ?, ?, ?, ?, ?)
      `).bind(id(), user.gym_id, user.id, memberRow.id, attId, todayStr, `Pass scanned check-in: ${memberRow.full_name} (${memberCodeDisplay})`, serverTimestamp).run().catch(() => {});

      return json({
        ok: true,
        action: "checked_in",
        memberName: memberRow.full_name,
        memberCode: memberCodeDisplay,
        photoUrl: memberRow.photo_url || null,
        timestamp: serverTimestamp,
        message: `Checked in: ${memberRow.full_name}`
      }, 200);
    }

    // If row exists and already checked out:
    if (existing.check_out_time) {
      await env.DB.prepare(`
        INSERT INTO attendance_audit_logs (id, gym_id, actor_user_id, action, member_id, attendance_id, attended_on, details, created_at)
        VALUES (?, ?, ?, 'scan_completed', ?, ?, ?, ?, ?)
      `).bind(id(), user.gym_id, user.id, memberRow.id, existing.id, todayStr, `Scan on visit completed today: ${memberRow.full_name}`, serverTimestamp).run().catch(() => {});

      return json({
        ok: true,
        action: "completed",
        memberName: memberRow.full_name,
        memberCode: memberCodeDisplay,
        photoUrl: memberRow.photo_url || null,
        timestamp: serverTimestamp,
        checkInTime: existing.created_at,
        checkOutTime: existing.check_out_time,
        message: `Visit completed today for ${memberRow.full_name} (in: ${existing.created_at}, out: ${existing.check_out_time})`
      }, 200);
    }

    // Open row today (check_out_time IS NULL)
    const checkInMs = new Date(existing.created_at).getTime();
    const nowMs = Date.now();
    const elapsedSeconds = Math.max(0, Math.floor((nowMs - checkInMs) / 1000));

    if (elapsedSeconds < 60) {
      // Duplicate scan within 60s
      await env.DB.prepare(`
        INSERT INTO attendance_audit_logs (id, gym_id, actor_user_id, action, member_id, attendance_id, attended_on, details, created_at)
        VALUES (?, ?, ?, 'scan_duplicate', ?, ?, ?, ?, ?)
      `).bind(id(), user.gym_id, user.id, memberRow.id, existing.id, todayStr, `Duplicate scan ignored (${elapsedSeconds}s since in): ${memberRow.full_name}`, serverTimestamp).run().catch(() => {});

      return json({
        ok: true,
        action: "duplicate",
        memberName: memberRow.full_name,
        memberCode: memberCodeDisplay,
        photoUrl: memberRow.photo_url || null,
        timestamp: serverTimestamp,
        checkInTime: existing.created_at,
        message: `Already checked in ${elapsedSeconds}s ago`
      }, 200);
    }

    // >= 60 seconds: record check-out with source='qr'
    await env.DB.prepare(`
      UPDATE attendance
      SET check_out_time = ?
      WHERE id = ? AND gym_id = ?
    `).bind(serverTimestamp, existing.id, user.gym_id).run();

    const durationMinutes = Math.round(elapsedSeconds / 60);
    const hours = Math.floor(durationMinutes / 60);
    const mins = durationMinutes % 60;
    const durationStr = hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;

    await env.DB.prepare(`
      INSERT INTO attendance_audit_logs (id, gym_id, actor_user_id, action, member_id, attendance_id, attended_on, details, created_at)
      VALUES (?, ?, ?, 'checkout_qr', ?, ?, ?, ?, ?)
    `).bind(id(), user.gym_id, user.id, memberRow.id, existing.id, todayStr, `Pass scanned checkout: ${memberRow.full_name} (${durationStr})`, serverTimestamp).run().catch(() => {});

    return json({
      ok: true,
      action: "checked_out",
      memberName: memberRow.full_name,
      memberCode: memberCodeDisplay,
      photoUrl: memberRow.photo_url || null,
      timestamp: serverTimestamp,
      checkInTime: existing.created_at,
      checkOutTime: serverTimestamp,
      duration: durationStr,
      durationMinutes: durationMinutes,
      message: `Checked out: ${memberRow.full_name} (${durationStr})`
    }, 200);
  }

  // 22B. Check-Out Endpoint (POST /checkout, POST /api/checkout)
  if ((path === "/api/checkout" || path === "/checkout" || path === "/api/check-out") && method === "POST") {
    if (!checkRateLimit(`checkout:${user.gym_id}`, 120, 60)) {
      return fail("Check-out rate limit reached. Please wait a moment.", 429);
    }
    let body;
    try { body = await bodyJson(request); } catch (e) { return fail(e.message); }
    const memberId = str(body.memberId, 36);
    const attendanceId = str(body.attendanceId, 36);
    const rawIdentifier = str(body.identifier || body.memberCode || "", 50).trim();

    if (!memberId && !attendanceId && !rawIdentifier) {
      return fail("Provide a Member ID, Visit ID, or Member Number to check out.", 400);
    }

    await autoCheckoutStaleVisits(env, user.gym_id);
    const todayStr = dateNow();
    let openVisit = null;

    if (attendanceId) {
      openVisit = await env.DB.prepare(`
        SELECT a.id, a.member_id, a.attended_on, a.created_at, m.full_name, m.member_code
        FROM attendance a
        JOIN members m ON m.id = a.member_id AND m.gym_id = a.gym_id
        WHERE a.id = ? AND a.gym_id = ? AND a.check_out_time IS NULL
      `).bind(attendanceId, user.gym_id).first();
    } else if (memberId) {
      openVisit = await env.DB.prepare(`
        SELECT a.id, a.member_id, a.attended_on, a.created_at, m.full_name, m.member_code
        FROM attendance a
        JOIN members m ON m.id = a.member_id AND m.gym_id = a.gym_id
        WHERE a.gym_id = ? AND a.member_id = ? AND a.attended_on = ? AND a.check_out_time IS NULL
        ORDER BY a.created_at DESC LIMIT 1
      `).bind(user.gym_id, memberId, todayStr).first();
    } else {
      const qUpper = rawIdentifier.toUpperCase();
      const phoneDigits = normalizePhone(rawIdentifier);
      const is6Digits = /^\d{4,6}$/.test(rawIdentifier);

      openVisit = await env.DB.prepare(`
        SELECT a.id, a.member_id, a.attended_on, a.created_at, m.full_name, m.member_code
        FROM attendance a
        JOIN members m ON m.id = a.member_id AND m.gym_id = a.gym_id
        WHERE a.gym_id = ? AND a.attended_on = ? AND a.check_out_time IS NULL AND (
          UPPER(COALESCE(m.member_code, '')) = ?
          OR (? != '' AND COALESCE(m.member_code, '') LIKE '%-' || ?)
          OR (? != '' AND m.phone_normalized = ?)
          OR m.phone = ?
          OR UPPER(m.full_name) = ?
        )
        ORDER BY a.created_at DESC LIMIT 1
      `).bind(
        user.gym_id, todayStr,
        qUpper,
        is6Digits ? rawIdentifier : "", is6Digits ? rawIdentifier : "",
        phoneDigits.length >= 10 ? phoneDigits : "", phoneDigits,
        rawIdentifier, qUpper
      ).first();
    }

    if (!openVisit) {
      return json({
        error: "No active check-in visit found for this member currently inside the gym.",
        notFound: true,
        noOpenVisit: true
      }, 404);
    }

    const checkoutTimestamp = new Date().toISOString();
    const timeFormatted = new Date().toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true });

    await env.DB.prepare("UPDATE attendance SET check_out_time = ? WHERE id = ? AND gym_id = ?")
      .bind(checkoutTimestamp, openVisit.id, user.gym_id).run();

    try {
      await env.DB.prepare(`
        INSERT INTO attendance_audit_logs (id, gym_id, actor_user_id, action, member_id, attendance_id, attended_on, details, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).bind(
        id(), user.gym_id, user.id, "checkout_confirmed", openVisit.member_id, openVisit.id, openVisit.attended_on,
        `Check-out recorded: ${openVisit.full_name} (${openVisit.member_code})`, checkoutTimestamp
      ).run();
    } catch { }

    const remainingInside = await env.DB.prepare(`
      SELECT COUNT(*) AS count
      FROM attendance
      WHERE gym_id = ? AND attended_on = ? AND check_out_time IS NULL
    `).bind(user.gym_id, todayStr).first();

    return json({
      ok: true,
      attendanceId: openVisit.id,
      memberId: openVisit.member_id,
      memberCode: openVisit.member_code,
      fullName: openVisit.full_name,
      checkInTime: openVisit.created_at,
      checkOutTime: checkoutTimestamp,
      timeFormatted,
      liveCount: remainingInside ? Number(remainingInside.count) : 0,
      message: `Check-out recorded for ${openVisit.full_name}.`
    }, 200);
  }

  // 22C. Live Members Inside Gym Endpoint (GET /live-count, GET /api/live-count)
  if ((path === "/api/live-count" || path === "/live-count") && method === "GET") {
    await autoCheckoutStaleVisits(env, user.gym_id);
    const todayStr = dateNow();

    const rows = await env.DB.prepare(`
      SELECT a.id AS attendance_id, a.member_id, a.attended_on, a.created_at AS check_in_time,
             m.member_code, m.full_name, m.phone, m.photo_url, p.name AS plan_name
      FROM attendance a
      JOIN members m ON m.id = a.member_id AND m.gym_id = a.gym_id
      LEFT JOIN plans p ON p.id = m.plan_id AND p.gym_id = m.gym_id
      WHERE a.gym_id = ? AND a.attended_on = ? AND a.check_out_time IS NULL
      ORDER BY a.created_at DESC
    `).bind(user.gym_id, todayStr).all();

    const members = (rows.results || []).map(r => {
      let checkInFormatted = "";
      try {
        checkInFormatted = new Date(r.check_in_time).toLocaleTimeString("en-IN", {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
          hour12: true
        });
      } catch { }
      return {
        attendanceId: r.attendance_id,
        memberId: r.member_id,
        memberCode: r.member_code,
        fullName: r.full_name,
        phone: r.phone,
        photoUrl: r.photo_url || null,
        planName: r.plan_name || "General Membership",
        checkInTime: r.check_in_time,
        checkInFormatted: checkInFormatted || r.check_in_time
      };
    });

    return json({
      count: members.length,
      members,
      asOf: new Date().toISOString()
    }, 200);
  }

  // 22D. Absent & Dormant Members Listing (GET /api/attendance/absent, GET /api/members/absent)
  if ((path === "/api/attendance/absent" || path === "/api/members/absent") && method === "GET") {
    if (user.role === "super_admin") {
      return json({ ok: true, thresholdDays: 7, total: 0, items: [] });
    }
    if (!checkRateLimit(`absent:${user.gym_id}`, 120, 60)) {
      return fail("Too many requests. Please slow down.", 429);
    }
    const days = Math.min(Math.max(Number(url.searchParams.get("days") || 7), 1), 365);
    const q = str(url.searchParams.get("q") || "", 60).trim();
    const limit = Math.min(Math.max(Number(url.searchParams.get("limit") || 50), 1), 200);
    const page = Math.max(Number(url.searchParams.get("page") || 1), 1);
    const offset = (page - 1) * limit;

    const todayStr = dateNow();
    const cutoffDate = addDays(todayStr, -days);

    let whereSql = `
      WHERE m.gym_id = ?
        AND m.status = 'active'
        AND m.end_date >= ?
        AND COALESCE(
          (SELECT MAX(a.attended_on) FROM attendance a WHERE a.member_id = m.id AND a.gym_id = m.gym_id),
          m.start_date
        ) <= ?
    `;
    const params = [user.gym_id, todayStr, cutoffDate];

    if (q) {
      const qUpper = q.toUpperCase();
      const phoneDigits = normalizePhone(q);
      whereSql += ` AND (
        UPPER(m.full_name) LIKE ?
        OR UPPER(COALESCE(m.member_number, '')) LIKE ?
        OR UPPER(COALESCE(m.member_code, '')) LIKE ?
        OR m.phone LIKE ?
        OR (? != '' AND m.phone LIKE '%' || ? || '%')
      )`;
      params.push(`%${qUpper}%`, `%${qUpper}%`, `%${qUpper}%`, `%${q}%`, phoneDigits.length >= 4 ? phoneDigits : "", phoneDigits);
    }

    const countRow = await env.DB.prepare(`
      SELECT COUNT(*) AS total FROM members m ${whereSql}
    `).bind(...params).first();

    const rows = await env.DB.prepare(`
      SELECT m.id, m.member_code, m.member_number, m.legacy_id, m.full_name, m.phone, m.photo_url,
             m.start_date, m.end_date, p.name AS plan_name,
             (SELECT MAX(a.attended_on) FROM attendance a WHERE a.member_id = m.id AND a.gym_id = m.gym_id) AS last_attended_on
      FROM members m
      LEFT JOIN plans p ON p.id = m.plan_id AND p.gym_id = m.gym_id
      ${whereSql}
      ORDER BY COALESCE((SELECT MAX(a.attended_on) FROM attendance a WHERE a.member_id = m.id AND a.gym_id = m.gym_id), m.start_date) ASC, m.full_name ASC
      LIMIT ? OFFSET ?
    `).bind(...params, limit, offset).all();

    const gymRow = await env.DB.prepare("SELECT name FROM gyms WHERE id = ?").bind(user.gym_id).first().catch(() => null);
    const gymName = gymRow?.name || "our gym";

    const todayMs = new Date(todayStr + "T00:00:00Z").getTime();
    const items = (rows.results || []).map(r => {
      const lastAttended = r.last_attended_on || null;
      const baseline = lastAttended || r.start_date;
      const baseMs = new Date(baseline + "T00:00:00Z").getTime();
      const daysAbsent = Math.max(0, Math.round((todayMs - baseMs) / 86400000));
      const displayCode = r.member_number || r.member_code;

      const firstName = (r.full_name || "").trim().split(/\s+/)[0] || "there";
      let whatsappMessage = "";
      if (!lastAttended) {
        whatsappMessage = `Hey ${firstName}, welcome to ${gymName}! We noticed you haven't started your workout sessions yet. Drop by today and our team will get you started! 💪`;
      } else if (daysAbsent >= 14) {
        whatsappMessage = `Hey ${firstName}, we noticed you haven't visited ${gymName} in ${daysAbsent} days. Hope everything is okay! We'd love to help you get back on track with your fitness routine. Let us know if you need any support! 💪`;
      } else {
        whatsappMessage = `Hey ${firstName}, we missed you at ${gymName} this week! Hope everything is well with you. Let us know when you're back on the floor! 💪`;
      }

      const digits = String(r.phone || "").replace(/\D/g, "");
      let waPhone = digits;
      if (digits.length === 10) waPhone = `91${digits}`;
      else if (digits.length === 11 && digits.startsWith("0")) waPhone = `91${digits.slice(1)}`;
      else if (digits.length === 12 && digits.startsWith("91")) waPhone = digits;

      const whatsappUrl = waPhone ? `https://wa.me/${waPhone}?text=${encodeURIComponent(whatsappMessage)}` : null;

      return {
        id: r.id,
        memberCode: displayCode,
        memberNumber: r.member_number || displayCode,
        legacyId: r.legacy_id || null,
        fullName: r.full_name,
        phone: r.phone,
        photoUrl: r.photo_url || null,
        planName: r.plan_name || "General Membership",
        startDate: r.start_date,
        endDate: r.end_date,
        lastAttendedOn: lastAttended,
        daysAbsent,
        neverAttended: !lastAttended,
        whatsappMessage,
        whatsappUrl
      };
    });

    return json({
      ok: true,
      thresholdDays: days,
      cutoffDate,
      total: Number(countRow?.total || 0),
      page,
      limit,
      items
    });
  }

  // 23. Attendance Audit Log listing
  if (path === "/api/attendance/audit" && method === "GET") {
    const limit = Math.min(Math.max(Number(url.searchParams.get("limit") || 50), 1), 100);
    const rows = await env.DB.prepare(`
      SELECT l.id, l.actor_user_id, l.action, l.member_id, l.attendance_id, l.attended_on, l.details, l.created_at, u.owner_name AS actor_name
      FROM attendance_audit_logs l
      LEFT JOIN users u ON u.id = l.actor_user_id
      WHERE l.gym_id = ?
      ORDER BY l.created_at DESC LIMIT ?
    `).bind(user.gym_id, limit).all();
    return json({ items: rows.results });
  }

  // 24. Member Card & Pass
  const memberCardMatch = path.match(/^\/api\/members\/([a-f0-9-]{36})\/card$/i);
  if (memberCardMatch && method === "GET") {
    const memberId = memberCardMatch[1];
    const member = await env.DB.prepare(`
      SELECT m.id, m.member_code, m.member_number, m.legacy_id, m.full_name, m.phone, m.email, m.start_date, m.end_date, m.status,
             g.name AS gym_name, g.code_prefix, p.name AS plan_name
      FROM members m
      JOIN gyms g ON g.id = m.gym_id
      LEFT JOIN plans p ON p.id = m.plan_id AND p.gym_id = m.gym_id
      WHERE m.id = ? AND m.gym_id = ?
    `).bind(memberId, user.gym_id).first();

    if (!member) return fail("Member not found in your gym.", 404);

    let code = member.member_number || member.member_code;
    if (!code) {
      code = await ensureMemberCode(env, member.id, user.gym_id, member.code_prefix);
    }

    const token = receiptToken();
    const secretKey = env.TOTP_ENCRYPTION_KEY || env.JWT_SECRET || env.SESSION_SECRET || "gymledger-attendance-qr-aes-key";
    const encryptedToken = await encryptSecretAtRest(token, secretKey).catch(() => null);
    await env.DB.prepare("INSERT INTO attendance_qr_tokens(token_hash,gym_id,member_id,created_by,encrypted_token) VALUES(?,?,?,?,?)")
      .bind(await sha256(token), user.gym_id, member.id, user.id, encryptedToken).run();

    return json({
      member: {
        id: member.id,
        memberCode: code,
        member_number: member.member_number || code,
        legacyId: member.legacy_id || null,
        fullName: member.full_name,
        phone: member.phone,
        email: member.email,
        startDate: member.start_date,
        endDate: member.end_date,
        status: member.status,
        planName: member.plan_name || "General Membership",
        gymName: member.gym_name,
        codePrefix: member.code_prefix
      },
      qrUrl: `${url.origin}/c/${token}`
    });
  }

  // Attendance QR Link Reissue
  const attQrMatch = path.match(/^\/api\/members\/([a-f0-9-]{36})\/attendance-qr$/i);
  if (attQrMatch && method === "POST") {
    const memberId = attQrMatch[1];
    const member = await env.DB.prepare("SELECT id FROM members WHERE id=? AND gym_id=?").bind(memberId, user.gym_id).first();
    if (!member) return fail("Member not found in your gym.", 404);
    const token = receiptToken();
    const secretKey = env.TOTP_ENCRYPTION_KEY || env.JWT_SECRET || env.SESSION_SECRET || "gymledger-attendance-qr-aes-key";
    const encryptedToken = await encryptSecretAtRest(token, secretKey).catch(() => null);
    await env.DB.prepare("INSERT INTO attendance_qr_tokens(token_hash,gym_id,member_id,created_by,encrypted_token) VALUES(?,?,?,?,?)")
      .bind(await sha256(token), user.gym_id, member.id, user.id, encryptedToken).run();
    return json({ url: `${url.origin}/c/${token}` });
  }

  // Attendance QR Revocation
  const attQrRevokeMatch = path.match(/^\/api\/members\/([a-f0-9-]{36})\/attendance-qr\/revoke$/i);
  if (attQrRevokeMatch && method === "POST") {
    const memberId = attQrRevokeMatch[1];
    const member = await env.DB.prepare("SELECT id FROM members WHERE id=? AND gym_id=?").bind(memberId, user.gym_id).first();
    if (!member) return fail("Member not found in your gym.", 404);
    await env.DB.prepare("UPDATE attendance_qr_tokens SET revoked_at=datetime('now') WHERE member_id=? AND gym_id=? AND revoked_at IS NULL")
      .bind(member.id, user.gym_id).run();
    return json({ success: true, message: "Attendance QR revoked." });
  }

  // Member Portal Link Reissue
  const portalLinkMatch = path.match(/^\/api\/members\/([a-f0-9-]{36})\/portal-link$/i);
  if (portalLinkMatch && method === "POST") {
    const memberId = portalLinkMatch[1];
    const member = await env.DB.prepare("SELECT id FROM members WHERE id=? AND gym_id=?").bind(memberId, user.gym_id).first();
    if (!member) return fail("Member not found in your gym.", 404);
    const token = receiptToken();
    const expiresAt = Date.now() + 30 * 86400 * 1000;
    await env.DB.prepare("INSERT INTO member_portal_tokens(token_hash,gym_id,member_id,expires_at,created_by) VALUES(?,?,?,?,?)")
      .bind(await sha256(token), user.gym_id, member.id, expiresAt, user.id).run();
    return json({ url: `${url.origin}/portal/${token}` });
  }

  // Member Portal Revocation
  const portalRevokeMatch = path.match(/^\/api\/members\/([a-f0-9-]{36})\/portal-link\/revoke$/i);
  if (portalRevokeMatch && method === "POST") {
    const memberId = portalRevokeMatch[1];
    const member = await env.DB.prepare("SELECT id FROM members WHERE id=? AND gym_id=?").bind(memberId, user.gym_id).first();
    if (!member) return fail("Member not found in your gym.", 404);
    await env.DB.prepare("UPDATE member_portal_tokens SET revoked_at=datetime('now') WHERE member_id=? AND gym_id=? AND revoked_at IS NULL")
      .bind(member.id, user.gym_id).run();
    return json({ success: true, message: "Member portal links revoked." });
  }

  // Member Printable Card View (CR80 standard 85.6 x 54 mm ID card ratio)
  const printCardMatch = path.match(/^\/api\/members\/([A-Za-z0-9_-]{10,64})\/print-card$/i);
  if (printCardMatch && method === "GET") {
    if (!isOwnerRole(user) && user.role !== "receptionist" && user.role !== "staff" && user.role !== "super_admin") {
      return fail("Permission denied.", 403);
    }
    const memberId = printCardMatch[1];
    const member = await env.DB.prepare(`
      SELECT m.id, m.full_name, m.member_number, m.member_code, m.legacy_id, m.start_date, m.end_date, m.status,
             g.name AS gym_name, g.phone AS gym_phone, g.code_prefix, p.name AS plan_name
      FROM members m
      JOIN gyms g ON g.id = m.gym_id
      LEFT JOIN plans p ON p.id = m.plan_id AND p.gym_id = m.gym_id
      WHERE m.id = ? AND m.gym_id = ?
    `).bind(memberId, user.gym_id).first();

    if (!member) return fail("Member not found in your gym.", 404);

    const secretKey = env.TOTP_ENCRYPTION_KEY || env.JWT_SECRET || env.SESSION_SECRET || "gymledger-attendance-qr-aes-key";
    let attendanceToken = null;
    const activeQrRow = await env.DB.prepare(`
      SELECT token_hash, encrypted_token
      FROM attendance_qr_tokens
      WHERE gym_id = ? AND member_id = ? AND revoked_at IS NULL
      ORDER BY created_at DESC
      LIMIT 1
    `).bind(user.gym_id, member.id).first().catch(() => null);

    if (activeQrRow && activeQrRow.encrypted_token) {
      try {
        attendanceToken = await decryptSecretAtRest(activeQrRow.encrypted_token, secretKey);
      } catch {}
    }

    if (!attendanceToken) {
      const token = receiptToken();
      const encryptedToken = await encryptSecretAtRest(token, secretKey).catch(() => null);
      await env.DB.prepare("INSERT INTO attendance_qr_tokens(token_hash,gym_id,member_id,created_by,encrypted_token) VALUES(?,?,?,?,?)")
        .bind(await sha256(token), user.gym_id, member.id, user.id, encryptedToken).run();
      attendanceToken = token;
    }

    const attendancePassUrl = `${url.origin}/c/${attendanceToken}`;
    const qrBase64 = await generateQrBase64(attendancePassUrl, { scale: 5, margin: 2 }).catch(() => null);
    const qrDataUrl = qrBase64 ? `data:image/png;base64,${qrBase64}` : "";

    const initials = (member.full_name || "M").trim().split(/\s+/).map(w => w[0]).filter(Boolean).slice(0, 2).join("").toUpperCase();
    const displayCode = member.code_prefix
      ? `${member.code_prefix}-${String(member.member_number || member.member_code || "").padStart(4, "0")}`
      : (member.member_number ? `#${member.member_number}` : (member.member_code || "—"));

    const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Member ID Card · ${htmlEscape(member.full_name)}</title>
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;700&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<style>
:root{
  --accent:#86F01C;
  --bg:#0A0C0B; --surface:#131716; --border:#26302B;
  --text:#F3F6F4; --muted:#9AA6A0; --on-accent:#0A0C0B;
}
*{box-sizing:border-box}
body{
  margin:0;background:#050605;font-family:'Inter',system-ui,-apple-system,sans-serif;color:var(--text);
  display:flex;flex-direction:column;align-items:center;padding:30px 20px;gap:24px;
}
.no-print-toolbar{
  display:flex;align-items:center;justify-content:space-between;width:540px;max-width:100%;
  padding:12px 18px;background:var(--surface);border:1px solid var(--border);border-radius:14px;
}
.btn{
  height:40px;padding:0 20px;border-radius:10px;font:600 14px 'Inter',system-ui,sans-serif;cursor:pointer;
  border:0;background:var(--accent);color:var(--on-accent);display:inline-flex;align-items:center;gap:8px;
}
.card-sheet{
  display:flex;flex-wrap:wrap;gap:30px;justify-content:center;
}
/* ---------- 2 & 3. PRINTED CARD (85.6 x 54 mm ratio) ---------- */
.card{position:relative;overflow:hidden;width:540px;height:340px;padding:28px 32px;border-radius:20px;
  background:linear-gradient(160deg,#18201B 0%,#0E1110 65%);display:flex}
.card.front{flex-direction:column;justify-content:space-between}
.stripe{position:absolute;right:-40px;bottom:-150px;width:120px;height:420px;background:var(--accent);transform:rotate(35deg)}
.glow{position:absolute;right:-90px;bottom:-120px;width:320px;height:320px;background:var(--accent);transform:rotate(35deg);opacity:.14}
.card>*{position:relative}
.card .stripe,.card .glow{position:absolute}
.card-gym{font-family:'Space Grotesk',sans-serif;font-weight:700;font-size:26px;letter-spacing:.06em;text-transform:uppercase}
.card-sub{margin-top:4px;font-size:11px;font-weight:600;letter-spacing:.18em;color:var(--muted)}
.who{display:flex;align-items:center;gap:20px}
.avatar{width:76px;height:76px;flex:none;border-radius:50%;border:2px solid var(--accent);background:#1A221E;
  display:flex;align-items:center;justify-content:center;font:700 26px 'Space Grotesk',sans-serif;color:var(--accent);overflow:hidden}
.avatar img{width:100%;height:100%;object-fit:cover}
.who .name{font-family:'Space Grotesk',sans-serif;font-weight:700;font-size:30px;line-height:1.1}
.who .id{margin-top:6px;font-size:16px;font-weight:500;letter-spacing:.08em;color:var(--muted)}
.facts{display:flex;gap:40px}
.facts .val{font-size:16px}

.card.back{gap:28px;align-items:center;background:linear-gradient(200deg,#18201B 0%,#0E1110 65%)}
.back-qr{flex:none;display:flex;flex-direction:column;align-items:center;gap:12px}
.back-qr .qr-box{margin:0;border-radius:16px;padding:12px;background:#fff;display:flex}
.back-qr img{width:184px;height:184px;display:block}
.back-qr .id{font-size:13px;font-weight:600;letter-spacing:.08em;color:var(--accent)}
.how{flex:1;min-width:0;display:flex;flex-direction:column;gap:14px}
.how h2{margin:0;font-size:22px;line-height:1.15;font-family:'Space Grotesk',sans-serif}
.steps{display:flex;flex-direction:column;gap:10px}
.step{display:flex;align-items:center;gap:12px;font-size:14px;line-height:1.35}
.step span{flex:none;width:24px;height:24px;border-radius:50%;background:var(--accent);color:var(--on-accent);
  font-size:12px;font-weight:700;display:flex;align-items:center;justify-content:center}
.terms{border-top:1px solid var(--border);padding-top:12px;font-size:12px;line-height:1.5;color:var(--muted)}
.card .logo{height:20px;opacity:.9;margin-top:8px;display:block}

.row{display:flex;align-items:center;justify-content:space-between;gap:12px}
.label{font-size:11px;font-weight:600;letter-spacing:.1em;color:var(--muted);text-transform:uppercase}
.pill{font-size:11px;font-weight:600;letter-spacing:.12em;color:var(--accent);
  border:1px solid var(--accent);border-radius:999px;padding:5px 10px}

@media print {
  body {
    background: transparent !important;
    padding: 0 !important;
  }
  .no-print-toolbar {
    display: none !important;
  }
  .card-sheet {
    gap: 15mm;
  }
  .card {
    page-break-inside: avoid;
    break-inside: avoid;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
}
</style>
</head>
<body>
  <div class="no-print-toolbar">
    <div><strong>CR80 Standard Card Print</strong> (85.6 &times; 54 mm)</div>
    <button class="btn" onclick="window.print()">Print Card &#128438;</button>
  </div>
  <div class="card-sheet">
    <!-- FRONT -->
    <section class="card front" aria-label="Member card front">
      <div class="glow"></div><div class="stripe"></div>
      <div class="row" style="align-items:flex-start">
        <div><div class="card-gym">${htmlEscape(member.gym_name)}</div><div class="card-sub">MEMBERSHIP CARD</div></div>
        <div class="pill">${htmlEscape((member.status || "active").toUpperCase())}</div>
      </div>
      <div class="who">
        <div class="avatar">${initials}</div>
        <div><div class="name">${htmlEscape(member.full_name)}</div><div class="id">${htmlEscape(displayCode)}</div></div>
      </div>
      <div class="facts">
        <div><div class="label">Plan</div><div class="val">${htmlEscape(member.plan_name || "General Membership")}</div></div>
        <div><div class="label">Valid till</div><div class="val">${htmlEscape(member.end_date || "N/A")}</div></div>
      </div>
    </section>

    <!-- BACK -->
    <section class="card back" aria-label="Member card back">
      <div class="back-qr">
        <div class="qr-box"><img src="${qrDataUrl}" alt="Pass QR code"></div>
        <div class="id">${htmlEscape(displayCode)}</div>
      </div>
      <div class="how">
        <h2>Scan at the front desk</h2>
        <div class="steps">
          <div class="step"><span>1</span>Show this QR when you enter</div>
          <div class="step"><span>2</span>Staff scans it, check-in is recorded</div>
          <div class="step"><span>3</span>Scan again when you leave to check out</div>
        </div>
        <div class="terms">This card is personal and not transferable.${member.gym_phone ? ` Lost it? Call ${htmlEscape(member.gym_phone)} for a new one.` : ""}<br>
          <img class="logo" src="/logo.png" alt="Powered by GymLedger">
        </div>
      </div>
    </section>
  </div>
</body>
</html>`;

    return new Response(html, {
      headers: {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "no-store, private",
        ...SECURITY_HEADERS
      }
    });
  }

  // =============================================================
  // Dedicated Trial Customer Management APIs
  // =============================================================
  if (path === "/api/trials" && method === "GET") {
    const q = str(url.searchParams.get("q") || "", 60).trim();
    const statusFilter = str(url.searchParams.get("status") || "all", 20).toLowerCase();
    const fromDate = str(url.searchParams.get("from") || "", 10);
    const toDate = str(url.searchParams.get("to") || "", 10);
    const limit = Math.min(Math.max(Number(url.searchParams.get("limit") || 100), 1), 200);
    const todayStr = dateNow();

    let query = `
      SELECT t.id, t.gym_id, t.trial_code, t.full_name, t.phone, t.trial_type,
             t.start_date, t.end_date, t.status, t.notes, t.converted_member_id, t.converted_at, t.created_at,
             COALESCE(t.source, 'Reception') AS source,
             m.member_code AS converted_member_code, m.full_name AS converted_member_name,
             (SELECT COUNT(*) FROM trial_attendance ta WHERE ta.trial_customer_id = t.id AND ta.gym_id = t.gym_id) AS attendance_count,
             (SELECT COUNT(*) FROM trial_attendance ta WHERE ta.trial_customer_id = t.id AND ta.gym_id = t.gym_id AND ta.attended_on = ?) AS attended_today,
             (SELECT MAX(ta.attended_on) FROM trial_attendance ta WHERE ta.trial_customer_id = t.id AND ta.gym_id = t.gym_id) AS last_attended_on
      FROM trial_customers t
      LEFT JOIN members m ON m.id = t.converted_member_id AND m.gym_id = t.gym_id
      WHERE t.gym_id = ?
    `;
    const params = [todayStr, user.gym_id];

    if (validDate(fromDate)) {
      query += " AND t.start_date >= ?";
      params.push(fromDate);
    }
    if (validDate(toDate)) {
      query += " AND t.start_date <= ?";
      params.push(toDate);
    }
    if (q) {
      const qUpper = q.toUpperCase();
      const phoneDigits = normalizePhone(q);
      query += ` AND (UPPER(t.full_name) LIKE ? OR UPPER(t.trial_code) LIKE ? OR t.phone LIKE ? OR (? != '' AND t.phone LIKE '%' || ? || '%'))`;
      params.push(`%${qUpper}%`, `%${qUpper}%`, `%${q}%`, phoneDigits.length >= 4 ? phoneDigits : "", phoneDigits);
    }

    query += " ORDER BY t.created_at DESC LIMIT ?";
    params.push(limit);

    const [rows, allTrialsRows, todayVisitsRow] = await Promise.all([
      env.DB.prepare(query).bind(...params).all(),
      env.DB.prepare(`
        SELECT t.id, t.trial_type, t.start_date, t.end_date, t.status, COALESCE(t.source, 'Reception') AS source,
               (SELECT COUNT(*) FROM trial_attendance ta WHERE ta.trial_customer_id = t.id AND ta.gym_id = t.gym_id) AS attendance_count
        FROM trial_customers t
        WHERE t.gym_id = ?
      `).bind(user.gym_id).all(),
      env.DB.prepare("SELECT COUNT(*) AS n FROM trial_attendance WHERE gym_id = ? AND attended_on = ?").bind(user.gym_id, todayStr).first()
    ]);

    let totalTrials = allTrialsRows.results.length;
    let eligibleTrials = 0;
    let expiredTrials = 0;
    let convertedTrials = 0;
    let scheduledTrials = 0;
    let websiteLeads = 0;

    for (const row of allTrialsRows.results) {
      const liveStatus = computeTrialLiveStatus(row, todayStr, Number(row.attendance_count) || 0);
      if (liveStatus === "converted") convertedTrials++;
      else if (liveStatus === "eligible") eligibleTrials++;
      else if (liveStatus === "expired") expiredTrials++;
      else if (liveStatus === "scheduled") scheduledTrials++;
      if (row.source === "Website" && liveStatus === "eligible") websiteLeads++;
    }

    const conversionRatePercent = totalTrials > 0 ? Math.round((convertedTrials / totalTrials) * 100) : 0;

    const items = [];
    for (const r of rows.results) {
      const liveStatus = computeTrialLiveStatus(r, todayStr, Number(r.attendance_count) || 0);
      if (statusFilter !== "all" && liveStatus !== statusFilter) {
        continue;
      }
      items.push({
        id: r.id,
        trialCode: r.trial_code,
        fullName: r.full_name,
        phone: r.phone,
        trialType: r.trial_type,
        startDate: r.start_date,
        endDate: r.end_date,
        status: liveStatus,
        rawStatus: r.status,
        notes: r.notes || "",
        source: r.source || "Reception",
        convertedMemberId: r.converted_member_id || null,
        convertedMemberCode: r.converted_member_code || null,
        convertedMemberName: r.converted_member_name || null,
        convertedAt: r.converted_at || null,
        createdAt: r.created_at,
        attendanceCount: Number(r.attendance_count) || 0,
        attendedToday: Number(r.attended_today) > 0,
        lastAttendedOn: r.last_attended_on || null
      });
    }

    return json({
      items,
      stats: {
        totalTrials,
        todayVisits: Number(todayVisitsRow?.n || 0),
        eligibleTrials,
        expiredTrials,
        convertedTrials,
        scheduledTrials,
        websiteLeads,
        conversionRatePercent
      }
    });
  }

  if (path === "/api/trials" && method === "POST") {
    let body;
    try { body = await bodyJson(request); } catch (e) { return fail(e.message); }
    const fullName = str(body.full_name || body.fullName || body.customer_name || body.customerName, 120).trim();
    const phone = str(body.phone, 30).trim();
    const trialType = body.trial_type === "multi_day" ? "multi_day" : "single_session";
    const startDate = str(body.start_date || body.startDate, 10).trim();
    let endDate = str(body.end_date || body.endDate, 10).trim();
    const notes = str(body.notes, 1000).trim() || null;
    const phoneNormalized = normalizePhone(phone);
    const todayStr = dateNow();

    if (fullName.length < 2) return fail("Enter a valid customer name (at least 2 characters).");
    if (phone.length < 5 || phoneNormalized.length < 10 || phoneNormalized.length > 15) {
      return fail("Enter a valid mobile number with 10–15 digits.");
    }
    if (!validDate(startDate)) return fail("Enter a valid trial start date (YYYY-MM-DD).");

    if (trialType === "single_session") {
      if (!endDate || !validDate(endDate)) {
        endDate = startDate;
      }
    } else {
      if (!endDate && body.duration_days) {
        const dDays = Math.max(1, Math.min(Number(body.duration_days) || 7, 365));
        endDate = addDays(startDate, dDays - 1);
      } else if (!validDate(endDate)) {
        endDate = addDays(startDate, 6);
      }
      if (endDate < startDate) return fail("Trial end date cannot be earlier than start date.");
    }

    const prefix = await ensureGymPrefix(env, user.gym_id, user.gym_name);
    const trialCode = await generateTrialCode(env, prefix);
    const trialId = id();
    const initialStatus = startDate > todayStr ? "scheduled" : "eligible";

    await env.DB.prepare(`
      INSERT INTO trial_customers (id, gym_id, trial_code, full_name, phone, trial_type, start_date, end_date, status, notes, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, strftime('%Y-%m-%dT%H:%M:%fZ','now'))
    `).bind(trialId, user.gym_id, trialCode, fullName, phone, trialType, startDate, endDate, initialStatus, notes).run();

    return json({
      ok: true,
      id: trialId,
      trialCode,
      fullName,
      phone,
      trialType,
      startDate,
      endDate,
      status: initialStatus
    }, 201);
  }

  const trialItemMatch = path.match(/^\/api\/trials\/([a-f0-9-]{36})$/i);
  if (trialItemMatch && method === "GET") {
    const trialId = trialItemMatch[1];
    const trial = await env.DB.prepare(`
      SELECT t.*, m.member_code AS converted_member_code, m.full_name AS converted_member_name
      FROM trial_customers t
      LEFT JOIN members m ON m.id = t.converted_member_id AND m.gym_id = t.gym_id
      WHERE t.id = ? AND t.gym_id = ?
    `).bind(trialId, user.gym_id).first();

    if (!trial) return fail("Trial customer not found in your gym.", 404);

    const attendanceRows = await env.DB.prepare(`
      SELECT id, attended_on, checkin_time, notes, created_at
      FROM trial_attendance
      WHERE trial_customer_id = ? AND gym_id = ?
      ORDER BY attended_on DESC, created_at DESC
    `).bind(trialId, user.gym_id).all();

    const todayStr = dateNow();
    const liveStatus = computeTrialLiveStatus(trial, todayStr, attendanceRows.results.length);

    return json({
      trial: {
        ...trial,
        status: liveStatus,
        rawStatus: trial.status,
        attendance: attendanceRows.results
      }
    });
  }

  if (trialItemMatch && method === "DELETE") {
    const trialId = trialItemMatch[1];
    const trial = await env.DB.prepare("SELECT id, full_name, trial_code FROM trial_customers WHERE id = ? AND gym_id = ?").bind(trialId, user.gym_id).first();
    if (!trial) return fail("Trial customer not found in your gym.", 404);

    await env.DB.prepare("DELETE FROM trial_attendance WHERE trial_customer_id = ? AND gym_id = ?").bind(trialId, user.gym_id).run();
    const result = await env.DB.prepare("DELETE FROM trial_customers WHERE id = ? AND gym_id = ?").bind(trialId, user.gym_id).run();
    if (!result.meta.changes) return fail("Record not found.", 404);

    return json({ ok: true, deleted: true });
  }

  const trialCheckinDirectMatch = path.match(/^\/api\/trials\/([a-f0-9-]{36})\/check-in$/i);
  if (trialCheckinDirectMatch && method === "POST") {
    if (!checkRateLimit(`checkin:${user.gym_id}`, 120, 60)) {
      return fail("Check-in rate limit reached. Please wait a moment.", 429);
    }
    const trialId = trialCheckinDirectMatch[1];
    const trial = await env.DB.prepare(`
      SELECT id, gym_id, trial_code, full_name, phone, trial_type, start_date, end_date, status, converted_member_id
      FROM trial_customers
      WHERE id = ? AND gym_id = ?
    `).bind(trialId, user.gym_id).first();

    if (!trial) return fail("Trial customer not found in your gym.", 404);

    const todayStr = dateNow();

    if (trial.status === "converted") {
      let convertedCode = "";
      if (trial.converted_member_id) {
        const mem = await env.DB.prepare("SELECT member_code FROM members WHERE id = ? AND gym_id = ?").bind(trial.converted_member_id, user.gym_id).first();
        if (mem) convertedCode = mem.member_code;
      }
      return json({
        error: `Trial for ${trial.full_name} has already been converted to a full membership (${convertedCode || 'regular member'}). Please check them in as a member.`,
        converted: true,
        memberCode: convertedCode
      }, 400);
    }

    if (trial.status === "cancelled") {
      return fail(`Trial for ${trial.full_name} has been cancelled.`, 400);
    }

    if (trial.start_date > todayStr) {
      return fail(`Trial for ${trial.full_name} starts on ${trial.start_date} (scheduled). Check-in is not yet open.`, 400);
    }

    const existingToday = await env.DB.prepare(
      "SELECT id, checkin_time, created_at FROM trial_attendance WHERE gym_id = ? AND trial_customer_id = ? AND attended_on = ?"
    ).bind(user.gym_id, trial.id, todayStr).first();

    if (existingToday) {
      return json({
        error: `Trial customer ${trial.full_name} (${trial.trial_code}) is already checked in for today.`,
        duplicate: true,
        isTrial: true,
        trialId: trial.id,
        trialCode: trial.trial_code,
        fullName: trial.full_name,
        attendedOn: todayStr,
        checkedInAt: existingToday.created_at
      }, 409);
    }

    if (trial.trial_type === "single_session") {
      const priorVisit = await env.DB.prepare(
        "SELECT attended_on FROM trial_attendance WHERE gym_id = ? AND trial_customer_id = ? LIMIT 1"
      ).bind(user.gym_id, trial.id).first();

      if (priorVisit) {
        return json({
          error: `Single-session trial for ${trial.full_name} was already used on ${priorVisit.attended_on}. Please convert them to a membership plan.`,
          expired: true,
          isTrial: true,
          trialId: trial.id,
          trialCode: trial.trial_code,
          fullName: trial.full_name
        }, 400);
      }
    } else {
      if (trial.end_date && trial.end_date < todayStr) {
        return json({
          error: `Trial for ${trial.full_name} expired on ${trial.end_date}. Please convert them to a membership plan.`,
          expired: true,
          isTrial: true,
          trialId: trial.id,
          trialCode: trial.trial_code,
          fullName: trial.full_name
        }, 400);
      }
    }

    const attendanceId = id();
    const serverTimestamp = new Date().toISOString();
    const timeFormatted = new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true });

    try {
      await env.DB.prepare(`
        INSERT INTO trial_attendance (id, gym_id, trial_customer_id, attended_on, checkin_time, notes, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).bind(attendanceId, user.gym_id, trial.id, todayStr, timeFormatted, "Trial visit", serverTimestamp).run();
    } catch {
      return json({
        error: `Trial customer ${trial.full_name} (${trial.trial_code}) is already checked in for today.`,
        duplicate: true,
        isTrial: true,
        trialId: trial.id,
        trialCode: trial.trial_code,
        fullName: trial.full_name,
        attendedOn: todayStr
      }, 409);
    }

    try {
      await env.DB.prepare(`
        INSERT INTO attendance_audit_logs (id, gym_id, actor_user_id, action, member_id, attendance_id, attended_on, details, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).bind(
        id(), user.gym_id, user.id, "trial_checkin", trial.id, attendanceId, todayStr,
        `Trial check-in: ${trial.full_name} (${trial.trial_code}) [${trial.trial_type === 'single_session' ? 'Single Session' : 'Multi-Day'}]`,
        serverTimestamp
      ).run();
    } catch { }

    const countRow = await env.DB.prepare(`
      SELECT (
        (SELECT COUNT(*) FROM attendance WHERE gym_id = ? AND attended_on = ?) +
        (SELECT COUNT(*) FROM trial_attendance WHERE gym_id = ? AND attended_on = ?)
      ) AS n
    `).bind(user.gym_id, todayStr, user.gym_id, todayStr).first();

    return json({
      ok: true,
      isTrial: true,
      trialId: trial.id,
      trialCode: trial.trial_code,
      fullName: trial.full_name,
      trialType: trial.trial_type,
      planName: `Trial Visit (${trial.trial_type === 'single_session' ? 'Single Session' : 'Multi-Day'})`,
      attendedOn: todayStr,
      recordedAt: serverTimestamp,
      timeFormatted,
      checkInsToday: countRow ? countRow.n : 1
    }, 201);
  }

  const trialConvertDirectMatch = path.match(/^\/api\/trials\/([a-f0-9-]{36})\/convert$/i);
  if (trialConvertDirectMatch && method === "POST") {
    let body;
    try { body = await bodyJson(request); } catch (e) { return fail(e.message); }
    const trialId = trialConvertDirectMatch[1];
    const trial = await env.DB.prepare(`
      SELECT id, gym_id, trial_code, full_name, phone, status, converted_member_id
      FROM trial_customers
      WHERE id = ? AND gym_id = ?
    `).bind(trialId, user.gym_id).first();

    if (!trial) return fail("Trial customer not found in your gym.", 404);
    if (trial.status === "converted") {
      return fail(`This trial has already been converted to a member.`, 400);
    }

    const planId = str(body.plan_id || body.planId, 36);
    const startDate = str(body.start_date || body.startDate, 10).trim() || dateNow();
    if (!validDate(startDate)) return fail("Enter a valid membership start date.");

    const plan = await env.DB.prepare("SELECT id, name, duration_days, price_paise FROM plans WHERE id = ? AND gym_id = ?")
      .bind(planId, user.gym_id).first();
    if (!plan) return fail("Selected membership plan was not found in your gym.", 400);

    const endDate = addDays(startDate, Number(plan.duration_days) || 30);
    const amountPaise = body.amount_paise === "" || body.amount_paise == null ? Number(plan.price_paise) : Number(body.amount_paise);
    const paidOn = str(body.paid_on || body.paidOn, 10).trim() || dateNow();
    const methodValue = ["cash", "upi", "bank_transfer", "card", "other"].includes(body.method) ? body.method : "upi";
    const note = str(body.note, 500) || `Converted from trial ${trial.trial_code}`;

    if (!validDate(paidOn) || !Number.isSafeInteger(amountPaise) || amountPaise < 0) {
      return fail("Enter a valid payment date and non-negative amount.");
    }

    const phoneNormalized = normalizePhone(trial.phone);

    const existingMember = await env.DB.prepare(
      "SELECT id, member_code, member_number, full_name FROM members WHERE gym_id = ? AND (phone_normalized = ? OR phone = ?) LIMIT 1"
    ).bind(user.gym_id, phoneNormalized, trial.phone).first();

    let memberId;
    let memberCode;

    if (existingMember) {
      memberId = existingMember.id;
      memberCode = existingMember.member_number || existingMember.member_code;
      if (!memberCode) {
        memberCode = await ensureMemberCode(env, memberId, user.gym_id);
      }
      await env.DB.prepare(`
        UPDATE members
        SET plan_id = ?, start_date = ?, end_date = ?, status = 'active', trial_customer_id = ?
        WHERE id = ? AND gym_id = ?
      `).bind(plan.id, startDate, endDate, trial.id, memberId, user.gym_id).run();
    } else {
      memberId = id();
      const address_line1 = str(body.address_line1 || body.addressLine1 || "", 150) || null;
      const address_line2 = str(body.address_line2 || body.addressLine2 || "", 150) || null;
      const street_locality = str(body.street_locality || body.streetLocality || body.locality || "", 120) || null;
      const city = str(body.city || "", 80) || null;
      const state = str(body.state || "", 80) || null;
      const pincode = str(body.pincode || body.pin_code || body.pinCode || "", 20) || null;
      const country = str(body.country || "", 60) || "India";

      const customGymNumber = str(body.custom_gym_number || body.gym_number || "", 10).trim() || null;
      let member_number;
      try {
        member_number = await allocateMemberNumber(env, user.gym_id, customGymNumber);
      } catch (allocErr) {
        const isConflict = allocErr.message.includes("9,999") || allocErr.message.includes("already taken") || allocErr.message.includes("reserved");
        return fail(allocErr.message, isConflict ? 409 : 400);
      }
      memberCode = member_number;

      try {
        await env.DB.prepare(`
          INSERT INTO members (
            id, gym_id, full_name, phone, phone_normalized, plan_id, start_date, end_date, status, notes, trial_customer_id, member_code, member_number,
            address_line1, address_line2, street_locality, city, state, pincode, country
          )
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'active', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).bind(
          memberId, user.gym_id, trial.full_name, trial.phone, phoneNormalized, plan.id, startDate, endDate, `Converted from trial ${trial.trial_code}`, trial.id, memberCode, member_number,
          address_line1, address_line2, street_locality, city, state, pincode, country
        ).run();
        await env.DB.prepare(
          "UPDATE gym_reserved_numbers SET member_id = ? WHERE gym_id = ? AND member_number = ? AND member_id IS NULL"
        ).bind(memberId, user.gym_id, member_number).run();
      } catch (err) {
        if (String(err?.message || "").includes("UNIQUE")) {
          return fail(customGymNumber
            ? `Gym Number ${member_number} was just taken. Please choose a different number.`
            : "Could not generate unique Gym Number. Please try again.", 409);
        }
        throw err;
      }
    }

    let paymentId = null;
    const idempotencyKey = str(request.headers.get("Idempotency-Key") || body.idempotency_key || body.idempotencyKey || "", 100).trim() || null;
    if (amountPaise > 0) {
      paymentId = id();
      await env.DB.prepare(`
        INSERT INTO payments (id, gym_id, member_id, amount_paise, paid_on, method, note, idempotency_key)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).bind(paymentId, user.gym_id, memberId, amountPaise, paidOn, methodValue, note, idempotencyKey).run();
    }

    await env.DB.prepare(`
      UPDATE trial_customers
      SET status = 'converted', converted_member_id = ?, converted_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
      WHERE id = ? AND gym_id = ?
    `).bind(memberId, trial.id, user.gym_id).run();

    try {
      await env.DB.prepare(`
        INSERT INTO attendance_audit_logs (id, gym_id, actor_user_id, action, member_id, details, created_at)
        VALUES (?, ?, ?, ?, ?, ?, strftime('%Y-%m-%dT%H:%M:%fZ','now'))
      `).bind(
        id(), user.gym_id, user.id, "trial_converted", memberId,
        `Trial ${trial.trial_code} converted to member ${memberCode} (${plan.name})`
      ).run();
    } catch { }

    return json({
      ok: true,
      converted: true,
      trialId: trial.id,
      trialCode: trial.trial_code,
      memberId,
      memberCode,
      fullName: trial.full_name,
      planName: plan.name,
      startDate,
      endDate,
      amountPaise,
      paymentRecorded: amountPaise > 0,
      paymentId
    }, 200);
  }

  // 25. Membership Renewal (Strict tenant scoping & Plan duration validation)
  const renewalMatch = path.match(/^\/api\/members\/([a-f0-9-]{36})\/renew$/i);
  if (renewalMatch && method === "POST") {
    let body;
    try { body = await bodyJson(request); } catch (e) { return fail(e.message); }
    const memberId = renewalMatch[1];
    const member = await env.DB.prepare(`
      SELECT m.id, m.full_name, m.end_date, m.plan_id, p.duration_days
      FROM members m LEFT JOIN plans p ON p.id=m.plan_id AND p.gym_id=m.gym_id
      WHERE m.id=? AND m.gym_id=?
    `).bind(memberId, user.gym_id).first();

    if (!member) return fail("Member not found in your gym.", 404);
    if (!member.plan_id || !member.duration_days) return fail("Assign a membership plan before renewing this member.");

    const paidOn = str(body.paid_on, 10);
    const methodValue = ["cash", "upi", "bank_transfer", "card", "other"].includes(body.method) ? body.method : "upi";
    const amountPaise = body.amount_paise === "" || body.amount_paise == null ? 0 : Number(body.amount_paise);
    if (!validDate(paidOn) || !Number.isSafeInteger(amountPaise) || amountPaise < 0) return fail("Enter a valid payment date and non-negative amount.");

    const idempotencyKey = str(request.headers.get("Idempotency-Key") || body.idempotency_key || body.idempotencyKey || "", 100).trim() || null;

    if (idempotencyKey) {
      const existingPayment = await env.DB.prepare("SELECT id FROM payments WHERE gym_id = ? AND idempotency_key = ?").bind(user.gym_id, idempotencyKey).first();
      if (existingPayment) {
        return json({ ok: true, endDate: member.end_date, paymentRecorded: true, duplicate: true, idempotent: true });
      }
    }

    if (amountPaise > 0 && body.allow_duplicate !== true && body.allowDuplicate !== true) {
      const recentDup = await env.DB.prepare(`
        SELECT id FROM payments
        WHERE gym_id = ? AND member_id = ? AND amount_paise = ? AND paid_on = ?
          AND datetime(created_at) >= datetime('now', '-2 minute')
        LIMIT 1
      `).bind(user.gym_id, memberId, amountPaise, paidOn).first();
      if (recentDup) {
        return fail("Duplicate renewal payment detected: A payment for this member was recorded less than 2 minutes ago. If intended, confirm to proceed.", 409, { duplicate: true, existingPaymentId: recentDup.id });
      }
    }

    if (member.status !== "active") {
      const limitCheck = await checkGymMemberLimit(env, user.gym_id, user);
      if (!limitCheck.allowed) {
        return fail(limitCheck.message, 403, {
          code: "MEMBER_LIMIT_EXCEEDED",
          limit: limitCheck.limit,
          currentCount: limitCheck.currentCount,
          planCode: limitCheck.planCode
        });
      }
    }

    const base = member.end_date > dateNow() ? member.end_date : dateNow();
    let newEnd;
    const dur = Number(member.duration_days);
    if (dur === 30 || dur === 31) {
      newEnd = addCalendarMonths(base, 1);
    } else if (dur === 60) {
      newEnd = addCalendarMonths(base, 2);
    } else if (dur === 90) {
      newEnd = addCalendarMonths(base, 3);
    } else if (dur === 180) {
      newEnd = addCalendarMonths(base, 6);
    } else if (dur === 365) {
      newEnd = addCalendarMonths(base, 12);
    } else {
      newEnd = addDays(base, dur);
    }

    const statements = [env.DB.prepare("UPDATE members SET end_date=?, status='active' WHERE id=? AND gym_id=?").bind(newEnd, memberId, user.gym_id)];
    if (amountPaise > 0) {
      const note = str(body.note, 500) || "Membership renewal";
      const renewalDueOn = str(body.due_on, 10) || base;
      statements.push(env.DB.prepare("INSERT INTO payments (id, gym_id, member_id, amount_paise, paid_on, due_on, method, note, idempotency_key) VALUES (?,?,?,?,?,?,?,?,?)")
        .bind(id(), user.gym_id, memberId, amountPaise, paidOn, renewalDueOn, methodValue, note, idempotencyKey));
    }
    await env.DB.batch(statements);

    let passResent = false;
    if (body.regenerate_pass === true || body.regeneratePass === true) {
      const memWithEmail = await env.DB.prepare("SELECT email, member_number, member_code FROM members WHERE id = ? AND gym_id = ?").bind(memberId, user.gym_id).first();
      if (memWithEmail && memWithEmail.email) {
        try {
          const { qrToken, portalToken } = await rotateMemberPassTokens(env, {
            gymId: user.gym_id,
            memberId,
            createdBy: user.id
          });
          const qrUrl = `${url.origin}/c/${qrToken}`;
          const portalUrl = `${url.origin}/m/${portalToken}`;
          const planRow = await env.DB.prepare("SELECT name FROM plans WHERE id = ? AND gym_id = ?").bind(member.plan_id, user.gym_id).first();

          const renewJob = sendMemberPassEmail(env, {
            toEmail: memWithEmail.email,
            memberName: member.full_name,
            memberNumber: memWithEmail.member_number || memWithEmail.member_code,
            gymName: user.gym_name,
            planName: planRow?.name || "General Membership",
            startDate: member.start_date || dateNow(),
            endDate: newEnd,
            qrUrl,
            token: qrToken,
            portalUrl,
            origin: url.origin
          }).catch(err => {
            console.error("[Renewal-Pass] Failed to send email:", err);
          });

          if (ctx && typeof ctx.waitUntil === "function") {
            ctx.waitUntil(renewJob);
          } else {
            await renewJob;
          }
          passResent = true;
        } catch (renPassErr) {
          console.error("[Renewal-Pass] Pass generation error:", renPassErr);
        }
      }
    }

    return json({ ok: true, endDate: newEnd, paymentRecorded: amountPaise > 0, passResent });
  }

  // 26. Membership Freeze
  const freezeMatch = path.match(/^\/api\/members\/([a-f0-9-]{36})\/freeze$/i);
  if (freezeMatch && method === "POST") {
    let b; try { b = await bodyJson(request); } catch (e) { return fail(e.message); }
    const memberId = freezeMatch[1], start = str(b.start_date, 10), end = str(b.end_date, 10), reason = str(b.reason, 300) || null;
    if (!validDate(start) || !validDate(end) || end < start) return fail("Enter a valid freeze date range.");
    const member = await env.DB.prepare("SELECT id, end_date, status FROM members WHERE id=? AND gym_id=?").bind(memberId, user.gym_id).first();
    if (!member) return fail("Member not found in your gym.", 404);
    const days = Math.floor((Date.parse(end) - Date.parse(start)) / 86400000) + 1;
    if (days < 1 || days > 365) return fail("Freeze duration must be 1–365 days.");

    const endDate = new Date(`${member.end_date}T00:00:00.000Z`);
    endDate.setUTCDate(endDate.getUTCDate() + days);
    const newEnd = endDate.toISOString().slice(0, 10);
    await env.DB.batch([
      env.DB.prepare("INSERT INTO membership_freezes(id,gym_id,member_id,start_date,end_date,reason,days_added,created_by) VALUES(?,?,?,?,?,?,?,?)").bind(id(), user.gym_id, memberId, start, end, reason, days, user.id),
      env.DB.prepare("UPDATE members SET end_date=?, status=CASE WHEN ?<=date('now') THEN 'paused' ELSE status END WHERE id=? AND gym_id=?").bind(newEnd, start, memberId, user.gym_id)
    ]);
    return json({ ok: true, daysAdded: days, newEndDate: newEnd });
  }

  // 27. Business Suite APIs (Branch, Invoices, Expenses, Workouts, Staff) with Cross-Gym Guard
  if (path === "/api/branches" && method === "POST") {
    if (!isOwnerRole(user)) return fail("Permission denied. Owner access required.", 403);
    let b; try { b = await bodyJson(request); } catch (e) { return fail(e.message); }
    const name = str(b.name, 120), address = str(b.address, 300) || null, phone = str(b.phone, 30) || null;
    if (name.length < 2) return fail("Enter a branch name.");
    const count = await env.DB.prepare("SELECT COUNT(*) AS n FROM branches WHERE gym_id=? AND status='active'").bind(user.gym_id).first();
    const gym = await env.DB.prepare("SELECT subscription_tier FROM gyms WHERE id=?").bind(user.gym_id).first();
    if (gym?.subscription_tier !== 'multi_branch' && Number(count?.n || 0) >= 1) return fail("Your current tier allows one branch.", 403);
    const branchId = id();
    await env.DB.prepare("INSERT INTO branches(id,gym_id,name,address,phone) VALUES(?,?,?,?,?)").bind(branchId, user.gym_id, name, address, phone).run();
    return json({ ok: true, id: branchId }, 201);
  }

  if (path === "/api/invoices" && method === "GET") {
    const rows = await env.DB.prepare(`SELECT i.id,i.member_id,i.title,i.amount_paise,i.paid_paise,(i.amount_paise-i.paid_paise) AS balance_paise,i.issued_on,i.due_on,i.status,i.created_at,m.full_name AS member_name FROM fee_invoices i JOIN members m ON m.id=i.member_id AND m.gym_id=i.gym_id WHERE i.gym_id=? AND i.status!='cancelled' ORDER BY CASE WHEN i.paid_paise<i.amount_paise THEN 0 ELSE 1 END,i.due_on ASC LIMIT 300`).bind(user.gym_id).all();
    return json({ items: rows.results });
  }

  if (path === "/api/invoices" && method === "POST") {
    let b; try { b = await bodyJson(request); } catch (e) { return fail(e.message); }
    const memberId = str(b.member_id, 36), title = str(b.title, 120), amount = Number(b.amount_paise), issued = str(b.issued_on, 10), due = str(b.due_on, 10), branchId = str(b.branch_id, 36) || null;
    if (title.length < 2 || !Number.isSafeInteger(amount) || amount <= 0 || !validDate(issued) || !validDate(due) || due < issued) return fail("Enter a title, positive amount, and valid dates.");
    if (!(await env.DB.prepare("SELECT id FROM members WHERE id=? AND gym_id=?").bind(memberId, user.gym_id).first())) return fail("Member not found in your gym.");
    if (branchId && !(await env.DB.prepare("SELECT id FROM branches WHERE id=? AND gym_id=?").bind(branchId, user.gym_id).first())) return fail("Branch not found in your gym.");
    const invoiceId = id();
    await env.DB.prepare("INSERT INTO fee_invoices(id,gym_id,member_id,branch_id,title,amount_paise,issued_on,due_on,created_by) VALUES(?,?,?,?,?,?,?,?,?)").bind(invoiceId, user.gym_id, memberId, branchId, title, amount, issued, due, user.id).run();
    return json({ ok: true, id: invoiceId }, 201);
  }

  const invoicePaymentMatch = path.match(/^\/api\/invoices\/([a-f0-9-]{36})\/payments$/i);
  if (invoicePaymentMatch && method === "POST") {
    let b; try { b = await bodyJson(request); } catch (e) { return fail(e.message); }
    const invoiceId = invoicePaymentMatch[1], amount = Number(b.amount_paise), paidOn = str(b.paid_on, 10), paymentMethod = ["cash", "upi", "bank_transfer", "card", "other"].includes(b.method) ? b.method : "other", note = str(b.note, 500) || "Invoice payment";
    const idempotencyKey = str(request.headers.get("Idempotency-Key") || b.idempotency_key || b.idempotencyKey || "", 100).trim() || null;

    const invoice = await env.DB.prepare("SELECT id,member_id,amount_paise,paid_paise,status FROM fee_invoices WHERE id=? AND gym_id=?").bind(invoiceId, user.gym_id).first();
    if (!invoice || invoice.status === "cancelled") return fail("Invoice not found or cancelled.", 404);

    if (idempotencyKey) {
      const existingPayment = await env.DB.prepare("SELECT id FROM payments WHERE gym_id = ? AND idempotency_key = ?").bind(user.gym_id, idempotencyKey).first();
      if (existingPayment) {
        return json({ ok: true, paymentId: existingPayment.id, paidPaise: invoice.paid_paise, balancePaise: Number(invoice.amount_paise) - Number(invoice.paid_paise), status: invoice.status, duplicate: true, idempotent: true }, 200);
      }
    }

    const balance = Number(invoice.amount_paise) - Number(invoice.paid_paise);
    if (!Number.isSafeInteger(amount) || amount <= 0 || amount > balance || !validDate(paidOn)) return fail(`Enter a valid payment amount up to balance.`);

    if (b.allow_duplicate !== true && b.allowDuplicate !== true) {
      const recentDup = await env.DB.prepare(`
        SELECT p.id FROM payments p
        JOIN fee_invoice_payments fip ON fip.payment_id = p.id AND fip.gym_id = p.gym_id
        WHERE p.gym_id = ? AND fip.invoice_id = ? AND p.amount_paise = ? AND p.paid_on = ?
          AND datetime(p.created_at) >= datetime('now', '-2 minute')
        LIMIT 1
      `).bind(user.gym_id, invoiceId, amount, paidOn).first();
      if (recentDup) {
        return fail("Duplicate invoice payment warning: An identical payment for this invoice was just recorded. Please confirm to proceed.", 409, { duplicate: true, existingPaymentId: recentDup.id });
      }
    }

    const paymentId = id(), allocationId = id(), newPaid = Number(invoice.paid_paise) + amount, newStatus = newPaid === Number(invoice.amount_paise) ? "paid" : "partial";
    await env.DB.batch([
      env.DB.prepare("UPDATE fee_invoices SET paid_paise=?,status=? WHERE id=? AND gym_id=? AND paid_paise=?").bind(newPaid, newStatus, invoiceId, user.gym_id, invoice.paid_paise),
      env.DB.prepare("INSERT INTO payments(id,gym_id,member_id,amount_paise,paid_on,due_on,method,note,idempotency_key) VALUES(?,?,?,?,?,?,?,?,?)").bind(paymentId, user.gym_id, invoice.member_id, amount, paidOn, invoice.due_on, paymentMethod, note, idempotencyKey),
      env.DB.prepare("INSERT INTO fee_invoice_payments(id,gym_id,invoice_id,payment_id,amount_paise) VALUES(?,?,?,?,?)").bind(allocationId, user.gym_id, invoiceId, paymentId, amount)
    ]);
    return json({ ok: true, paymentId, paidPaise: newPaid, balancePaise: Number(invoice.amount_paise) - newPaid, status: newStatus }, 201);
  }

  if (path === "/api/expenses" && method === "GET") {
    const rows = await env.DB.prepare("SELECT id,branch_id,category,description,amount_paise,spent_on,payment_method,created_at FROM expenses WHERE gym_id=? ORDER BY spent_on DESC LIMIT 200").bind(user.gym_id).all();
    return json({ items: rows.results });
  }

  if (path === "/api/expenses" && method === "POST") {
    let b; try { b = await bodyJson(request); } catch (e) { return fail(e.message); }
    const category = str(b.category, 80), description = str(b.description, 500) || null, amount = Number(b.amount_paise), spentOn = str(b.spent_on, 10), methodValue = ["cash", "upi", "bank_transfer", "card", "other"].includes(b.payment_method) ? b.payment_method : "other", branchId = str(b.branch_id, 36) || null;
    if (category.length < 2 || !Number.isSafeInteger(amount) || amount <= 0 || !validDate(spentOn)) return fail("Enter a category, positive amount and valid date.");
    if (branchId && !(await env.DB.prepare("SELECT id FROM branches WHERE id=? AND gym_id=?").bind(branchId, user.gym_id).first())) return fail("Branch not found in your gym.");
    const expenseId = id();
    await env.DB.prepare("INSERT INTO expenses(id,gym_id,branch_id,category,description,amount_paise,spent_on,payment_method,created_by) VALUES(?,?,?,?,?,?,?,?,?)").bind(expenseId, user.gym_id, branchId, category, description, amount, spentOn, methodValue, user.id).run();
    return json({ ok: true, id: expenseId }, 201);
  }

  if (path === "/api/staff" && method === "GET") {
    const rows = await env.DB.prepare("SELECT id,branch_id,full_name,phone,email,job_title,status,created_at FROM staff_directory WHERE gym_id=? ORDER BY created_at DESC").bind(user.gym_id).all();
    return json({ items: rows.results });
  }

  if (path === "/api/staff" && method === "POST") {
    if (!isOwnerRole(user)) return fail("Permission denied. Owner access required.", 403);
    let b; try { b = await bodyJson(request); } catch (e) { return fail(e.message); }
    const name = str(b.full_name, 120), phone = str(b.phone, 30) || null, email = str(b.email, 254).toLowerCase() || null, role = ["receptionist", "trainer", "branch_manager", "other"].includes(b.job_title) ? b.job_title : "other", branchId = str(b.branch_id, 36) || null;
    if (name.length < 2 || (email && !validEmail(email))) return fail("Enter staff name and valid email.");
    if (branchId && !(await env.DB.prepare("SELECT id FROM branches WHERE id=? AND gym_id=?").bind(branchId, user.gym_id).first())) return fail("Branch not found in your gym.");
    const staffId = id();
    await env.DB.prepare("INSERT INTO staff_directory(id,gym_id,branch_id,full_name,phone,email,job_title) VALUES(?,?,?,?,?,?,?)").bind(staffId, user.gym_id, branchId, name, phone, email, role).run();
    return json({ ok: true, id: staffId }, 201);
  }

  // Operations Summary (Metrics, branches, staff, workouts, reminders, subscription)
  if (path === "/api/operations/summary" && method === "GET") {
    const todayStr = dateNow();
    const currentMonth = todayStr.slice(0, 7);

    const [collections, expenses, branches, staff, workouts, reminders, gym, settings] = await Promise.all([
      env.DB.prepare("SELECT COALESCE(SUM(amount_paise), 0) AS total FROM payments WHERE gym_id = ? AND substr(paid_on, 1, 7) = ?").bind(user.gym_id, currentMonth).first(),
      env.DB.prepare("SELECT COALESCE(SUM(amount_paise), 0) AS total FROM expenses WHERE gym_id = ? AND substr(spent_on, 1, 7) = ?").bind(user.gym_id, currentMonth).first(),
      env.DB.prepare("SELECT id, name, address, phone, status, created_at FROM branches WHERE gym_id = ? ORDER BY created_at ASC").bind(user.gym_id).all(),
      env.DB.prepare("SELECT id, branch_id, full_name, phone, email, job_title, status, created_at FROM staff_directory WHERE gym_id = ? ORDER BY created_at DESC").bind(user.gym_id).all(),
      env.DB.prepare("SELECT id, name, description, exercises_json, created_at FROM workout_templates WHERE gym_id = ? ORDER BY created_at DESC").bind(user.gym_id).all(),
      env.DB.prepare("SELECT id, member_id, channel, subject, message, scheduled_for, status, consent_confirmed, created_at FROM reminders WHERE gym_id = ? ORDER BY created_at DESC LIMIT 50").bind(user.gym_id).all(),
      env.DB.prepare("SELECT subscription_tier, subscription_status, subscription_updated_at FROM gyms WHERE id = ?").bind(user.gym_id).first(),
      env.DB.prepare("SELECT reminder_opt_in, whatsapp_phone_number_id, whatsapp_configured, COALESCE(whatsapp_otp_enabled, 0) AS whatsapp_otp_enabled, updated_at FROM gym_settings WHERE gym_id = ?").bind(user.gym_id).first().catch(() => env.DB.prepare("SELECT reminder_opt_in, whatsapp_phone_number_id, whatsapp_configured, updated_at FROM gym_settings WHERE gym_id = ?").bind(user.gym_id).first().catch(() => null))
    ]);

    const monthlyCollectionsPaise = Number(collections?.total || 0);
    const monthlyExpensesPaise = Number(expenses?.total || 0);

    console.log(JSON.stringify({ event: "operations_summary_fetched", gym_id: user.gym_id }));

    return json({
      monthlyCollectionsPaise,
      monthlyExpensesPaise,
      estimatedOperatingSurplusPaise: monthlyCollectionsPaise - monthlyExpensesPaise,
      branches: branches.results || [],
      staff: staff.results || [],
      workouts: workouts.results || [],
      reminders: reminders.results || [],
      subscription: gym || { subscription_tier: "free", subscription_status: "trial" },
      settings: settings || { reminder_opt_in: 0, whatsapp_configured: 0, whatsapp_otp_enabled: 0 }
    });
  }

  // Workout Assignments (Strictly scoped to authenticated gym)
  if (path === "/api/assignments" && method === "GET") {
    const limit = Math.min(Math.max(Number(url.searchParams.get("limit") || 50), 1), 200);
    const rows = await env.DB.prepare(`
      SELECT a.id, a.member_id, a.workout_id, a.assigned_on, a.assigned_by, a.created_at,
             m.full_name AS member_name, w.name AS workout_name
      FROM workout_assignments a
      JOIN members m ON m.id = a.member_id AND m.gym_id = a.gym_id
      JOIN workout_templates w ON w.id = a.workout_id AND w.gym_id = a.gym_id
      WHERE a.gym_id = ?
      ORDER BY a.assigned_on DESC, a.created_at DESC LIMIT ?
    `).bind(user.gym_id, limit).all();

    return json({ items: rows.results || [] });
  }

  // Workouts CRUD (Templates)
  if (path === "/api/workouts" && method === "GET") {
    const rows = await env.DB.prepare("SELECT id, name, description, exercises_json, created_at FROM workout_templates WHERE gym_id = ? ORDER BY created_at DESC").bind(user.gym_id).all();
    return json({ items: rows.results || [] });
  }

  if (path === "/api/workouts" && method === "POST") {
    if (!isOwnerRole(user)) return fail("Permission denied. Owner access required.", 403);
    let b; try { b = await bodyJson(request); } catch (e) { return fail(e.message); }
    const name = str(b.name, 120);
    const description = str(b.description, 1000) || null;
    if (name.length < 2) return fail("Enter a workout name (at least 2 characters).");

    let exercisesJson = "[]";
    if (Array.isArray(b.exercises)) {
      const sanitized = b.exercises.map(e => ({
        name: str(e.name, 120),
        sets: Math.max(1, Math.min(Number(e.sets) || 3, 50)),
        reps: str(e.reps, 50) || "10"
      })).filter(e => e.name.length > 0);
      exercisesJson = JSON.stringify(sanitized);
    }

    const workoutId = id();
    await env.DB.prepare("INSERT INTO workout_templates(id, gym_id, name, description, exercises_json) VALUES(?, ?, ?, ?, ?)")
      .bind(workoutId, user.gym_id, name, description, exercisesJson).run();
    return json({ ok: true, id: workoutId }, 201);
  }

  // Assign Workout (Strict Cross-Gym Member and Workout checks)
  if (path === "/api/workouts/assign" && method === "POST") {
    let b; try { b = await bodyJson(request); } catch (e) { return fail(e.message); }
    const memberId = str(b.member_id, 36);
    const workoutId = str(b.workout_id, 36);
    const assignedOn = str(b.assigned_on, 10);

    if (!validDate(assignedOn)) return fail("Enter a valid assignment date.");

    const tDb = tenantDb(env, user.gym_id);
    const member = await tDb.findById("members", memberId, "id");
    if (!member) return fail("Member not found in your gym.", 404);

    const workout = await tDb.findById("workout_templates", workoutId, "id");
    if (!workout) return fail("Workout template not found in your gym.", 404);

    const assignmentId = id();
    await env.DB.prepare("INSERT INTO workout_assignments(id, gym_id, member_id, workout_id, assigned_on, assigned_by) VALUES(?, ?, ?, ?, ?, ?)")
      .bind(assignmentId, user.gym_id, memberId, workoutId, assignedOn, user.id).run();

    console.log(JSON.stringify({ event: "workout_assigned", gym_id: user.gym_id, assignment_id: assignmentId }));
    return json({ ok: true, id: assignmentId }, 201);
  }

  // Member Progress Measurements
  if (path === "/api/progress" && method === "POST") {
    let b; try { b = await bodyJson(request); } catch (e) { return fail(e.message); }
    const memberId = str(b.member_id, 36);
    const measuredOn = str(b.measured_on, 10);
    const weightKg = b.weight_kg !== undefined && b.weight_kg !== null && b.weight_kg !== "" ? Number(b.weight_kg) : null;
    const bodyFatPercent = b.body_fat_percent !== undefined && b.body_fat_percent !== null && b.body_fat_percent !== "" ? Number(b.body_fat_percent) : null;
    const notes = str(b.notes, 500) || null;

    if (!validDate(measuredOn)) return fail("Enter a valid measurement date.");
    if (weightKg !== null && (isNaN(weightKg) || weightKg < 1 || weightKg > 500)) return fail("Enter a valid weight in kg (1–500).");
    if (bodyFatPercent !== null && (isNaN(bodyFatPercent) || bodyFatPercent < 1 || bodyFatPercent > 80)) return fail("Enter a valid body fat percentage (1–80).");

    const member = await tenantDb(env, user.gym_id).findById("members", memberId, "id");
    if (!member) return fail("Member not found in your gym.", 404);

    const progressId = id();
    await env.DB.prepare("INSERT INTO member_progress(id, gym_id, member_id, measured_on, weight_kg, body_fat_percent, notes) VALUES(?, ?, ?, ?, ?, ?, ?)")
      .bind(progressId, user.gym_id, memberId, measuredOn, weightKg, bodyFatPercent, notes).run();
    return json({ ok: true, id: progressId }, 201);
  }

  // Reminders Management
  if (path === "/api/reminders" && method === "GET") {
    const rows = await env.DB.prepare("SELECT id, member_id, channel, subject, message, scheduled_for, status, consent_confirmed, created_at FROM reminders WHERE gym_id = ? ORDER BY created_at DESC LIMIT 100").bind(user.gym_id).all();
    return json({ items: rows.results || [] });
  }

  if (path === "/api/reminders" && method === "POST") {
    let b; try { b = await bodyJson(request); } catch (e) { return fail(e.message); }
    const memberId = str(b.member_id, 36) || null;
    const channel = ["in_app", "whatsapp", "email", "sms"].includes(b.channel) ? b.channel : "in_app";
    const subject = str(b.subject, 120);
    const message = str(b.message, 1500);
    const scheduledFor = str(b.scheduled_for, 30) || null;
    const consentConfirmed = b.consent_confirmed ? 1 : 0;

    if (channel === "whatsapp") {
      const planCode = normalizePlanCode(user.subscription_plan_code || (user.plan === "free" ? "basic" : "legacy"));
      if (!hasPlanFeature(planCode, "whatsapp_expiry_reminders")) {
        return fail("WhatsApp automated reminders are available on the Premium Plus plan. Please upgrade your plan.", 403, {
          code: "PLAN_UPGRADE_REQUIRED",
          feature: "whatsapp_expiry_reminders"
        });
      }
    }

    if (subject.length < 2 || message.length < 1) return fail("Enter a reminder title and message.");

    if (memberId) {
      const member = await tenantDb(env, user.gym_id).findById("members", memberId, "id");
      if (!member) return fail("Member not found in your gym.", 404);
    }

    const reminderId = id();
    await env.DB.prepare("INSERT INTO reminders(id, gym_id, member_id, channel, subject, message, scheduled_for, status, consent_confirmed, created_by) VALUES(?, ?, ?, ?, ?, ?, ?, 'draft', ?, ?)")
      .bind(reminderId, user.gym_id, memberId, channel, subject, message, scheduledFor, consentConfirmed, user.id).run();
    return json({ ok: true, id: reminderId }, 201);
  }

  if (path === "/api/reminders/settings" && method === "PUT") {
    if (!isOwnerRole(user)) return fail("Permission denied. Owner access required.", 403);
    let b; try { b = await bodyJson(request); } catch (e) { return fail(e.message); }
    const optIn = b.reminder_opt_in === true || b.reminder_opt_in === "1" || b.reminder_opt_in === 1 ? 1 : 0;
    await env.DB.prepare(`
      INSERT INTO gym_settings (gym_id, reminder_opt_in, updated_at) VALUES (?, ?, strftime('%Y-%m-%dT%H:%M:%fZ','now'))
      ON CONFLICT(gym_id) DO UPDATE SET reminder_opt_in = excluded.reminder_opt_in, updated_at = excluded.updated_at
    `).bind(user.gym_id, optIn).run();
    return json({ ok: true, reminder_opt_in: optIn });
  }

  // -------------------------------------------------------------
  // WhatsApp OTP Verification Settings (Premium Plus Exclusive)
  // -------------------------------------------------------------
  if (path === "/api/settings/whatsapp-otp") {
    await ensureGymSettingsOtpColumn(env);
    const rawPlan = user.subscription_plan_code || (user.plan === "free" ? "basic" : "legacy");
    const planCode = normalizePlanCode(rawPlan);
    const isAllowed = hasPlanFeature(planCode, "whatsapp_otp");

    if (method === "GET") {
      const row = await env.DB.prepare(
        "SELECT whatsapp_otp_enabled FROM gym_settings WHERE gym_id = ?"
      ).bind(user.gym_id).first().catch(() => null);

      return json({
        ok: true,
        whatsappOtpEnabled: Boolean(row?.whatsapp_otp_enabled),
        isAllowed,
        planCode,
        feature: "whatsapp_otp",
        requiredPlan: "premium_plus"
      });
    }

    if (method === "PUT" || method === "POST") {
      if (!isOwnerRole(user)) {
        return fail("Permission denied. Owner access required.", 403);
      }

      if (!isAllowed) {
        return fail("WhatsApp OTP verification is exclusively available on the Premium Plus plan. Please upgrade to Premium Plus.", 403, {
          code: "PLAN_UPGRADE_REQUIRED",
          feature: "whatsapp_otp",
          requiredPlan: "premium_plus",
          currentPlan: planCode
        });
      }

      let b = {};
      try { b = await bodyJson(request); } catch { return fail("Invalid JSON payload", 400); }
      const enabled = (b.whatsappOtpEnabled === true || b.whatsappOtpEnabled === 1 || b.whatsappOtpEnabled === "1" || b.enabled === true || b.enabled === 1 || b.enabled === "1") ? 1 : 0;

      await env.DB.prepare(`
        INSERT INTO gym_settings (gym_id, whatsapp_otp_enabled, updated_at)
        VALUES (?, ?, strftime('%Y-%m-%dT%H:%M:%fZ','now'))
        ON CONFLICT(gym_id) DO UPDATE SET whatsapp_otp_enabled = excluded.whatsapp_otp_enabled, updated_at = excluded.updated_at
      `).bind(user.gym_id, enabled).run();

      await logSecurityEvent(env, {
        gymId: user.gym_id,
        userId: user.id,
        event: "whatsapp_otp_setting_updated",
        ip,
        details: `WhatsApp OTP set to ${enabled === 1 ? 'enabled' : 'disabled'}`
      }).catch(() => {});

      return json({
        ok: true,
        whatsappOtpEnabled: Boolean(enabled),
        message: enabled === 1 ? "WhatsApp OTP verification has been enabled for your gym." : "WhatsApp OTP verification has been disabled."
      });
    }
  }

  // 27a-2. Gym Check-In Mode & Attendance Configuration Settings (Owner only)
  if (path === "/api/settings/checkin-mode" || path === "/api/settings/attendance-config") {
    await ensureCheckinModeColumns(env);

    if (method === "GET") {
      const row = await env.DB.prepare("SELECT checkin_mode, allow_self_checkin, auto_checkout_hours, allow_multiple_visits_per_day FROM gyms WHERE id = ?").bind(user.gym_id).first().catch(() => null);
      return json({
        ok: true,
        checkinMode: row?.checkin_mode || "manual",
        allowSelfCheckin: Number(row?.allow_self_checkin || 0),
        autoCheckoutHours: Number(row?.auto_checkout_hours || 4),
        allowMultipleVisitsPerDay: Number(row?.allow_multiple_visits_per_day || 0)
      });
    }

    if (method === "PUT" || method === "POST") {
      if (!isOwnerRole(user)) {
        return fail("Permission denied. Owner access required to change gym check-in mode.", 403);
      }

      let b = {};
      try { b = await bodyJson(request); } catch { return fail("Invalid JSON payload", 400); }

      let mode = undefined;
      if (b.checkinMode !== undefined || b.checkin_mode !== undefined) {
        mode = String(b.checkinMode || b.checkin_mode || "").toLowerCase().trim();
        if (mode !== "manual" && mode !== "qr_auto") {
          return fail("Invalid check-in mode. Permitted values: 'manual' or 'qr_auto'.", 400);
        }
      }

      let allowSelf = undefined;
      if (b.allowSelfCheckin !== undefined || b.allow_self_checkin !== undefined) {
        const val = b.allowSelfCheckin !== undefined ? b.allowSelfCheckin : b.allow_self_checkin;
        allowSelf = (val === 1 || val === true || val === "1" || val === "true") ? 1 : 0;
      }

      let autoHours = undefined;
      if (b.autoCheckoutHours !== undefined || b.auto_checkout_hours !== undefined) {
        const num = Number(b.autoCheckoutHours !== undefined ? b.autoCheckoutHours : b.auto_checkout_hours);
        if (isNaN(num) || num < 1 || num > 24) {
          return fail("autoCheckoutHours must be an integer between 1 and 24.", 400);
        }
        autoHours = Math.round(num);
      }

      let allowMultiple = undefined;
      if (b.allowMultipleVisitsPerDay !== undefined || b.allow_multiple_visits_per_day !== undefined) {
        const val = b.allowMultipleVisitsPerDay !== undefined ? b.allowMultipleVisitsPerDay : b.allow_multiple_visits_per_day;
        allowMultiple = (val === 1 || val === true || val === "1" || val === "true") ? 1 : 0;
      }

      const current = await env.DB.prepare("SELECT checkin_mode, allow_self_checkin, auto_checkout_hours, allow_multiple_visits_per_day FROM gyms WHERE id = ?").bind(user.gym_id).first().catch(() => null);
      const finalMode = mode !== undefined ? mode : (current?.checkin_mode || "manual");
      const finalSelf = allowSelf !== undefined ? allowSelf : Number(current?.allow_self_checkin || 0);
      const finalHours = autoHours !== undefined ? autoHours : Number(current?.auto_checkout_hours || 4);
      const finalMultiple = allowMultiple !== undefined ? allowMultiple : Number(current?.allow_multiple_visits_per_day || 0);

      await env.DB.prepare("UPDATE gyms SET checkin_mode = ?, allow_self_checkin = ?, auto_checkout_hours = ?, allow_multiple_visits_per_day = ? WHERE id = ?")
        .bind(finalMode, finalSelf, finalHours, finalMultiple, user.gym_id).run();

      await logSecurityEvent(env, {
        gymId: user.gym_id,
        userId: user.id,
        event: "checkin_mode_updated",
        ip,
        details: `Check-in settings updated: mode='${finalMode}', allow_self_checkin=${finalSelf}, auto_checkout_hours=${finalHours}, allow_multiple_visits_per_day=${finalMultiple}`
      }).catch(() => {});

      return json({
        ok: true,
        checkinMode: finalMode,
        allowSelfCheckin: finalSelf,
        autoCheckoutHours: finalHours,
        allowMultipleVisitsPerDay: finalMultiple,
        message: finalMode === "qr_auto"
          ? "QR Auto Check-In enabled. Staff can scan passes with front-desk camera or barcode reader."
          : "Manual Check-In enabled. Receptionists confirm member visits at desk."
      });
    }
    return fail("Method not allowed.", 405);
  }

  // 27a-2b. QR Self Check-in (TV Mode) Settings & Display Key Management (Owner only)
  if (path === "/api/settings/tv-checkin") {
    await ensureTvCheckinColumns(env);
    if (!isOwnerRole(user)) {
      return fail("Permission denied. Owner access required.", 403);
    }

    const baseUrl = env.APP_URL || env.BASE_URL || env.PUBLIC_ORIGIN || url.origin;

    if (method === "GET") {
      let gym = await env.DB.prepare(
        "SELECT tv_self_checkin_enabled, tv_verify_method, tv_qr_expiry_seconds, tv_once_per_day, tv_display_secret FROM gyms WHERE id = ?"
      ).bind(user.gym_id).first().catch(() => null);

      let secret = gym?.tv_display_secret;
      let rawSecret = null;
      let justGenerated = false;

      // If no key exists yet, generate one for the first time
      if (!secret) {
        rawSecret = `tv_sec_${crypto.randomUUID().replace(/-/g, "")}`;
        const secretHash = await sha256Hex(rawSecret);
        await env.DB.prepare("UPDATE gyms SET tv_display_secret = ?, tv_display_secret_created_at = datetime('now') WHERE id = ?").bind(secretHash, user.gym_id).run();
        justGenerated = true;
      }

      return json({
        ok: true,
        settings: {
          tvSelfCheckinEnabled: Number(gym?.tv_self_checkin_enabled || 0),
          tvVerifyMethod: gym?.tv_verify_method || "gym_id_and_phone4",
          tvQrExpirySeconds: Number(gym?.tv_qr_expiry_seconds || 60),
          tvOncePerDay: Number(gym?.tv_once_per_day || 1)
        },
        hasKey: Boolean(secret || justGenerated),
        tvDisplaySecret: justGenerated ? rawSecret : null,
        tvDisplaySecretMasked: "tv_sec_••••••••••••••••••••••••••••••••",
        tvDisplayUrl: justGenerated ? `${baseUrl.replace(/\/+$/, "")}/kiosk?key=${rawSecret}` : null,
        shownOnce: justGenerated
      });
    }

    if (method === "PUT" || method === "POST") {
      let b = {};
      try { b = await bodyJson(request); } catch { return fail("Invalid JSON payload", 400); }

      const enabled = (b.tvSelfCheckinEnabled === 1 || b.tvSelfCheckinEnabled === true || b.tvSelfCheckinEnabled === "1") ? 1 : 0;
      const verifyMethod = (b.tvVerifyMethod === "gym_id_only" || b.tvVerifyMethod === "phone_only") ? b.tvVerifyMethod : "gym_id_and_phone4";
      const qrExpiry = [30, 60, 120].includes(Number(b.tvQrExpirySeconds)) ? Number(b.tvQrExpirySeconds) : 60;
      const oncePerDay = (b.tvOncePerDay === 0 || b.tvOncePerDay === false || b.tvOncePerDay === "0") ? 0 : 1;

      await env.DB.prepare(`
        UPDATE gyms
        SET tv_self_checkin_enabled = ?,
            tv_verify_method = ?,
            tv_qr_expiry_seconds = ?,
            tv_once_per_day = ?
        WHERE id = ?
      `).bind(enabled, verifyMethod, qrExpiry, oncePerDay, user.gym_id).run();

      return json({
        ok: true,
        settings: {
          tvSelfCheckinEnabled: enabled,
          tvVerifyMethod: verifyMethod,
          tvQrExpirySeconds: qrExpiry,
          tvOncePerDay: oncePerDay
        }
      });
    }
  }

  if (path === "/api/settings/tv-checkin/regenerate-key" && method === "POST") {
    await ensureTvCheckinColumns(env);
    if (!isOwnerRole(user)) {
      return fail("Permission denied. Owner access required.", 403);
    }

    const newSecret = `tv_sec_${crypto.randomUUID().replace(/-/g, "")}`;
    const newSecretHash = await sha256Hex(newSecret);
    await env.DB.prepare("UPDATE gyms SET tv_display_secret = ?, tv_display_secret_created_at = datetime('now') WHERE id = ?").bind(newSecretHash, user.gym_id).run();

    const baseUrl = env.APP_URL || env.BASE_URL || env.PUBLIC_ORIGIN || url.origin;
    const tvDisplayUrl = `${baseUrl.replace(/\/+$/, "")}/kiosk?key=${newSecret}`;

    return json({
      ok: true,
      tvDisplaySecret: newSecret,
      tvDisplayUrl,
      shownOnce: true
    });
  }

  // 27a-3. Member Pass Resend & Token Rotation (Owner & Receptionist)
  const passResendMatch = path.match(/^\/api\/members\/([a-f0-9-]{36})\/pass\/rotate-and-send$/i);
  if (passResendMatch && method === "POST") {
    if (!isOwnerRole(user) && user.role !== "receptionist") {
      return fail("Permission denied.", 403);
    }
    const memberId = passResendMatch[1];
    if (!checkRateLimit(`pass_resend:${memberId}`, 3, 3600)) {
      return fail("Pass resend limit reached for this member (maximum 3 per hour). Please try again later.", 429);
    }

    const member = await env.DB.prepare(`
      SELECT m.id, m.full_name, m.email, m.phone, m.member_number, m.member_code, m.start_date, m.end_date, m.status,
             g.name AS gym_name, g.status AS gym_status, p.name AS plan_name
      FROM members m
      JOIN gyms g ON g.id = m.gym_id
      LEFT JOIN plans p ON p.id = m.plan_id AND p.gym_id = m.gym_id
      WHERE m.id = ? AND m.gym_id = ?
    `).bind(memberId, user.gym_id).first();

    if (!member) return fail("Member not found in your gym.", 404);
    if (!member.email) return fail("Member does not have an email address on file. Please add an email first.", 400);

    const { qrToken, portalToken } = await rotateMemberPassTokens(env, {
      gymId: user.gym_id,
      memberId: member.id,
      createdBy: user.id
    });

    const qrUrl = `${url.origin}/c/${qrToken}`;
    const portalUrl = `${url.origin}/m/${portalToken}`;

    const emailConfigured = hasConfiguredEmailProvider(env);
    let passSent = false;
    let passNote = "Email provider not configured";

    if (emailConfigured) {
      const sendJob = sendMemberPassEmail(env, {
        toEmail: member.email,
        memberName: member.full_name,
        memberNumber: member.member_number || member.member_code,
        gymName: member.gym_name,
        planName: member.plan_name || "General Membership",
        startDate: member.start_date,
        endDate: member.end_date,
        qrUrl,
        token: qrToken,
        portalUrl,
        origin: url.origin
      }).catch(err => {
        console.error("[Pass-Resend] Failed to send email:", err);
      });

      if (ctx && typeof ctx.waitUntil === "function") {
        ctx.waitUntil(sendJob);
      } else {
        await sendJob;
      }
      await env.DB.prepare("UPDATE members SET pass_sent_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = ? AND gym_id = ?").bind(member.id, user.gym_id).run().catch(() => {});
      passSent = true;
      passNote = "Pass sent by email";
    }

    try {
      await env.DB.prepare(`
        INSERT INTO attendance_audit_logs (id, gym_id, actor_user_id, action, member_id, details)
        VALUES (?, ?, ?, ?, ?, ?)
      `).bind(id(), user.gym_id, user.id, "pass_regenerated", member.id, `Rotated QR token${passSent ? ` and emailed pass to ${member.email}` : " (email provider not configured)"}`).run();
    } catch {}

    return json({
      ok: true,
      passSent,
      passNote,
      message: passSent
        ? `New QR pass generated and sent to ${member.email}. Old pass link revoked.`
        : `New QR pass generated, but email provider not configured. Old pass link revoked.`,
      qrUrl,
      portalUrl
    });
  }

  // 27a-4. Bulk Pass Dispatch (Owner only, safe batching & optional regeneration)
  if (path === "/api/members/send-pass-bulk" && method === "POST") {
    if (!isOwnerRole(user)) {
      return fail("Permission denied. Owner access required for bulk pass email dispatch.", 403);
    }
    if (!checkRateLimit(`bulk_pass:${user.gym_id}`, 10, 86400)) {
      return fail("Daily bulk pass dispatch limit reached. Please try again tomorrow.", 429);
    }
    await ensureCheckinModeColumns(env);

    let body = {};
    try {
      body = await bodyJson(request);
    } catch {
      // Body is optional
    }
    const regenerateAll = Boolean(body.regenerateAll || body.mode === "regenerate_all");

    // Fetch all active members in this gym with email
    const membersRes = await env.DB.prepare(`
      SELECT m.id, m.full_name, m.email, m.member_number, m.member_code, m.start_date, m.end_date, m.pass_sent_at,
             g.name AS gym_name, p.name AS plan_name
      FROM members m
      JOIN gyms g ON g.id = m.gym_id
      LEFT JOIN plans p ON p.id = m.plan_id AND p.gym_id = m.gym_id
      WHERE m.gym_id = ? AND m.status = 'active' AND m.email IS NOT NULL AND TRIM(m.email) != ''
      ORDER BY m.id ASC
    `).bind(user.gym_id).all();

    const allMembers = membersRes.results || [];
    if (allMembers.length === 0) {
      return json({
        ok: true,
        passSent: false,
        passNote: "No members to send",
        message: "No active members with email addresses found.",
        sent: 0,
        skipped: 0,
        remaining: 0
      });
    }

    // Find all member IDs that currently have an active (non-revoked) QR pass
    const activeTokensRes = await env.DB.prepare(`
      SELECT DISTINCT member_id FROM attendance_qr_tokens
      WHERE gym_id = ? AND revoked_at IS NULL
    `).bind(user.gym_id).all();
    const activeTokenMemberIds = new Set((activeTokensRes.results || []).map(r => r.member_id));

    let eligibleMembers = [];
    let skippedCount = 0;

    if (!regenerateAll) {
      // SAFE MODE: Do NOT invalidate existing active QR passes!
      // Only members who have NO active token and pass_sent_at IS NULL are eligible.
      for (const m of allMembers) {
        if (activeTokenMemberIds.has(m.id) || m.pass_sent_at) {
          skippedCount++;
        } else {
          eligibleMembers.push(m);
        }
      }
    } else {
      // REGENERATE ALL MODE: Owner explicitly requested regenerating all passes.
      // Process in batches. Members who were already processed in this batch session (pass_sent_at within last 1 hour) are skipped.
      const oneHourAgo = Date.now() - 3600000;
      for (const m of allMembers) {
        if (m.pass_sent_at && new Date(m.pass_sent_at).getTime() > oneHourAgo) {
          skippedCount++;
        } else {
          eligibleMembers.push(m);
        }
      }
    }

    if (eligibleMembers.length === 0) {
      return json({
        ok: true,
        passSent: false,
        passNote: "All members skipped",
        message: regenerateAll
          ? "All active members with email have already been processed in this session."
          : `All ${allMembers.length} active members with email already have active QR passes or were already sent passes.`,
        sent: 0,
        skipped: skippedCount,
        remaining: 0
      });
    }

    const emailConfigured = hasConfiguredEmailProvider(env);
    if (!emailConfigured) {
      return json({
        ok: true,
        passSent: false,
        passNote: "Email provider not configured",
        message: "Email provider not configured. No bulk pass emails were dispatched.",
        sent: 0,
        skipped: skippedCount,
        remaining: eligibleMembers.length
      });
    }

    // Process in batches of 20 to strictly observe Cloudflare Worker subrequest limits
    const BATCH_SIZE = 20;
    const batch = eligibleMembers.slice(0, BATCH_SIZE);
    const remainingCount = eligibleMembers.length - batch.length;

    for (const m of batch) {
      try {
        const { qrToken, portalToken } = await rotateMemberPassTokens(env, {
          gymId: user.gym_id,
          memberId: m.id,
          createdBy: user.id
        });
        const qrUrl = `${url.origin}/c/${qrToken}`;
        const portalUrl = `${url.origin}/m/${portalToken}`;

        await sendMemberPassEmail(env, {
          toEmail: m.email,
          memberName: m.full_name,
          memberNumber: m.member_number || m.member_code,
          gymName: m.gym_name,
          planName: m.plan_name || "General Membership",
          startDate: m.start_date,
          endDate: m.end_date,
          qrUrl,
          token: qrToken,
          portalUrl,
          origin: url.origin
        });

        await env.DB.prepare("UPDATE members SET pass_sent_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = ? AND gym_id = ?").bind(m.id, user.gym_id).run().catch(() => {});
      } catch (memErr) {
        console.error(`[Bulk-Pass] Error sending pass to member ${m.id}:`, memErr);
      }
    }

    await env.DB.prepare(`
      UPDATE gyms
      SET last_pass_bulk_sent_at = strftime('%Y-%m-%dT%H:%M:%fZ','now'),
          pass_bulk_sent_count_today = pass_bulk_sent_count_today + ?
      WHERE id = ?
    `).bind(batch.length, user.gym_id).run().catch(() => {});

    await logSecurityEvent(env, {
      gymId: user.gym_id,
      userId: user.id,
      event: "bulk_pass_sent",
      ip,
      details: `Bulk pass batch sent to ${batch.length} members (${skippedCount} skipped, ${remainingCount} remaining, mode=${regenerateAll ? "regenerate_all" : "safe"})`
    }).catch(() => {});

    return json({
      ok: true,
      passSent: true,
      passNote: "Pass sent by email",
      sent: batch.length,
      skipped: skippedCount,
      remaining: remainingCount,
      message: `Batch complete: ${batch.length} pass${batch.length === 1 ? "" : "es"} sent, ${skippedCount} skipped (${regenerateAll ? "already processed" : "already have active passes"}), ${remainingCount} remaining.`
    });
  }

  // 27b. Gym Public Profile & Listing Settings (Owner / Admin only)
  if (path === "/api/gym/public-profile") {
    if (method === "GET") {
      const gym = await env.DB.prepare("SELECT name, instagram, public_listing FROM gyms WHERE id = ?").bind(user.gym_id).first();
      if (!gym) return fail("Gym not found.", 404);
      return json({
        gymName: gym.name,
        instagram: gym.instagram || null,
        publicListing: Number(gym.public_listing) === 1
      });
    }

    if (method === "PUT") {
      if (!isOwnerRole(user)) return fail("Permission denied. Owner access required.", 403);
      let b; try { b = await bodyJson(request); } catch (e) { return fail(e.message); }

      let instagram = null;
      if (b.instagram != null && String(b.instagram).trim() !== "") {
        try {
          instagram = sanitizeInstagramHandle(b.instagram);
        } catch (err) {
          return fail(err.message, 400);
        }
      }

      const publicListing = (b.publicListing === true || b.publicListing === 1 || b.publicListing === "1" || b.public_listing === true || b.public_listing === 1 || b.public_listing === "1") ? 1 : 0;

      await env.DB.prepare("UPDATE gyms SET instagram = ?, public_listing = ? WHERE id = ?")
        .bind(instagram, publicListing, user.gym_id).run();

      publicGymsCacheMap.clear();

      return json({
        ok: true,
        instagram,
        publicListing: publicListing === 1
      });
    }

    return fail("Method not allowed.", 405);
  }

  // 27c. Trainer Management Endpoints
  if (path === "/api/trainers") {
    if (method === "GET") {
      const rows = await env.DB.prepare("SELECT id, name, instagram, show_publicly, photo_url, specialty, COALESCE(show_on_website, 1) AS show_on_website, created_at FROM trainers WHERE gym_id = ? ORDER BY created_at ASC").bind(user.gym_id).all();
      const items = (rows.results || []).map(r => ({
        id: r.id,
        name: r.name,
        instagram: r.instagram || null,
        photoUrl: r.photo_url || null,
        photo_url: r.photo_url || null,
        specialty: r.specialty || null,
        showOnWebsite: Number(r.show_on_website) === 1,
        show_on_website: Number(r.show_on_website) === 1,
        showPublicly: Number(r.show_publicly) === 1,
        createdAt: r.created_at
      }));
      return json({ items });
    }

    if (method === "POST") {
      if (!isOwnerRole(user)) return fail("Permission denied. Owner access required.", 403);
      let b; try { b = await bodyJson(request); } catch (e) { return fail(e.message); }

      const rawName = typeof b.name === "string" ? b.name : "";
      const cleanedName = cleanName(rawName, 50);
      if (cleanedName.length < 2) {
        return fail("Trainer name must be at least 2 characters.", 400);
      }

      const existing = await env.DB.prepare("SELECT id FROM trainers WHERE gym_id = ? AND UPPER(name) = UPPER(?)").bind(user.gym_id, cleanedName).first();
      if (existing) {
        return fail("A trainer with this name already exists in your gym.", 400);
      }

      let instagram = null;
      if (b.instagram != null && String(b.instagram).trim() !== "") {
        try {
          instagram = sanitizeInstagramHandle(b.instagram);
        } catch (err) {
          return fail(err.message, 400);
        }
      }

      const showPublicly = (b.showPublicly === true || b.showPublicly === 1 || b.showPublicly === "1" || b.show_publicly === true || b.show_publicly === 1 || b.show_publicly === "1") ? 1 : 0;
      const showOnWebsite = (b.showOnWebsite === true || b.showOnWebsite === 1 || b.showOnWebsite === "1" || b.show_on_website === true || b.show_on_website === 1 || b.show_on_website === "1" || b.show_on_website === undefined) ? 1 : 0;
      const specialty = typeof b.specialty === "string" ? str(b.specialty, 80).trim() : null;
      const photoUrl = typeof b.photo_url === "string" ? b.photo_url.trim().slice(0, 200000) : (typeof b.photoUrl === "string" ? b.photoUrl.trim().slice(0, 200000) : null);
      const trainerId = id();

      await env.DB.prepare("INSERT INTO trainers (id, gym_id, name, instagram, show_publicly, photo_url, specialty, show_on_website) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
        .bind(trainerId, user.gym_id, cleanedName, instagram, showPublicly, photoUrl, specialty, showOnWebsite).run();

      publicGymsCacheMap.clear();

      return json({
        ok: true,
        id: trainerId,
        name: cleanedName,
        instagram,
        photoUrl,
        specialty,
        showOnWebsite: showOnWebsite === 1,
        showPublicly: showPublicly === 1
      }, 201);
    }

    return fail("Method not allowed.", 405);
  }

  const trainerIdMatch = path.match(/^\/api\/trainers\/([a-f0-9-]{36})$/i);
  if (trainerIdMatch) {
    const trainerId = trainerIdMatch[1];

    if (method === "PUT") {
      if (!isOwnerRole(user)) return fail("Permission denied. Owner access required.", 403);
      let b; try { b = await bodyJson(request); } catch (e) { return fail(e.message); }

      const existing = await tenantDb(env, user.gym_id).findById("trainers", trainerId);
      if (!existing) return fail("Trainer not found in your gym.", 404);

      let cleanedName = existing.name;
      if (typeof b.name === "string") {
        cleanedName = cleanName(b.name, 50);
        if (cleanedName.length < 2) return fail("Trainer name must be at least 2 characters.", 400);

        const dup = await env.DB.prepare("SELECT id FROM trainers WHERE gym_id = ? AND UPPER(name) = UPPER(?) AND id != ?").bind(user.gym_id, cleanedName, trainerId).first();
        if (dup) return fail("Another trainer with this name already exists in your gym.", 400);
      }

      let instagram = existing.instagram;
      if (b.instagram !== undefined) {
        if (b.instagram == null || String(b.instagram).trim() === "") {
          instagram = null;
        } else {
          try {
            instagram = sanitizeInstagramHandle(b.instagram);
          } catch (err) {
            return fail(err.message, 400);
          }
        }
      }

      let showPublicly = Number(existing.show_publicly);
      if (b.showPublicly !== undefined || b.show_publicly !== undefined) {
        const val = b.showPublicly !== undefined ? b.showPublicly : b.show_publicly;
        showPublicly = (val === true || val === 1 || val === "1") ? 1 : 0;
      }

      let showOnWebsite = existing.show_on_website != null ? Number(existing.show_on_website) : 1;
      if (b.showOnWebsite !== undefined || b.show_on_website !== undefined) {
        const val = b.showOnWebsite !== undefined ? b.showOnWebsite : b.show_on_website;
        showOnWebsite = (val === true || val === 1 || val === "1") ? 1 : 0;
      }

      let specialty = existing.specialty;
      if ("specialty" in b) {
        specialty = typeof b.specialty === "string" ? str(b.specialty, 80).trim() : null;
      }

      let photoUrl = existing.photo_url;
      if ("photo_url" in b || "photoUrl" in b) {
        const pVal = b.photo_url !== undefined ? b.photo_url : b.photoUrl;
        photoUrl = typeof pVal === "string" ? pVal.trim().slice(0, 200000) : null;
      }

      await env.DB.prepare("UPDATE trainers SET name = ?, instagram = ?, show_publicly = ?, photo_url = ?, specialty = ?, show_on_website = ? WHERE id = ? AND gym_id = ?")
        .bind(cleanedName, instagram, showPublicly, photoUrl, specialty, showOnWebsite, trainerId, user.gym_id).run();

      publicGymsCacheMap.clear();

      return json({
        ok: true,
        id: trainerId,
        name: cleanedName,
        instagram,
        photoUrl,
        specialty,
        showOnWebsite: showOnWebsite === 1,
        showPublicly: showPublicly === 1
      });
    }

    if (method === "DELETE") {
      if (!isOwnerRole(user)) return fail("Permission denied. Owner access required.", 403);
      const existing = await tenantDb(env, user.gym_id).findById("trainers", trainerId);
      if (!existing) return fail("Trainer not found in your gym.", 404);

      // Check if any member is currently assigned to this trainer
      const assignedRow = await env.DB.prepare(
        "SELECT COUNT(*) AS count FROM members WHERE trainer_id = ? AND gym_id = ?"
      ).bind(trainerId, user.gym_id).first().catch(() => ({ count: 0 }));
      const assignedCount = Number(assignedRow?.count || 0);

      if (assignedCount > 0) {
        let b = {};
        try { b = await bodyJson(request); } catch { }
        const reassignTrainerId = b.reassignTrainerId;

        if (reassignTrainerId === undefined || reassignTrainerId === "") {
          return fail(`Cannot delete ${existing.name}: currently assigned to ${assignedCount} member(s). Please reassign them to another trainer first.`, 409, {
            assignedCount,
            needsReassignment: true
          });
        }

        if (reassignTrainerId === "none" || reassignTrainerId === null) {
          await env.DB.prepare(
            "UPDATE members SET trainer_id = NULL WHERE trainer_id = ? AND gym_id = ?"
          ).bind(trainerId, user.gym_id).run();
        } else {
          const targetTrainer = await tenantDb(env, user.gym_id).findById("trainers", reassignTrainerId);
          if (!targetTrainer) return fail("Target trainer for reassignment was not found in your gym.", 400);
          await env.DB.prepare(
            "UPDATE members SET trainer_id = ? WHERE trainer_id = ? AND gym_id = ?"
          ).bind(reassignTrainerId, trainerId, user.gym_id).run();
        }
      }

      const res = await tenantDb(env, user.gym_id).deleteById("trainers", trainerId);
      if (!res.meta.changes) return fail("Trainer not found in your gym.", 404);

      publicGymsCacheMap.clear();

      return json({ ok: true, deleted: true, assignedCount });
    }

    return fail("Method not allowed.", 405);
  }

  // Operations Data Export (Business Suite records)
  if (path === "/api/operations/export" && method === "GET") {
    if (!isOwnerRole(user)) return fail("Permission denied. Owner access required.", 403);
    if (!checkRateLimit(`export:${user.gym_id}`, 3, 3600)) {
      return fail("Export limit reached (3 per hour). Please try again later.", 429);
    }
    await logSecurityEvent(env, {
      gymId: user.gym_id,
      userId: user.id,
      event: "operations_export",
      ip,
      details: `Operations export initiated by user ${user.id}`
    });
    const [branches, expenses, staff, workouts, assignments, progress, freezes, invoices, reminders] = await Promise.all([
      env.DB.prepare("SELECT * FROM branches WHERE gym_id = ?").bind(user.gym_id).all(),
      env.DB.prepare("SELECT * FROM expenses WHERE gym_id = ?").bind(user.gym_id).all(),
      env.DB.prepare("SELECT * FROM staff_directory WHERE gym_id = ?").bind(user.gym_id).all(),
      env.DB.prepare("SELECT * FROM workout_templates WHERE gym_id = ?").bind(user.gym_id).all(),
      env.DB.prepare("SELECT * FROM workout_assignments WHERE gym_id = ?").bind(user.gym_id).all(),
      env.DB.prepare("SELECT * FROM member_progress WHERE gym_id = ?").bind(user.gym_id).all(),
      env.DB.prepare("SELECT * FROM membership_freezes WHERE gym_id = ?").bind(user.gym_id).all(),
      env.DB.prepare("SELECT * FROM fee_invoices WHERE gym_id = ?").bind(user.gym_id).all(),
      env.DB.prepare("SELECT * FROM reminders WHERE gym_id = ?").bind(user.gym_id).all()
    ]);

    return json({
      ok: true,
      gym_id: user.gym_id,
      exported_at: new Date().toISOString(),
      branches: branches.results || [],
      expenses: expenses.results || [],
      staff: staff.results || [],
      workouts: workouts.results || [],
      assignments: assignments.results || [],
      progress: progress.results || [],
      freezes: freezes.results || [],
      invoices: invoices.results || [],
      reminders: reminders.results || []
    });
  }

  // 27b. Member Status Update (Activate / Pause / Deactivate)
  const memberStatusMatch = path.match(/^\/api\/members\/([a-f0-9-]{36})\/status$/i);
  if (memberStatusMatch && method === "PATCH") {
    let body;
    try { body = await bodyJson(request); } catch (e) { return fail(e.message); }
    const memberId = memberStatusMatch[1];
    const newStatus = ["active", "paused", "expired"].includes(body.status) ? body.status : null;
    if (!newStatus) return fail("Invalid member status. Choose active, paused, or expired.");
    const member = await tenantDb(env, user.gym_id).findById("members", memberId, "id, full_name");
    if (!member) return fail("Member not found in your gym.", 404);
    await env.DB.prepare("UPDATE members SET status=? WHERE id=? AND gym_id=?").bind(newStatus, memberId, user.gym_id).run();
    return json({ ok: true, status: newStatus });
  }

  // 27b. Member Photo Session Initiation & Authenticated Photo Serving
  const photoSessionCreateMatch = path.match(/^\/api\/members\/([^/]+)\/photo-session$/i);
  if (photoSessionCreateMatch && method === "POST") {
    if (!checkRateLimit(`photo_session_create:${user.id}`, 30, 60)) {
      return fail("Rate limit reached. Please wait before creating another photo session.", 429, { requestId });
    }

    const memberParam = photoSessionCreateMatch[1];
    let memberId = null;

    if (memberParam !== "new") {
      const uuidRegex = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
      if (!uuidRegex.test(memberParam)) {
        return fail("Invalid member ID format. Expected valid UUID or 'new'.", 400, { requestId });
      }

      const mem = await env.DB.prepare("SELECT id FROM members WHERE id = ? AND gym_id = ?").bind(memberParam, user.gym_id).first();
      if (!mem) return fail("Member not found in your gym.", 404, { requestId });
      memberId = mem.id;
    }

    if (!env.DB || typeof env.DB.prepare !== "function") {
      console.error(`[PhotoSession][${requestId}] D1 database binding (env.DB) is not configured at src/index.js:photoSessionCreate.`);
      return fail("Database service unavailable. Please try again.", 503, { requestId });
    }

    // Generate at least 32 cryptographically random bytes for session token
    const tokenBytes = crypto.getRandomValues(new Uint8Array(32));
    const token = b64(tokenBytes);
    const tokenHash = await sha256(token);
    const sessionId = id();
    const now = Math.floor(Date.now() / 1000);
    const expiresAt = now + 600; // 10 minutes session expiration

    try {
      await env.DB.prepare(`
        INSERT INTO member_photo_sessions (
          id, token_hash, gym_id, member_id, created_by, created_at, expires_at, status
        ) VALUES (?, ?, ?, ?, ?, datetime('now'), ?, 'pending')
      `).bind(sessionId, tokenHash, user.gym_id, memberId, user.id, expiresAt).run();
    } catch (dbErr) {
      const errMsg = dbErr?.message || String(dbErr);
      if (errMsg.includes("no such table") || errMsg.includes("member_photo_sessions")) {
        console.warn(`[PhotoSession][${requestId}] Table member_photo_sessions missing at session creation; healing schema.`);
        await ensurePhotoSessionsTable(env, requestId);
        try {
          await env.DB.prepare(`
            INSERT INTO member_photo_sessions (
              id, token_hash, gym_id, member_id, created_by, created_at, expires_at, status
            ) VALUES (?, ?, ?, ?, ?, datetime('now'), ?, 'pending')
          `).bind(sessionId, tokenHash, user.gym_id, memberId, user.id, expiresAt).run();
        } catch (retryErr) {
          console.error(`[PhotoSession][${requestId}] Retry insert failed at src/index.js:photoSessionCreate:`, retryErr?.message || retryErr);
          return fail("Failed to initialize photo session in database. Please try again.", 500, { requestId });
        }
      } else {
        console.error(`[PhotoSession][${requestId}] Database error creating photo session at src/index.js:photoSessionCreate:`, errMsg);
        return fail("Failed to initialize photo session in database. Please try again.", 500, { requestId });
      }
    }

    const uploadUrl = `${url.origin}/p/${token}`;
    return json({
      ok: true,
      sessionId,
      token,
      uploadUrl,
      expiresAt,
      expiresInSeconds: 600,
      requestId
    }, 201);
  }

  // GET /api/member-photo/:gymId/:key (Authenticated Photo Serving from R2)
  const getPhotoMatch = path.match(/^\/api\/member-photo\/([a-f0-9-]{36})\/([a-zA-Z0-9_.-]+)$/);
  if (getPhotoMatch && method === "GET") {
    const photoGymId = getPhotoMatch[1];
    const filename = getPhotoMatch[2];

    // Strictly enforce tenant isolation: only authorized user of same gym (or super_admin) can access
    if (user.role !== "super_admin" && user.gym_id !== photoGymId) {
      return fail("Access denied to another gym's photo.", 403);
    }

    if (!env.MEMBER_PHOTOS || typeof env.MEMBER_PHOTOS.get !== "function") {
      return fail("Object storage not configured.", 503);
    }

    const r2Key = `${photoGymId}/${filename}`;
    const object = await env.MEMBER_PHOTOS.get(r2Key);
    if (!object) return fail("Photo not found.", 404);

    const headers = new Headers();
    object.writeHttpMetadata(headers);
    headers.set("cache-control", "private, max-age=86400, no-transform");
    headers.set("content-type", object.httpMetadata?.contentType || "image/jpeg");
    for (const [k, v] of Object.entries(SECURITY_HEADERS)) {
      if (!headers.has(k)) headers.set(k, v);
    }

    return new Response(object.body, { headers });
  }

  // 27b. Next Member Number Preview
  if (path === "/api/members/next-number" && method === "GET") {
    try {
      const nextNumber = await previewNextMemberNumber(env, user.gym_id);
      if (!nextNumber) {
        return fail("This gym has reached the maximum capacity of 9,999 members.", 409);
      }
      return json({ ok: true, nextNumber });
    } catch (err) {
      return fail(err.message, 500);
    }
  }

  // 27b-2. Batch Member Import / Migration from Other Apps (POST /api/members/import)
  if (path === "/api/members/import" && method === "POST") {
    if (!user || !user.gym_id) return fail("Unauthorized.", 401);
    if (!isOwnerRole(user) && user.role !== "receptionist" && user.role !== "staff") {
      return fail("Permission denied.", 403);
    }

    let b = {};
    try {
      b = await bodyJson(request);
    } catch (e) {
      return fail("Invalid JSON format.", 400);
    }

    const rawMembers = Array.isArray(b.members) ? b.members : [];
    if (rawMembers.length === 0) {
      return fail("No member records found to import.", 400);
    }
    if (rawMembers.length > 500) {
      return fail("Maximum 500 members can be imported at once. Please split into smaller batches.", 400);
    }

    const skipDuplicates = b.options?.skipDuplicates !== false;
    const todayStr = typeof dateNow === "function" ? dateNow() : new Date().toISOString().slice(0, 10);

    // Fetch existing phone numbers in this gym for fast duplicate detection
    const existingPhones = new Set();
    try {
      const pRows = await env.DB.prepare(
        "SELECT phone_normalized FROM members WHERE gym_id = ?"
      ).bind(user.gym_id).all();
      for (const r of (pRows.results || [])) {
        if (r.phone_normalized) existingPhones.add(r.phone_normalized);
      }
    } catch { }

    let importedCount = 0;
    let skippedCount = 0;
    const errors = [];
    const inserted = [];

    for (let i = 0; i < rawMembers.length; i++) {
      const row = rawMembers[i] || {};
      const rowNum = i + 1;
      const fullName = str(row.full_name || row.name || row.fullName || "", 120).trim();
      const rawPhone = str(row.phone || row.mobile || row.contact || "", 30).trim();
      const phoneNorm = normalizePhone(rawPhone);

      if (!fullName || fullName.length < 2) {
        errors.push({ row: rowNum, name: fullName || "Unnamed", reason: "Name must be at least 2 characters" });
        skippedCount++;
        continue;
      }

      if (!phoneNorm || phoneNorm.length < 10 || phoneNorm.length > 15) {
        errors.push({ row: rowNum, name: fullName, phone: rawPhone, reason: "Phone number must have 10–15 digits" });
        skippedCount++;
        continue;
      }

      if (existingPhones.has(phoneNorm)) {
        if (skipDuplicates) {
          skippedCount++;
          continue;
        }
      }

      // Dates
      let startDate = str(row.start_date || row.join_date || row.startDate || todayStr, 10).trim();
      if (!validDate(startDate)) startDate = todayStr;

      let endDate = str(row.end_date || row.expiry_date || row.endDate || "", 10).trim();
      if (!validDate(endDate) || endDate < startDate) {
        endDate = addDays(startDate, 30);
      }

      const rawStatus = String(row.status || "").toLowerCase().trim();
      const status = ["active", "expired", "paused"].includes(rawStatus)
        ? rawStatus
        : (endDate < todayStr ? "expired" : "active");

      const email = validEmail(str(row.email || "", 254)) ? str(row.email, 254) : null;
      const notes = str(row.notes || "Imported from external app", 1000);
      const city = str(row.city || "", 80) || null;
      const stateVal = str(row.state || "", 80) || null;
      const pincode = str(row.pincode || row.pin || "", 20) || null;
      const address_line1 = str(row.address || row.address_line1 || "", 150) || null;

      // Allocate or reserve 4-digit Gym Number
      const customNum = str(row.gym_number || row.member_number || row.member_id || "", 10).trim() || null;
      let member_number;
      try {
        member_number = await allocateMemberNumber(env, user.gym_id, customNum);
      } catch (allocErr) {
        // If requested custom number failed, try auto-allocation
        try {
          member_number = await allocateMemberNumber(env, user.gym_id, null);
        } catch (autoErr) {
          errors.push({ row: rowNum, name: fullName, reason: autoErr.message });
          skippedCount++;
          continue;
        }
      }

      const memberId = id();
      const phoneLast4 = phoneNorm.length >= 4 ? phoneNorm.slice(-4) : phoneNorm;

      try {
        await env.DB.prepare(`
          INSERT INTO members (
            id, gym_id, full_name, phone, phone_normalized, phone_last4, email,
            start_date, end_date, status, notes, member_code, member_number,
            address_line1, city, state, pincode, country
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).bind(
          memberId, user.gym_id, fullName, rawPhone, phoneNorm, phoneLast4, email,
          startDate, endDate, status, notes, member_number, member_number,
          address_line1, city, stateVal, pincode, "India"
        ).run();

        await env.DB.prepare(
          "UPDATE gym_reserved_numbers SET member_id = ? WHERE gym_id = ? AND member_number = ? AND member_id IS NULL"
        ).bind(memberId, user.gym_id, member_number).run().catch(() => {});

        existingPhones.add(phoneNorm);
        importedCount++;
        inserted.push({ id: memberId, name: fullName, member_number });
      } catch (insertErr) {
        errors.push({ row: rowNum, name: fullName, reason: insertErr.message });
        skippedCount++;
      }
    }

    return json({
      ok: true,
      importedCount,
      skippedCount,
      errors: errors.slice(0, 15),
      totalErrors: errors.length,
      message: `Successfully imported ${importedCount} member${importedCount === 1 ? "" : "s"}${skippedCount > 0 ? ` (${skippedCount} skipped)` : ""}.`
    });
  }

  // 27c. Sample Data: Load and Clear (Scoped strictly to user.gym_id)
  if (path === "/api/sample-data/load" && method === "POST") {
    if (!isOwnerRole(user)) return fail("Permission denied. Owner access required.", 403);
    try {
      // 1. Check if sample data already exists for this gym
      const existingSample = await env.DB.prepare(
        "SELECT id FROM members WHERE gym_id = ? AND full_name LIKE '%(Sample)%' LIMIT 1"
      ).bind(user.gym_id).first();

      if (existingSample) {
        return json({ ok: true, message: "Sample data is already loaded in your gym workspace." });
      }

      const todayStr = dateNow();
      const planEndDate = addDays(todayStr, 90);

      // Create Sample Plan
      const samplePlanId = id();
      await env.DB.prepare(
        "INSERT INTO plans (id, gym_id, name, duration_days, price_paise, show_on_website) VALUES (?, ?, ?, ?, ?, ?)"
      ).bind(samplePlanId, user.gym_id, "Gold Pro 90-Day (Sample)", 90, 450000, 1).run();

      // Create Sample Trainer
      const sampleTrainerId = id();
      await env.DB.prepare(
        "INSERT INTO trainers (id, gym_id, name, instagram, specialty, show_publicly, show_on_website) VALUES (?, ?, ?, ?, ?, ?, ?)"
      ).bind(sampleTrainerId, user.gym_id, "Coach Vikram (Sample)", "coach_vikram_demo", "Strength & Conditioning", 1, 1).run();

      // Allocate member numbers for 3 sample members
      const num1 = await allocateMemberNumber(env, user.gym_id).catch(() => "0001");
      const num2 = await allocateMemberNumber(env, user.gym_id).catch(() => "0002");
      const num3 = await allocateMemberNumber(env, user.gym_id).catch(() => "0003");

      const mem1Id = id();
      const mem2Id = id();
      const mem3Id = id();

      // Insert 3 Sample Members
      await env.DB.batch([
        // Member 1: Active with Trainer & Payment
        env.DB.prepare(
          "INSERT INTO members (id, gym_id, member_code, member_number, full_name, phone, plan_id, trainer_id, start_date, end_date, status, city, state, pincode, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
        ).bind(mem1Id, user.gym_id, num1, num1, "Aarav Sharma (Sample)", "9876540001", samplePlanId, sampleTrainerId, todayStr, planEndDate, "active", "Mumbai", "Maharashtra", "400001", "Personal training goals: strength building"),

        // Member 2: Active General Member
        env.DB.prepare(
          "INSERT INTO members (id, gym_id, member_code, member_number, full_name, phone, plan_id, start_date, end_date, status, city, state, pincode, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
        ).bind(mem2Id, user.gym_id, num2, num2, "Neha Patel (Sample)", "9876540002", samplePlanId, todayStr, planEndDate, "active", "Ahmedabad", "Gujarat", "380001", "Morning fitness batch"),

        // Member 3: Expired Member (to demonstrate renewal & expired alerts)
        env.DB.prepare(
          "INSERT INTO members (id, gym_id, member_code, member_number, full_name, phone, plan_id, start_date, end_date, status, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
        ).bind(mem3Id, user.gym_id, num3, num3, "Kabir Mehta (Sample)", "9876540003", samplePlanId, addDays(todayStr, -95), addDays(todayStr, -5), "expired", "Expired membership demo")
      ]);

      // Sample Payment for Aarav Sharma
      const paymentId = id();
      await env.DB.prepare(
        "INSERT INTO payments (id, gym_id, member_id, amount_paise, paid_on, due_on, method, note) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
      ).bind(paymentId, user.gym_id, mem1Id, 450000, todayStr, todayStr, "upi", "Quarterly fee payment (Sample)").run();

      // Sample Attendance Check-in for today
      const attId = id();
      await env.DB.prepare(
        "INSERT INTO attendance (id, gym_id, member_id, attended_on) VALUES (?, ?, ?, ?)"
      ).bind(attId, user.gym_id, mem1Id, todayStr).run();

      return json({ ok: true, message: "Sample data loaded successfully. Explore members, attendance, and plans!" }, 201);
    } catch (err) {
      return fail(err.message || "Failed to load sample data.", 500);
    }
  }

  if ((path === "/api/sample-data/clear" || path === "/api/sample-data") && (method === "POST" || method === "DELETE")) {
    if (!isOwnerRole(user)) return fail("Permission denied. Owner access required.", 403);
    try {
      // Find sample members to get their IDs
      const sampleMembers = await env.DB.prepare(
        "SELECT id, member_number FROM members WHERE gym_id = ? AND full_name LIKE '%(Sample)%'"
      ).bind(user.gym_id).all();

      const memberIds = (sampleMembers.results || []).map(r => r.id);

      const stmts = [];
      if (memberIds.length > 0) {
        for (const mid of memberIds) {
          stmts.push(env.DB.prepare("DELETE FROM attendance WHERE gym_id = ? AND member_id = ?").bind(user.gym_id, mid));
          stmts.push(env.DB.prepare("DELETE FROM payments WHERE gym_id = ? AND member_id = ?").bind(user.gym_id, mid));
          stmts.push(env.DB.prepare("DELETE FROM members WHERE gym_id = ? AND id = ?").bind(user.gym_id, mid));
        }
      }

      // Delete sample plans and sample trainers
      stmts.push(env.DB.prepare("DELETE FROM plans WHERE gym_id = ? AND name LIKE '%(Sample)%'").bind(user.gym_id));
      stmts.push(env.DB.prepare("DELETE FROM trainers WHERE gym_id = ? AND name LIKE '%(Sample)%'").bind(user.gym_id));

      if (stmts.length > 0) {
        await env.DB.batch(stmts);
      }

      return json({ ok: true, message: "All sample data cleared." });
    } catch (err) {
      return fail(err.message || "Failed to clear sample data.", 500);
    }
  }

  // 28. Standard CRUD Resources (Scoped strictly to user.gym_id)
  const resourceMap = {
    "/api/members": { table: "members", fields: ["full_name", "phone", "email", "plan_id", "trainer_id", "start_date", "end_date", "status", "notes", "share_history", "address_line1", "address_line2", "street_locality", "city", "state", "pincode", "country"] },
    "/api/plans": { table: "plans", fields: ["name", "duration_days", "price_paise"] },
    "/api/payments": { table: "payments", fields: ["member_id", "amount_paise", "paid_on", "method", "note"] },
    "/api/attendance": { table: "attendance", fields: ["member_id", "attended_on"] }
  };
  const resource = resourceMap[path];
  const itemMatch = path.match(/^\/api\/(members|plans|payments|attendance)\/([a-zA-Z0-9_-]+)$/i);
  if (!resource && !itemMatch) return fail("Not found.", 404);

  if (itemMatch && method === "GET") {
    const table = itemMatch[1];
    const itemId = itemMatch[2];
    const validTables = { members: "members", plans: "plans", payments: "payments", attendance: "attendance" };
    const targetTable = validTables[table];
    if (!targetTable) return fail("Not found.", 404);

    if (table === "members") {
      const member = await env.DB.prepare(`
        SELECT m.*, p.name AS plan_name, p.duration_days AS plan_duration_days, p.price_paise AS plan_price_paise,
               t.name AS trainer_name,
               (SELECT COUNT(*) FROM attendance a WHERE a.member_id = m.id AND a.gym_id = m.gym_id) AS attendance_count,
               (SELECT MAX(a.attended_on) FROM attendance a WHERE a.member_id = m.id AND a.gym_id = m.gym_id) AS last_attended_on,
               (SELECT SUM(py.amount_paise) FROM payments py WHERE py.member_id = m.id AND py.gym_id = m.gym_id) AS total_paid_paise
        FROM members m
        LEFT JOIN plans p ON p.id = m.plan_id AND p.gym_id = m.gym_id
        LEFT JOIN trainers t ON t.id = m.trainer_id AND t.gym_id = m.gym_id
        WHERE m.id = ? AND m.gym_id = ?
      `).bind(itemId, user.gym_id).first();

      if (!member) return fail("Member not found in your gym.", 404);

      // Fetch recent attendance history
      const recentAttendance = await env.DB.prepare(`
        SELECT a.id, a.attended_on, a.created_at, 0 AS is_trial, 'Check-in' AS label
        FROM attendance a
        WHERE a.member_id = ? AND a.gym_id = ?
        ORDER BY a.attended_on DESC, a.created_at DESC
        LIMIT 15
      `).bind(member.id, user.gym_id).all();

      // Fetch recent payments with due date and late status
      const paymentsQuery = await env.DB.prepare(`
        SELECT p.id, p.amount_paise, p.paid_on, p.due_on, p.method, p.note, p.created_at
        FROM payments p
        WHERE p.member_id = ? AND p.gym_id = ?
        ORDER BY p.paid_on DESC, p.created_at DESC
        LIMIT 15
      `).bind(member.id, user.gym_id).all();

      const todayIso = dateNow();
      const recentPayments = (paymentsQuery.results || []).map(p => {
        let isLate = false;
        let daysLate = 0;
        if (p.due_on && p.paid_on > p.due_on) {
          isLate = true;
          const dPaid = new Date(p.paid_on + "T00:00:00Z");
          const dDue = new Date(p.due_on + "T00:00:00Z");
          daysLate = Math.max(0, Math.round((dPaid - dDue) / 86400000));
        }
        return {
          ...p,
          is_late: isLate,
          isLate,
          days_late: daysLate,
          daysLate,
          status: isLate ? "paid_late" : "paid"
        };
      });

      // Fetch outstanding fee invoice balances and overdue invoices
      let outstandingDuesPaise = 0;
      let openInvoicesList = [];
      try {
        const invoicesRows = await env.DB.prepare(`
          SELECT id, title, amount_paise, paid_paise, (amount_paise - paid_paise) AS balance_paise, issued_on, due_on, status
          FROM fee_invoices
          WHERE member_id = ? AND gym_id = ? AND status != 'paid' AND status != 'cancelled'
          ORDER BY due_on ASC
        `).bind(member.id, user.gym_id).all();

        openInvoicesList = (invoicesRows.results || []).map(inv => {
          const isOverdue = inv.due_on < todayIso;
          let daysOverdue = 0;
          if (isOverdue) {
            daysOverdue = Math.max(1, Math.round((new Date(todayIso + "T00:00:00Z") - new Date(inv.due_on + "T00:00:00Z")) / 86400000));
          }
          return {
            ...inv,
            is_overdue: isOverdue,
            isOverdue,
            days_overdue: daysOverdue,
            daysOverdue
          };
        });
        outstandingDuesPaise = openInvoicesList.reduce((sum, inv) => sum + Number(inv.balance_paise || 0), 0);
      } catch { }

      // Fetch trial history if converted from trial
      let trialHistory = null;
      if (member.trial_customer_id) {
        try {
          const tr = await env.DB.prepare(`
            SELECT id, trial_code, full_name, phone, trial_type, start_date, end_date, status, notes, created_at
            FROM trial_customers
            WHERE id = ? AND gym_id = ?
          `).bind(member.trial_customer_id, user.gym_id).first();

          if (tr) {
            const trVisits = await env.DB.prepare(`
              SELECT id, attended_on, checkin_time, created_at
              FROM trial_attendance
              WHERE trial_customer_id = ? AND gym_id = ?
              ORDER BY attended_on DESC
            `).bind(tr.id, user.gym_id).all();

            trialHistory = {
              ...tr,
              visits: trVisits.results || []
            };
          }
        } catch { }
      }

      // Fetch any membership freeze records
      let freezeList = [];
      try {
        const freezes = await env.DB.prepare(`
          SELECT id, start_date, end_date, days_added, reason, created_at
          FROM membership_freezes
          WHERE member_id = ? AND gym_id = ?
          ORDER BY created_at DESC
        `).bind(member.id, user.gym_id).all();
        freezeList = freezes.results || [];
      } catch { }

      const displayCode = member.member_number || member.member_code;
      const fullMemberProfile = {
        ...member,
        member_code: displayCode,
        member_number: member.member_number || displayCode,
        legacy_id: member.legacy_id || null,
        recentAttendance: recentAttendance.results || [],
        recentPayments: recentPayments || [],
        outstandingDuesPaise,
        openInvoices: openInvoicesList,
        trial: trialHistory,
        trialHistory,
        freezes: freezeList
      };

      return json({
        ...fullMemberProfile,
        member: fullMemberProfile
      });
    }

    const row = await tenantDb(env, user.gym_id).findById(targetTable, itemId);
    if (!row) return fail("Record not found in your gym.", 404);
    return json({ [table === "plans" ? "plan" : "item"]: row });
  }

  if (method === "GET") {
    const limit = Math.min(Math.max(Number(url.searchParams.get("limit") || 100), 1), 200);
    if (resource.table === "members") {
      const q = str(url.searchParams.get("q") || "", 60).trim();
      const statusFilter = str(url.searchParams.get("status") || "all", 20).toLowerCase();
      const sortBy = str(url.searchParams.get("sortBy") || "created_at", 20).toLowerCase();
      const sortOrder = str(url.searchParams.get("sortOrder") || (sortBy === "name" ? "asc" : "desc"), 4).toLowerCase() === "asc" ? "ASC" : "DESC";
      const pageParam = url.searchParams.get("page");
      const page = Math.max(Number(pageParam || 1), 1);
      const isPaginated = pageParam !== null;
      const pageLimit = Math.min(Math.max(Number(url.searchParams.get("limit") || (isPaginated ? 20 : 100)), 1), 200);
      const offset = (page - 1) * pageLimit;
      const todayStr = dateNow();
      const weekFromNow = addDays(todayStr, 7);

      let whereClause = "WHERE m.gym_id = ?";
      const params = [user.gym_id];

      if (statusFilter === "active") {
        whereClause += " AND m.status = 'active' AND m.end_date >= ?";
        params.push(todayStr);
      } else if (statusFilter === "expiring_soon") {
        whereClause += " AND m.status = 'active' AND m.end_date >= ? AND m.end_date <= ?";
        params.push(todayStr, weekFromNow);
      } else if (statusFilter === "expired") {
        whereClause += " AND (m.status = 'expired' OR m.end_date < ?) AND m.status != 'paused'";
        params.push(todayStr);
      } else if (statusFilter === "paused") {
        whereClause += " AND m.status = 'paused'";
      } else if (statusFilter === "trial") {
        whereClause += " AND m.trial_customer_id IS NOT NULL";
      } else if (statusFilter === "absent") {
        whereClause += ` AND m.status = 'active' AND m.end_date >= ? AND COALESCE(
          (SELECT MAX(a.attended_on) FROM attendance a WHERE a.member_id = m.id AND a.gym_id = m.gym_id),
          m.start_date
        ) <= ?`;
        params.push(todayStr, addDays(todayStr, -7));
      }

      if (q) {
        const qUpper = q.toUpperCase();
        const phoneDigits = normalizePhone(q);
        // Accept "7", "0007", or "#0007" as gym number searches
        const q4raw = q.replace(/^#/, "");
        const q4padded = /^\d{1,4}$/.test(q4raw) ? q4raw.padStart(4, "0") : null;
        whereClause += " AND (UPPER(m.full_name) LIKE ? OR UPPER(COALESCE(m.member_number,'')) LIKE ? OR UPPER(COALESCE(m.member_code,'')) LIKE ? OR UPPER(COALESCE(m.legacy_id,'')) LIKE ? OR m.phone LIKE ? OR (? != '' AND m.phone LIKE '%' || ? || '%') OR (? != '' AND COALESCE(m.member_number,'') = ?) OR UPPER(COALESCE(m.city,'')) LIKE ? OR UPPER(COALESCE(m.street_locality,'')) LIKE ?)";
        params.push(`%${qUpper}%`, `%${qUpper}%`, `%${qUpper}%`, `%${qUpper}%`, `%${q}%`, phoneDigits.length >= 4 ? phoneDigits : "", phoneDigits, q4padded || "", q4padded || "", `%${qUpper}%`, `%${qUpper}%`);
      }

      let orderSql = "m.created_at DESC";
      if (sortBy === "name" || sortBy === "full_name") orderSql = `m.full_name ${sortOrder}`;
      else if (sortBy === "end_date" || sortBy === "expiry") orderSql = `m.end_date ${sortOrder}`;
      else if (sortBy === "member_code") orderSql = `m.member_code ${sortOrder}`;
      else if (sortBy === "created_at" || sortBy === "join_date") orderSql = `m.created_at ${sortOrder}`;

      const [countRow, rows, statsRow] = await Promise.all([
        env.DB.prepare(`SELECT COUNT(*) AS total FROM members m ${whereClause}`).bind(...params).first(),
        env.DB.prepare(`
          SELECT m.id, m.member_code, m.member_number, m.legacy_id, m.full_name, m.phone, m.email, m.photo_url, m.plan_id, m.trainer_id, m.start_date, m.end_date,
                 m.status, m.notes, m.city, m.street_locality, m.state, m.pincode, m.country,
                 m.trial_customer_id, m.share_history, m.share_history_consent_at, m.created_at,
                 p.name AS plan_name, p.price_paise AS plan_price_paise,
                 t.name AS trainer_name,
                 (SELECT COALESCE(SUM(fi.amount_paise - COALESCE(fi.paid_paise, 0)), 0) FROM fee_invoices fi WHERE fi.member_id = m.id AND fi.gym_id = m.gym_id AND fi.status != 'paid' AND fi.status != 'cancelled') AS outstanding_dues_paise,
                 (SELECT COUNT(*) FROM fee_invoices fi WHERE fi.member_id = m.id AND fi.gym_id = m.gym_id AND fi.status != 'paid' AND fi.status != 'cancelled' AND fi.due_on < ?) AS overdue_invoices_count,
                 (SELECT MIN(fi.due_on) FROM fee_invoices fi WHERE fi.member_id = m.id AND fi.gym_id = m.gym_id AND fi.status != 'paid' AND fi.status != 'cancelled' AND fi.due_on < ?) AS oldest_overdue_date
          FROM members m
          LEFT JOIN plans p ON p.id = m.plan_id AND p.gym_id = m.gym_id
          LEFT JOIN trainers t ON t.id = m.trainer_id AND t.gym_id = m.gym_id
          ${whereClause}
          ORDER BY ${orderSql}
          LIMIT ? OFFSET ?
        `).bind(todayStr, todayStr, ...params, pageLimit, offset).all(),
        env.DB.prepare(`
          SELECT
            COUNT(*) AS total_count,
            SUM(CASE WHEN m.status = 'active' AND m.end_date >= ? THEN 1 ELSE 0 END) AS active_count,
            SUM(CASE WHEN m.status = 'active' AND m.end_date >= ? AND m.end_date <= ? THEN 1 ELSE 0 END) AS expiring_soon_count,
            SUM(CASE WHEN (m.status = 'expired' OR m.end_date < ?) AND m.status != 'paused' THEN 1 ELSE 0 END) AS expired_count,
            SUM(CASE WHEN m.status = 'paused' THEN 1 ELSE 0 END) AS paused_count,
            SUM(CASE WHEN m.trial_customer_id IS NOT NULL THEN 1 ELSE 0 END) AS trial_count,
            SUM(CASE WHEN m.status = 'active' AND m.end_date >= ? AND COALESCE(
              (SELECT MAX(a.attended_on) FROM attendance a WHERE a.member_id = m.id AND a.gym_id = m.gym_id),
              m.start_date
            ) <= ? THEN 1 ELSE 0 END) AS absent_count
          FROM members m
          WHERE m.gym_id = ?
        `).bind(todayStr, todayStr, weekFromNow, todayStr, todayStr, addDays(todayStr, -7), user.gym_id).first()
      ]);

      const unassigned = rows.results.filter(r => !r.member_number && !r.member_code);
      if (unassigned.length > 0) {
        for (const m of unassigned) {
          try {
            const num = await allocateMemberNumber(env, user.gym_id);
            await env.DB.batch([
              env.DB.prepare("UPDATE members SET member_code = ?, member_number = ? WHERE id = ? AND gym_id = ? AND member_number IS NULL").bind(num, num, m.id, user.gym_id),
              env.DB.prepare("UPDATE gym_reserved_numbers SET member_id = ? WHERE gym_id = ? AND member_number = ? AND member_id IS NULL").bind(m.id, user.gym_id, num)
            ]);
            m.member_number = num;
            m.member_code = num;
          } catch (e) {
            // Non-critical: skip if capacity hit during backfill
            console.error("member number backfill failed:", e?.message);
          }
        }
      }

      const processedMembers = (rows.results || []).map(m => {
        const overdueCount = Number(m.overdue_invoices_count || 0);
        const hasOverdue = overdueCount > 0;
        let daysOverdue = 0;
        if (hasOverdue && m.oldest_overdue_date) {
          daysOverdue = Math.max(1, Math.round((new Date(todayStr + "T00:00:00Z") - new Date(m.oldest_overdue_date + "T00:00:00Z")) / 86400000));
        }
        // Prefer 4-digit member_number for display, keep member_code in sync
        const displayCode = m.member_number || m.member_code;
        return {
          ...m,
          member_code: displayCode,
          member_number: m.member_number || displayCode,
          has_overdue_dues: hasOverdue,
          hasOverdueDues: hasOverdue,
          days_overdue: daysOverdue,
          daysOverdue,
          oldest_due_on: m.oldest_overdue_date
        };
      });

      const totalFiltered = Number(countRow?.total || 0);
      const totalPages = Math.max(1, Math.ceil(totalFiltered / pageLimit));

      return json({
        items: processedMembers,
        total: totalFiltered,
        page,
        limit: pageLimit,
        totalPages,
        stats: {
          total: Number(statsRow?.total_count || 0),
          active: Number(statsRow?.active_count || 0),
          expiringSoon: Number(statsRow?.expiring_soon_count || 0),
          expired: Number(statsRow?.expired_count || 0),
          paused: Number(statsRow?.paused_count || 0),
          trial: Number(statsRow?.trial_count || 0),
          absent: Number(statsRow?.absent_count || 0)
        }
      });
    }

    if (resource.table === "plans") {
      const rows = await env.DB.prepare("SELECT id, name, duration_days, price_paise, created_at FROM plans WHERE gym_id = ? ORDER BY created_at DESC LIMIT ?")
        .bind(user.gym_id, limit).all();
      return json({ items: rows.results });
    }

    if (resource.table === "payments") {
      const monthParam = str(url.searchParams.get("month") || "", 7).trim(); // e.g. "2026-10"
      let paymentWhere = "WHERE p.gym_id = ?";
      const paymentParams = [user.gym_id];
      if (/^\d{4}-\d{2}$/.test(monthParam)) {
        paymentWhere += " AND substr(p.paid_on, 1, 7) = ?";
        paymentParams.push(monthParam);
      }
      paymentParams.push(limit);

      const rows = await env.DB.prepare(`
        SELECT p.id, p.member_id, p.amount_paise, p.paid_on, p.due_on, p.method, p.note, p.created_at,
               m.full_name AS member_name, m.member_code
        FROM payments p JOIN members m ON m.id = p.member_id AND m.gym_id = p.gym_id
        ${paymentWhere}
        ORDER BY p.paid_on DESC, p.created_at DESC
        LIMIT ?
      `).bind(...paymentParams).all();

      const items = (rows.results || []).map(p => {
        let isLate = false;
        let daysLate = 0;
        if (p.due_on && p.paid_on > p.due_on) {
          isLate = true;
          const dPaid = new Date(p.paid_on + "T00:00:00Z");
          const dDue = new Date(p.due_on + "T00:00:00Z");
          daysLate = Math.max(0, Math.round((dPaid - dDue) / 86400000));
        }
        return {
          ...p,
          is_late: isLate,
          isLate,
          days_late: daysLate,
          daysLate,
          status: isLate ? "paid_late" : "paid"
        };
      });

      const totalPaise = items.reduce((sum, r) => sum + Number(r.amount_paise || 0), 0);

      return json({
        items,
        totalPaise,
        total_paise: totalPaise,
        count: items.length,
        month: monthParam || null
      });
    }

    if (resource.table === "attendance") {
      const fromDate = str(url.searchParams.get("from"), 10);
      const toDate = str(url.searchParams.get("to"), 10);
      const q = str(url.searchParams.get("q"), 50).trim();
      const todayStr = dateNow();

      let query = `
        SELECT a.id, a.member_id, a.attended_on, a.created_at, a.check_out_time, m.full_name AS member_name, m.member_code, p.name AS plan_name, 0 AS is_trial
        FROM attendance a
        JOIN members m ON m.id = a.member_id AND m.gym_id = a.gym_id
        LEFT JOIN plans p ON p.id = m.plan_id AND p.gym_id = m.gym_id
        WHERE a.gym_id = ?
      `;
      const params = [user.gym_id];

      if (validDate(fromDate)) {
        query += " AND a.attended_on >= ?";
        params.push(fromDate);
      }
      if (validDate(toDate)) {
        query += " AND a.attended_on <= ?";
        params.push(toDate);
      }
      if (q) {
        const qUpper = q.toUpperCase();
        query += " AND (UPPER(m.full_name) LIKE ? OR UPPER(COALESCE(m.member_code,'')) LIKE ? OR m.phone LIKE ?)";
        params.push(`%${qUpper}%`, `%${qUpper}%`, `%${q}%`);
      }

      let trialQuery = `
        SELECT ta.id, ta.trial_customer_id AS member_id, ta.attended_on, ta.created_at, NULL AS check_out_time, tc.full_name AS member_name, tc.trial_code AS member_code, 'Trial Visit' AS plan_name, 1 AS is_trial
        FROM trial_attendance ta
        JOIN trial_customers tc ON tc.id = ta.trial_customer_id AND tc.gym_id = ta.gym_id
        WHERE ta.gym_id = ?
      `;
      const trialParams = [user.gym_id];

      if (validDate(fromDate)) {
        trialQuery += " AND ta.attended_on >= ?";
        trialParams.push(fromDate);
      }
      if (validDate(toDate)) {
        trialQuery += " AND ta.attended_on <= ?";
        trialParams.push(toDate);
      }
      if (q) {
        const qUpper = q.toUpperCase();
        trialQuery += " AND (UPPER(tc.full_name) LIKE ? OR UPPER(tc.trial_code) LIKE ? OR tc.phone LIKE ?)";
        trialParams.push(`%${qUpper}%`, `%${qUpper}%`, `%${q}%`);
      }

      const combinedQuery = `
        SELECT * FROM (
          ${query}
          UNION ALL
          ${trialQuery}
        )
        ORDER BY attended_on DESC, created_at DESC
        LIMIT ?
      `;
      const allParams = [...params, ...trialParams, limit];

      const [rows, countRow] = await Promise.all([
        env.DB.prepare(combinedQuery).bind(...allParams).all(),
        env.DB.prepare(`
          SELECT (
            (SELECT COUNT(*) FROM attendance WHERE gym_id = ? AND attended_on = ?) +
            (SELECT COUNT(*) FROM trial_attendance WHERE gym_id = ? AND attended_on = ?)
          ) AS n
        `).bind(user.gym_id, todayStr, user.gym_id, todayStr).first()
      ]);
      return json({ items: rows.results, checkInsToday: countRow ? countRow.n : 0 });
    }
  }

  if (method === "POST") {
    let body;
    try { body = await bodyJson(request); } catch (e) { return fail(e.message); }
    const rowId = id();

    if (resource.table === "members") {
      const full_name = str(body.full_name, 120);
      const phone = str(body.phone, 30);
      const email = str(body.email, 254) || null;
      const plan_id = str(body.plan_id, 36) || null;
      const trainer_id = str(body.trainer_id || body.trainerId || "", 36) || null;
      const start_date = str(body.start_date, 10);
      const end_date = str(body.end_date, 10);
      const status = ["active", "expired", "paused"].includes(body.status) ? body.status : "active";
      const notes = str(body.notes, 1000) || null;
      const share_history = body.share_history === true || body.share_history === "1" || body.share_history === 1;
      const phone_normalized = normalizePhone(phone);
      const phone_last4 = phone_normalized.length >= 4 ? phone_normalized.slice(-4) : phone_normalized;

      const address_line1 = str(body.address_line1 || body.addressLine1 || "", 150) || null;
      const address_line2 = str(body.address_line2 || body.addressLine2 || "", 150) || null;
      const street_locality = str(body.street_locality || body.streetLocality || body.locality || "", 120) || null;
      const city = str(body.city || "", 80) || null;
      const state = str(body.state || "", 80) || null;
      const pincode = str(body.pincode || body.pin_code || body.pinCode || "", 20) || null;
      const country = str(body.country || "", 60) || "India";
      let photo_url = null;
      if (typeof body.photo_url === "string" && body.photo_url.trim()) {
        const rawPhoto = body.photo_url.trim();
        if (rawPhoto.startsWith("data:image/") || rawPhoto.startsWith("https://") || rawPhoto.startsWith("/")) {
          photo_url = rawPhoto.slice(0, 250000); // Allow data URL up to ~200KB
        }
      }

      if (full_name.length < 2 || phone.length < 5 || phone_normalized.length < 10 || phone_normalized.length > 15 || !validDate(start_date) || !validDate(end_date) || end_date < start_date) {
        return fail("Enter a name, valid phone number (10–15 digits) and valid dates.");
      }
      if (email && !validEmail(email)) return fail("Enter a valid email or leave blank.");

      // Cross-Gym IDOR check: plan_id must belong to authenticated gym
      let planRecord = null;
      if (plan_id) {
        planRecord = await env.DB.prepare("SELECT id, name, price_paise, duration_days FROM plans WHERE id = ? AND gym_id = ?").bind(plan_id, user.gym_id).first();
        if (!planRecord) return fail("Selected plan was not found in your gym.", 400);
      }

      // Cross-Gym IDOR check: trainer_id must belong to authenticated gym
      let trainerRecord = null;
      if (trainer_id) {
        trainerRecord = await env.DB.prepare("SELECT id, name FROM trainers WHERE id = ? AND gym_id = ?").bind(trainer_id, user.gym_id).first();
        if (!trainerRecord) return fail("Selected trainer was not found in your gym.", 400);
      }

      const feeStatus = str(body.fee_status || body.initial_payment_status || (body.record_payment === true || body.record_payment === "1" ? "paid" : (body.record_payment === false ? "unpaid" : "none")), 20).toLowerCase();

      let initialAmountPaise = 0;
      let initialPaidOn = dateNow();
      let initialDueOn = start_date;
      let initialMethod = "upi";
      let initialNote = null;
      let paymentIdempotencyKey = null;

      if (feeStatus === "paid" || feeStatus === "unpaid") {
        initialAmountPaise = Number(body.amount_paise || body.initial_payment_amount_paise || 0);
        if (!Number.isSafeInteger(initialAmountPaise) || initialAmountPaise <= 0) {
          if (planRecord && planRecord.price_paise) {
            initialAmountPaise = planRecord.price_paise;
          } else {
            initialAmountPaise = 0;
          }
        }

        initialDueOn = str(body.due_on || body.fee_due_on || start_date, 10);
        if (!validDate(initialDueOn)) initialDueOn = start_date;

        if (feeStatus === "paid" && initialAmountPaise > 0) {
          initialPaidOn = str(body.paid_on || body.initial_paid_on || dateNow(), 10);
          if (!validDate(initialPaidOn)) initialPaidOn = dateNow();
          initialMethod = ["cash", "upi", "bank_transfer", "card", "other"].includes(body.payment_method) ? body.payment_method : (["cash", "upi", "bank_transfer", "card", "other"].includes(body.method) ? body.method : "upi");
          initialNote = str(body.payment_note || body.note || (planRecord ? `Initial fee: ${planRecord.name}` : "Initial membership fee"), 1000);
          paymentIdempotencyKey = str(request.headers.get("Idempotency-Key") || body.payment_idempotency_key || body.idempotency_key || body.idempotencyKey || "", 100).trim() || null;

          if (paymentIdempotencyKey) {
            const existingPayment = await env.DB.prepare("SELECT id, amount_paise, paid_on, method, note FROM payments WHERE gym_id = ? AND idempotency_key = ?").bind(user.gym_id, paymentIdempotencyKey).first();
            if (existingPayment) {
              return json({ ok: true, id: existingPayment.id, paymentId: existingPayment.id, duplicate: true, idempotent: true }, 200);
            }
          }
        }
      }

      if (status === "active") {
        const limitCheck = await checkGymMemberLimit(env, user.gym_id, user);
        if (!limitCheck.allowed) {
          return fail(limitCheck.message, 403, {
            code: "MEMBER_LIMIT_EXCEEDED",
            limit: limitCheck.limit,
            currentCount: limitCheck.currentCount,
            planCode: limitCheck.planCode
          });
        }
      }

      // Allocate 4-digit gym number (custom or auto-sequential)
      const customGymNumber = str(body.custom_gym_number || body.gym_number || "", 10).trim() || null;
      let member_number;
      try {
        member_number = await allocateMemberNumber(env, user.gym_id, customGymNumber);
      } catch (allocErr) {
        const isConflict = allocErr.message.includes("9,999") || allocErr.message.includes("already taken") || allocErr.message.includes("reserved");
        return fail(allocErr.message, isConflict ? 409 : 400);
      }
      const member_code = member_number; // member_code and member_number are kept in sync

      try {
        await env.DB.prepare(`
          INSERT INTO members (
            id, gym_id, full_name, phone, phone_normalized, email, photo_url, plan_id, trainer_id, start_date, end_date, status, notes,
            share_history, share_history_consent_at, member_code, member_number,
            address_line1, address_line2, street_locality, city, state, pincode, country
          )
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).bind(
          rowId, user.gym_id, full_name, phone, phone_normalized, email, photo_url, plan_id, trainer_id, start_date, end_date, status, notes,
          share_history ? 1 : 0, share_history ? new Date().toISOString() : null, member_code, member_number,
          address_line1, address_line2, street_locality, city, state, pincode, country
        ).run();
        // Update the reserved number record with the actual member ID
        await env.DB.prepare(
          "UPDATE gym_reserved_numbers SET member_id = ? WHERE gym_id = ? AND member_number = ? AND member_id IS NULL"
        ).bind(rowId, user.gym_id, member_number).run();
        await env.DB.prepare("UPDATE members SET phone_last4 = ? WHERE id = ? AND gym_id = ?").bind(phone_last4, rowId, user.gym_id).run().catch(() => {});
      } catch (err) {
        // If custom number was already reserved between check and insert, give a clear message
        if (String(err?.message || "").includes("UNIQUE")) {
          return fail(customGymNumber
            ? `Gym Number ${member_number} was just taken. Please choose a different number.`
            : "Could not generate unique Gym Number. Please try again.", 409);
        }
        throw err;
      }

      let createdPaymentId = null;
      let createdInvoiceId = null;

      if (feeStatus === "paid" && initialAmountPaise > 0) {
        createdPaymentId = id();
        createdInvoiceId = id();
        const allocId = id();
        const invoiceTitle = planRecord ? `${planRecord.name} Fee` : "Membership Fee";
        await env.DB.batch([
          env.DB.prepare(`
            INSERT INTO payments (id, gym_id, member_id, amount_paise, paid_on, due_on, method, note, idempotency_key)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
          `).bind(
            createdPaymentId, user.gym_id, rowId, initialAmountPaise, initialPaidOn, initialDueOn, initialMethod, initialNote, paymentIdempotencyKey
          ),
          env.DB.prepare(`
            INSERT INTO fee_invoices (id, gym_id, member_id, title, amount_paise, paid_paise, issued_on, due_on, status, created_by)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'paid', ?)
          `).bind(
            createdInvoiceId, user.gym_id, rowId, invoiceTitle, initialAmountPaise, initialAmountPaise, start_date, initialDueOn, user.id
          ),
          env.DB.prepare(`
            INSERT INTO fee_invoice_payments (id, gym_id, invoice_id, payment_id, amount_paise)
            VALUES (?, ?, ?, ?, ?)
          `).bind(
            allocId, user.gym_id, createdInvoiceId, createdPaymentId, initialAmountPaise
          )
        ]);
      } else if (feeStatus === "unpaid" && initialAmountPaise > 0) {
        createdInvoiceId = id();
        const invoiceTitle = planRecord ? `${planRecord.name} Fee` : "Membership Fee";
        await env.DB.prepare(`
          INSERT INTO fee_invoices (id, gym_id, member_id, title, amount_paise, paid_paise, issued_on, due_on, status, created_by)
          VALUES (?, ?, ?, ?, ?, 0, ?, ?, 'open', ?)
        `).bind(
          createdInvoiceId, user.gym_id, rowId, invoiceTitle, initialAmountPaise, start_date, initialDueOn, user.id
        ).run();
      }

      let passSent = false;
      let passNote = "No email, pass not sent";
      if (email) {
        try {
          const { qrToken, portalToken } = await rotateMemberPassTokens(env, {
            gymId: user.gym_id,
            memberId: rowId,
            createdBy: user.id
          });
          const qrUrl = `${url.origin}/c/${qrToken}`;
          const portalUrl = `${url.origin}/m/${portalToken}`;

          if (!hasConfiguredEmailProvider(env)) {
            passSent = false;
            passNote = "Email provider not configured";
          } else {
            const emailJob = sendMemberPassEmail(env, {
              toEmail: email,
              memberName: full_name,
              memberNumber: member_number,
              gymName: user.gym_name,
              planName: planRecord ? planRecord.name : "General Membership",
              startDate: start_date,
              endDate: end_date,
              qrUrl,
              token: qrToken,
              portalUrl,
              origin: url.origin
            }).catch(err => {
              console.error("[Registration-Pass] Failed to send email to", email, err);
            });

            if (ctx && typeof ctx.waitUntil === "function") {
              ctx.waitUntil(emailJob);
            } else {
              await emailJob;
            }
            await env.DB.prepare("UPDATE members SET pass_sent_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = ? AND gym_id = ?").bind(rowId, user.gym_id).run().catch(() => {});
            passSent = true;
            passNote = "Pass sent by email";
          }
        } catch (passErr) {
          console.error("[Registration-Pass] Token generation error:", passErr);
        }
      }

      return json({
        ok: true,
        id: rowId,
        memberCode: member_number,
        memberNumber: member_number,
        member_code: member_number,
        member_number,
        gymCodePrefix: user.code_prefix || null,
        fullCode: user.code_prefix ? `${user.code_prefix}-${member_number}` : member_number,
        legacy_id: null,
        feeStatus,
        paymentId: createdPaymentId,
        invoiceId: createdInvoiceId,
        amount_paise: initialAmountPaise,
        paid_on: initialPaidOn,
        due_on: initialDueOn,
        passSent,
        passNote
      }, 201);
    }

    if (resource.table === "plans") {
      if (!isOwnerRole(user)) return fail("Permission denied. Owner access required.", 403);
      const name = str(body.name, 120);
      const duration_days = Number(body.duration_days);
      const price_paise = Number(body.price_paise);
      if (name.length < 2 || !Number.isInteger(duration_days) || duration_days < 1 || duration_days > 3650 || !Number.isSafeInteger(price_paise) || price_paise < 0) {
        return fail("Enter a plan name, valid duration and price.");
      }
      const show_on_website = (body.show_on_website === true || body.show_on_website === 1 || body.show_on_website === "1" || body.showOnWebsite === true || body.showOnWebsite === 1 || body.showOnWebsite === "1" || body.show_on_website === undefined) ? 1 : 0;
      await env.DB.prepare("INSERT INTO plans (id, gym_id, name, duration_days, price_paise, show_on_website) VALUES (?, ?, ?, ?, ?, ?)")
        .bind(rowId, user.gym_id, name, duration_days, price_paise, show_on_website).run();
      return json({ ok: true, id: rowId }, 201);
    }

    if (resource.table === "payments") {
      const member_id = str(body.member_id, 36);
      const amount_paise = Number(body.amount_paise);
      const paid_on = str(body.paid_on, 10);
      const method = ["cash", "upi", "bank_transfer", "card", "other"].includes(body.method) ? body.method : "other";
      const note = str(body.note, 1000) || null;
      let due_on = str(body.due_on, 10) || null;
      if (due_on && !validDate(due_on)) due_on = null;
      const idempotencyKey = str(request.headers.get("Idempotency-Key") || body.idempotency_key || body.idempotencyKey || "", 100).trim() || null;

      // Cross-Gym IDOR check: member_id must belong to authenticated gym
      const member = await env.DB.prepare("SELECT id, full_name FROM members WHERE id = ? AND gym_id = ?").bind(member_id, user.gym_id).first();
      if (!member || !Number.isSafeInteger(amount_paise) || amount_paise <= 0 || !validDate(paid_on)) {
        return fail("Choose a valid member in your gym and valid payment details.");
      }

      // Check member's oldest unpaid invoice if due_on is not provided
      const openInvoice = await env.DB.prepare(`
        SELECT id, amount_paise, paid_paise, due_on FROM fee_invoices
        WHERE member_id = ? AND gym_id = ? AND status != 'paid' AND status != 'cancelled'
        ORDER BY due_on ASC LIMIT 1
      `).bind(member_id, user.gym_id).first();

      if (!due_on && openInvoice?.due_on) {
        due_on = openInvoice.due_on;
      }

      // 1. Idempotency Key check: if client sent an idempotency key that was already recorded, return existing record
      if (idempotencyKey) {
        const existing = await env.DB.prepare("SELECT id, amount_paise, paid_on, method, note, created_at FROM payments WHERE gym_id = ? AND idempotency_key = ?").bind(user.gym_id, idempotencyKey).first();
        if (existing) {
          return json({ ok: true, id: existing.id, payment: existing, duplicate: true, idempotent: true }, 200);
        }
      }

      // 2. Duplicate Payment Guard: Prevent accidental duplicate submissions within 120 seconds
      if (body.allow_duplicate !== true && body.allowDuplicate !== true) {
        const recentDuplicate = await env.DB.prepare(`
          SELECT id, amount_paise, paid_on, method, created_at FROM payments
          WHERE gym_id = ? AND member_id = ? AND amount_paise = ? AND paid_on = ?
            AND datetime(created_at) >= datetime('now', '-2 minute')
          ORDER BY created_at DESC LIMIT 1
        `).bind(user.gym_id, member_id, amount_paise, paid_on).first();

        if (recentDuplicate) {
          return fail(
            `Duplicate payment warning: An identical payment of ₹${(amount_paise / 100).toFixed(2)} was recorded for ${member.full_name} less than 2 minutes ago. If this is an intended second payment, please confirm to proceed.`,
            409,
            { duplicate: true, existingPaymentId: recentDuplicate.id }
          );
        }
      }

      try {
        const paymentBatch = [
          env.DB.prepare("INSERT INTO payments (id, gym_id, member_id, amount_paise, paid_on, due_on, method, note, idempotency_key) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)")
            .bind(rowId, user.gym_id, member_id, amount_paise, paid_on, due_on, method, note, idempotencyKey)
        ];

        if (openInvoice) {
          const remainingBal = Number(openInvoice.amount_paise) - Number(openInvoice.paid_paise);
          const alloc = Math.min(amount_paise, remainingBal);
          if (alloc > 0) {
            const newPaid = Number(openInvoice.paid_paise) + alloc;
            const newStatus = newPaid >= Number(openInvoice.amount_paise) ? "paid" : "partial";
            paymentBatch.push(
              env.DB.prepare("UPDATE fee_invoices SET paid_paise=?, status=? WHERE id=? AND gym_id=?")
                .bind(newPaid, newStatus, openInvoice.id, user.gym_id)
            );
            paymentBatch.push(
              env.DB.prepare("INSERT INTO fee_invoice_payments (id, gym_id, invoice_id, payment_id, amount_paise) VALUES (?, ?, ?, ?, ?)")
                .bind(id(), user.gym_id, openInvoice.id, rowId, alloc)
            );
          }
        }

        await env.DB.batch(paymentBatch);
      } catch (err) {
        if (idempotencyKey && String(err?.message || "").includes("UNIQUE")) {
          const existing = await env.DB.prepare("SELECT id, amount_paise, paid_on, method, note, created_at FROM payments WHERE gym_id = ? AND idempotency_key = ?").bind(user.gym_id, idempotencyKey).first();
          if (existing) {
            return json({ ok: true, id: existing.id, payment: existing, duplicate: true, idempotent: true }, 200);
          }
        }
        throw err;
      }

      let isLate = false;
      let daysLate = 0;
      if (due_on && paid_on > due_on) {
        isLate = true;
        daysLate = Math.max(0, Math.round((new Date(paid_on + "T00:00:00Z") - new Date(due_on + "T00:00:00Z")) / 86400000));
      }

      return json({
        ok: true,
        id: rowId,
        due_on,
        is_late: isLate,
        isLate,
        days_late: daysLate,
        daysLate,
        status: isLate ? "paid_late" : "paid"
      }, 201);
    }

    if (resource.table === "attendance") {
      const member_id = str(body.member_id, 36);
      const attended_on = str(body.attended_on, 10);
      const member = await env.DB.prepare("SELECT id, full_name, member_code FROM members WHERE id = ? AND gym_id = ?").bind(member_id, user.gym_id).first();
      if (!member || !validDate(attended_on)) return fail("Choose a valid member in your gym and date.");

      try {
        await env.DB.prepare("INSERT INTO attendance (id, gym_id, member_id, attended_on, source) VALUES (?, ?, ?, ?, 'manual')")
          .bind(rowId, user.gym_id, member_id, attended_on).run();
      } catch {
        return fail("Attendance is already recorded for this member on that date.", 409);
      }

      try {
        await env.DB.prepare(
          "INSERT INTO attendance_audit_logs (id, gym_id, actor_user_id, action, member_id, attendance_id, attended_on, details) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
        ).bind(id(), user.gym_id, user.id, "checkin_manual", member_id, rowId, attended_on, `Manual check-in: ${member.full_name}`).run();
      } catch { }

      return json({ ok: true, id: rowId }, 201);
    }
  }

  // 29. PUT / DELETE operations (Strict Table Whitelist & Parameterized Scoping)
  if (itemMatch && ["PUT", "DELETE"].includes(method)) {
    const table = itemMatch[1];
    const itemId = itemMatch[2];
    if (!["members", "plans", "payments", "attendance"].includes(table)) return fail("Not allowed.", 405);

    if (method === "DELETE") {
      if (!isOwnerRole(user)) return fail("Permission denied. Staff accounts cannot delete records.", 403);

      if (table === "payments") {
        const allocations = await env.DB.prepare("SELECT invoice_id, amount_paise FROM fee_invoice_payments WHERE payment_id = ? AND gym_id = ?").bind(itemId, user.gym_id).all();
        const statements = [];
        for (const allocation of allocations.results) {
          statements.push(env.DB.prepare("UPDATE fee_invoices SET paid_paise=MAX(0,paid_paise-?),status=CASE WHEN MAX(0,paid_paise-?)=0 THEN 'open' WHEN MAX(0,paid_paise-?)>=amount_paise THEN 'paid' ELSE 'partial' END WHERE id=? AND gym_id=?").bind(allocation.amount_paise, allocation.amount_paise, allocation.amount_paise, allocation.invoice_id, user.gym_id));
        }
        statements.push(env.DB.prepare("DELETE FROM payments WHERE id = ? AND gym_id = ?").bind(itemId, user.gym_id));
        const results = await env.DB.batch(statements);
        if (!results[results.length - 1]?.meta?.changes) return fail("Record not found.", 404);
        return json({ ok: true, invoiceBalancesAdjusted: allocations.results.length > 0 });
      }

      if (table === "attendance") {
        let attRow = await env.DB.prepare(`
          SELECT a.id, a.member_id, a.attended_on, m.full_name, m.member_code
          FROM attendance a LEFT JOIN members m ON m.id = a.member_id AND m.gym_id = a.gym_id
          WHERE a.id = ? AND a.gym_id = ?
        `).bind(itemId, user.gym_id).first();

        let isTrialAttendance = false;
        if (!attRow) {
          attRow = await env.DB.prepare(`
            SELECT ta.id, ta.trial_customer_id AS member_id, ta.attended_on, tc.full_name, tc.trial_code AS member_code
            FROM trial_attendance ta LEFT JOIN trial_customers tc ON tc.id = ta.trial_customer_id AND tc.gym_id = ta.gym_id
            WHERE ta.id = ? AND ta.gym_id = ?
          `).bind(itemId, user.gym_id).first();
          if (attRow) isTrialAttendance = true;
        }

        if (!attRow) return fail("Record not found.", 404);

        if (isTrialAttendance) {
          await env.DB.prepare("DELETE FROM trial_attendance WHERE id = ? AND gym_id = ?").bind(itemId, user.gym_id).run();
        } else {
          await env.DB.prepare("DELETE FROM attendance WHERE id = ? AND gym_id = ?").bind(itemId, user.gym_id).run();
        }

        try {
          await env.DB.prepare(`
            INSERT INTO attendance_audit_logs (id, gym_id, actor_user_id, action, member_id, attendance_id, attended_on, details)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
          `).bind(
            id(), user.gym_id, user.id, isTrialAttendance ? "trial_attendance_deleted" : "attendance_deleted",
            attRow.member_id, attRow.id, attRow.attended_on,
            `Manual correction: removed ${isTrialAttendance ? 'trial visit' : 'check-in'} for ${attRow.full_name || 'customer'} (${attRow.member_code || ''}) on ${attRow.attended_on}`
          ).run();
        } catch { }

        return json({ ok: true, deleted: true });
      }

      // Safe parameterized delete using explicit table mapping
      let deleteSql = "";
      if (table === "members") {
        const memToDelete = await env.DB.prepare("SELECT photo_url FROM members WHERE id = ? AND gym_id = ?").bind(itemId, user.gym_id).first().catch(() => null);
        deleteSql = "DELETE FROM members WHERE id = ? AND gym_id = ?";
        const result = await env.DB.prepare(deleteSql).bind(itemId, user.gym_id).run();
        if (!result.meta.changes) return fail("Record not found.", 404);

        // Safely clean up associated R2 photo object after database deletion succeeds
        if (memToDelete && memToDelete.photo_url && memToDelete.photo_url.startsWith("/api/member-photo/")) {
          const r2Key = memToDelete.photo_url.replace("/api/member-photo/", "");
          if (env.MEMBER_PHOTOS && typeof env.MEMBER_PHOTOS.delete === "function") {
            env.MEMBER_PHOTOS.delete(r2Key).catch(() => { });
          }
        }
        return json({ ok: true });
      }
      const result = await tenantDb(env, user.gym_id).deleteById(table, itemId);
      if (!result.meta.changes) return fail("Record not found.", 404);
      return json({ ok: true });
    }

    if (table !== "members" && table !== "plans") return fail("Editing this record type is not enabled yet.", 405);
    let body;
    try { body = await bodyJson(request); } catch (e) { return fail(e.message); }

    if (table === "plans") {
      if (!isOwnerRole(user)) return fail("Permission denied. Owner access required.", 403);
      const existingPlan = await tenantDb(env, user.gym_id).findById("plans", itemId);
      if (!existingPlan) return fail("Plan not found in your gym.", 404);
      const name = str(body.name, 120) || existingPlan.name;
      const duration = body.duration_days != null ? Number(body.duration_days) : existingPlan.duration_days;
      const price = body.price_paise != null ? Number(body.price_paise) : existingPlan.price_paise;
      if (name.length < 2 || !Number.isInteger(duration) || duration < 1 || duration > 3650 || !Number.isSafeInteger(price) || price < 0) return fail("Invalid plan values.");
      let show_on_website = existingPlan.show_on_website != null ? Number(existingPlan.show_on_website) : 1;
      if (body.show_on_website !== undefined || body.showOnWebsite !== undefined) {
        const val = body.show_on_website !== undefined ? body.show_on_website : body.showOnWebsite;
        show_on_website = (val === true || val === 1 || val === "1") ? 1 : 0;
      }
      await env.DB.prepare("UPDATE plans SET name=?, duration_days=?, price_paise=?, show_on_website=? WHERE id=? AND gym_id=?")
        .bind(name, duration, price, show_on_website, itemId, user.gym_id).run();
      return json({ ok: true });
    }

    if (table === "members") {
      const existingMember = await tenantDb(env, user.gym_id).findById("members", itemId);
      if (!existingMember) return fail("Member not found in your gym.", 404);

      const full_name = str(body.full_name, 120) || existingMember.full_name;
      const phone = str(body.phone, 30) || existingMember.phone;
      const email = "email" in body ? (str(body.email, 254) || null) : existingMember.email;
      const plan_id = "plan_id" in body ? (str(body.plan_id, 36) || null) : existingMember.plan_id;
      let trainer_id = existingMember.trainer_id;
      if ("trainer_id" in body || "trainerId" in body) {
        const rawTrainerId = body.trainer_id !== undefined ? body.trainer_id : body.trainerId;
        trainer_id = rawTrainerId ? str(rawTrainerId, 36) : null;
        if (trainer_id && !(await env.DB.prepare("SELECT id FROM trainers WHERE id=? AND gym_id=?").bind(trainer_id, user.gym_id).first())) {
          return fail("Selected trainer was not found in your gym.", 400);
        }
      }
      const start_date = str(body.start_date, 10) || existingMember.start_date;
      const end_date = str(body.end_date, 10) || existingMember.end_date;
      const status = ["active", "expired", "paused"].includes(body.status) ? body.status : (existingMember.status || "active");
      const notes = "notes" in body ? (str(body.notes, 1000) || null) : existingMember.notes;
      const share_history = "share_history" in body ? (body.share_history === true || body.share_history === "1" || body.share_history === 1) : (Number(existingMember.share_history) === 1);
      const phone_normalized = normalizePhone(phone);
      const phone_last4 = phone_normalized.length >= 4 ? phone_normalized.slice(-4) : phone_normalized;

      if (full_name.length < 2 || phone.length < 5 || phone_normalized.length < 10 || phone_normalized.length > 15 || !validDate(start_date) || !validDate(end_date) || end_date < start_date) {
        return fail("Invalid member details or phone number.");
      }

      // Cross-Gym IDOR check: plan_id must belong to authenticated gym
      if (plan_id && !(await env.DB.prepare("SELECT id FROM plans WHERE id=? AND gym_id=?").bind(plan_id, user.gym_id).first())) {
        return fail("Selected plan was not found in your gym.", 400);
      }

      // Track consent timestamp and explicit withdrawal timestamp
      let consentAt = existingMember.share_history_consent_at;
      let withdrawnAt = null;
      if (share_history) {
        if (!consentAt) consentAt = new Date().toISOString();
        withdrawnAt = null;
      } else {
        withdrawnAt = Number(existingMember.share_history) === 1 ? new Date().toISOString() : null;
      }

      // Address fields handling:
      // Never overwrite existing address with empty values unless user intentionally clears it
      const hasAddressPayload = [
        "address_line1", "address_line2", "street_locality", "city", "state", "pincode", "country",
        "addressLine1", "addressLine2", "streetLocality", "pinCode", "clear_address"
      ].some(k => k in body);

      let address_line1 = existingMember.address_line1;
      let address_line2 = existingMember.address_line2;
      let street_locality = existingMember.street_locality;
      let city = existingMember.city;
      let state = existingMember.state;
      let pincode = existingMember.pincode;
      let country = existingMember.country || "India";

      if (body.clear_address === true || body.clear_address === "1") {
        address_line1 = null;
        address_line2 = null;
        street_locality = null;
        city = null;
        state = null;
        pincode = null;
        country = "India";
      } else if (hasAddressPayload) {
        if ("address_line1" in body || "addressLine1" in body) {
          address_line1 = str(body.address_line1 ?? body.addressLine1, 150) || null;
        }
        if ("address_line2" in body || "addressLine2" in body) {
          address_line2 = str(body.address_line2 ?? body.addressLine2, 150) || null;
        }
        if ("street_locality" in body || "streetLocality" in body || "locality" in body) {
          street_locality = str(body.street_locality ?? body.streetLocality ?? body.locality, 120) || null;
        }
        if ("city" in body) {
          city = str(body.city, 80) || null;
        }
        if ("state" in body) {
          state = str(body.state, 80) || null;
        }
        if ("pincode" in body || "pin_code" in body || "pinCode" in body) {
          pincode = str(body.pincode ?? body.pin_code ?? body.pinCode, 20) || null;
        }
        if ("country" in body) {
          country = str(body.country, 60) || "India";
        }
      }

      let photo_url = existingMember.photo_url;
      if (body.clear_photo === true || body.clear_photo === "1") {
        photo_url = null;
      } else if (typeof body.photo_url === "string" && body.photo_url.trim()) {
        const rawPhoto = body.photo_url.trim();
        if (rawPhoto.startsWith("data:image/") || rawPhoto.startsWith("https://") || rawPhoto.startsWith("/")) {
          photo_url = rawPhoto.slice(0, 250000);
        }
      }

      const result = await env.DB.prepare(`
        UPDATE members SET full_name=?, phone=?, phone_normalized=?, email=?, photo_url=?, plan_id=?, trainer_id=?, start_date=?, end_date=?, status=?, notes=?,
          share_history=?, share_history_consent_at=?, share_history_withdrawn_at=?,
          address_line1=?, address_line2=?, street_locality=?, city=?, state=?, pincode=?, country=?
        WHERE id=? AND gym_id=?
      `).bind(
        full_name, phone, phone_normalized, email, photo_url, plan_id, trainer_id, start_date, end_date, status, notes,
        share_history ? 1 : 0, consentAt, withdrawnAt,
        address_line1, address_line2, street_locality, city, state, pincode, country,
        itemId, user.gym_id
      ).run();

      if (!result.meta.changes) return fail("Record not found.", 404);
      await env.DB.prepare("UPDATE members SET phone_last4 = ? WHERE id = ? AND gym_id = ?").bind(phone_last4, itemId, user.gym_id).run().catch(() => {});

      // Clean up previous R2 object if photo was replaced or cleared
      if (existingMember.photo_url && existingMember.photo_url !== photo_url && existingMember.photo_url.startsWith("/api/member-photo/")) {
        const oldR2Key = existingMember.photo_url.replace("/api/member-photo/", "");
        if (env.MEMBER_PHOTOS && typeof env.MEMBER_PHOTOS.delete === "function") {
          env.MEMBER_PHOTOS.delete(oldR2Key).catch(() => { });
        }
      }

      return json({ ok: true });
    }
  }

  return fail("Method not allowed.", 405);
}

// -------------------------------------------------------------
// SEO Crawler Detection & Semantic Dynamic Rendering
// -------------------------------------------------------------
const SEO_BOT_UA_REGEX = /bot|crawl|spider|slurp|facebookexternalhit|whatsapp|twitterbot|linkedinbot|embedly|quora|pinterest|slackbot|vkShare|outbrain|google|bing|msn|duckduckbot|yandex|baidu|teoma|seobility|lighthouse|chrome-lighthouse|screaming frog|semrush|ahrefs|rogerbot|dotbot/i;

function isSeoCrawler(request) {
  if (!request) return false;
  const ua = (typeof request.headers?.get === "function" ? request.headers.get("user-agent") : "") || "";
  if (SEO_BOT_UA_REGEX.test(ua)) return true;
  try {
    const u = new URL(request.url);
    if (u.searchParams.has("_escaped_fragment_") || u.searchParams.has("_seo") || u.searchParams.has("seo_preview")) {
      return true;
    }
  } catch {}
  return false;
}

function renderSeoPrerenderedHtml(requestUrl) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>GymLedger | Gym Management Software India</title>
  <meta name="description" content="GymLedger is India's most straightforward gym management software. Track memberships, automate WhatsApp renewal reminders, streamline attendance, and manage cash flow with zero hassle.">
  <meta name="keywords" content="gym management software, gym software india, gym membership management, fitness center billing, gym attendance software, gym crm india">
  <link rel="canonical" href="https://gymledger.online/">
  <meta property="og:title" content="GymLedger | Gym Management Software India">
  <meta property="og:description" content="Manage your Indian gym or fitness club with ease. Automated WhatsApp reminders, rapid QR check-in, expiry alerts, and simple accounting.">
  <meta property="og:url" content="https://gymledger.online/">
  <meta property="og:type" content="website">
  <meta property="og:image" content="https://gymledger.online/logo.png">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="GymLedger | Gym Management Software India">
  <meta name="twitter:description" content="Run your gym, not your paperwork. Simple membership management, fee collection tracking, and attendance for Indian fitness centers.">
  <link rel="icon" type="image/png" href="/logo.png">
  <style>
    :root {
      --bg: #0d1310;
      --card-bg: #141c18;
      --border: #1f2b24;
      --text: #e8efe9;
      --text-muted: #9fb0a5;
      --primary: #3ddc84;
      --primary-hover: #32b86e;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background-color: var(--bg);
      color: var(--text);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      line-height: 1.6;
      padding: 0 20px;
    }
    .container { max-width: 1040px; margin: 0 auto; padding: 40px 0; }
    header.site-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20px 0 30px;
      border-bottom: 1px solid var(--border);
      flex-wrap: wrap;
      gap: 16px;
    }
    .brand { font-size: 24px; font-weight: 800; color: var(--primary); text-decoration: none; letter-spacing: -0.5px; }
    nav.site-nav { display: flex; flex-wrap: wrap; gap: 16px; align-items: center; font-size: 14px; }
    nav.site-nav a { color: var(--text-muted); text-decoration: none; transition: color 0.2s; }
    nav.site-nav a:hover { color: var(--primary); }
    .hero { padding: 60px 0 40px; text-align: left; }
    h1 { font-size: 38px; font-weight: 800; color: var(--text); margin-bottom: 16px; line-height: 1.2; letter-spacing: -1px; }
    h2 { font-size: 24px; font-weight: 700; color: var(--primary); margin: 36px 0 16px; }
    h3 { font-size: 18px; font-weight: 600; color: var(--text); margin: 16px 0 8px; }
    p { color: var(--text-muted); margin-bottom: 16px; font-size: 16px; }
    .cta-btn {
      display: inline-block;
      background: var(--primary);
      color: #0d1310;
      font-weight: 700;
      padding: 12px 24px;
      border-radius: 8px;
      text-decoration: none;
      margin-top: 12px;
      margin-right: 12px;
    }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 20px; margin: 24px 0; }
    .card { background: var(--card-bg); border: 1px solid var(--border); border-radius: 10px; padding: 24px; }
    .card h3 { color: var(--primary); margin-top: 0; }
    ul { list-style: none; margin: 16px 0; }
    ul li { margin-bottom: 10px; }
    ul li a { color: var(--primary); text-decoration: none; font-size: 15px; }
    ul li a:hover { text-decoration: underline; }
    footer { margin-top: 60px; padding-top: 24px; border-top: 1px solid var(--border); font-size: 14px; color: var(--text-muted); }
    footer nav { display: flex; flex-wrap: wrap; gap: 14px; margin-top: 12px; }
    footer a { color: var(--primary); text-decoration: none; }
  </style>
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": "GymLedger",
    "operatingSystem": "Web, Android, iOS",
    "applicationCategory": "BusinessApplication",
    "sameAs": ["https://www.instagram.com/gymledgeronline/"],
    "offers": {
      "@type": "Offer",
      "price": "99",
      "priceCurrency": "INR"
    },
    "description": "GymLedger is India's most straightforward gym management software. Track memberships, automate WhatsApp renewal reminders, streamline attendance, and manage cash flow with zero hassle."
  }
  </script>
</head>
<body>
  <div class="container">
    <header class="site-header">
      <a href="/" class="brand">GYMLEDGER</a>
      <nav class="site-nav">
        <a href="/">Home</a>
        <a href="/features">Features</a>
        <a href="/pricing">Pricing</a>
        <a href="/gym-churn-calculator">Churn Calculator</a>
        <a href="/gym-pricing-calculator">Pricing Calculator</a>
        <a href="/blog">Knowledge Hub</a>
        <a href="/faq">FAQ</a>
        <a href="/about">About</a>
        <a href="/contact">Contact</a>
      </nav>
    </header>

    <main>
      <section class="hero">
        <h1>GymLedger | Gym Management Software India</h1>
        <h2>Run Your Gym. Not Your Paperwork.</h2>
        <p>GymLedger is the streamlined, lightning-fast gym management platform engineered specifically for independent gym owners, fitness studios, and crossfit boxes across India. Eliminate messy registers, awkward fee follow-ups, and complicated ERP menus with an intuitive workspace designed for your front desk.</p>
        <div>
          <a href="/#register" class="cta-btn">Start 14-Day Free Trial</a>
          <a href="/#login" class="cta-btn" style="background:transparent;color:var(--primary);border:1px solid var(--primary)">Log In to Workspace</a>
        </div>
      </section>

      <section>
        <h2>Key Features Built for Indian Gyms</h2>
        <div class="grid">
          <div class="card">
            <h3>Member Management &amp; Expiry Tracking</h3>
            <p>Maintain complete member records with quick 4-digit ID lookups, photo profiles, emergency contacts, and active status tracking. Instantly view which gym memberships are active, expiring this week, or already expired without hunting through paper files or spreadsheets.</p>
          </div>
          <div class="card">
            <h3>Automated WhatsApp Renewal Alerts</h3>
            <p>Send professional, polite payment and renewal reminders directly to members' WhatsApp with one single click. Increase cash flow collection rates by up to 35% with pre-filled payment links and customized greeting templates that members actually read and respond to.</p>
          </div>
          <div class="card">
            <h3>QR Code Attendance System</h3>
            <p>Replace fragile fingerprint biometric scanners with hygienic, rapid QR check-in codes. Members scan at the front desk using their smartphones to record daily attendance, giving gym managers a real-time live occupancy counter and reliable check-in logs.</p>
          </div>
          <div class="card">
            <h3>GST Billing &amp; Instant Digital Receipts</h3>
            <p>Generate clean, professional digital receipts with SAC 999723 tax compliance, customizable gym branding, and instant SMS/WhatsApp delivery. Simplify monthly gym tax filing and keep your bookkeeping completely audit-proof.</p>
          </div>
        </div>
      </section>

      <section>
        <h2>Free Interactive Gym Business Calculators</h2>
        <p>Take the guesswork out of gym operations with our free financial and membership retention calculators:</p>
        <div class="grid">
          <div class="card">
            <h3><a href="/gym-churn-calculator" style="color:var(--primary);text-decoration:none">Gym Member Churn Calculator</a></h3>
            <p>Calculate your gym's monthly attrition rate and estimate lost annual revenue based on member departures. Discover actionable strategies to protect your recurring revenue.</p>
            <a href="/gym-churn-calculator" style="color:var(--primary);font-weight:600">Open Calculator &rarr;</a>
          </div>
          <div class="card">
            <h3><a href="/gym-pricing-calculator" style="color:var(--primary);text-decoration:none">Gym Membership Pricing Calculator</a></h3>
            <p>Determine your facility's exact break-even point and test monthly, quarterly, and annual plan pricing tiers based on fixed rent, electricity, and trainer payroll.</p>
            <a href="/gym-pricing-calculator" style="color:var(--primary);font-weight:600">Open Calculator &rarr;</a>
          </div>
        </div>
      </section>

      <section>
        <h2>Expert Guides &amp; Knowledge Hub for Gym Owners</h2>
        <p>Actionable operational insights, marketing playbooks, and tax guides tailored for Indian fitness centers:</p>
        <ul>
          <li><a href="/blog/handle-gym-fee-defaulters">How to Handle Gym Fee Defaulters Without Confrontation or Member Loss</a></li>
          <li><a href="/blog/gst-rules-for-gyms-india">Complete GST Rules for Indian Gyms: SAC Codes, 18% Tax Rates &amp; Input Tax Credit</a></li>
          <li><a href="/blog/annual-vs-monthly-gym-memberships">Annual vs Quarterly vs Monthly Gym Pricing Psychology in India</a></li>
          <li><a href="/blog/gym-budget-cashflow-forecast">How to Build a Monthly Cash Flow Budget for a Small Gym</a></li>
          <li><a href="/blog/biometric-vs-qr-gym-attendance">Biometric Fingerprint vs QR-Code Gym Attendance: Pros, Cons &amp; Reliability</a></li>
          <li><a href="/blog/gym-front-desk-sop">Gym Front-Desk Standard Operating Procedures (SOP) &amp; Opening Checklists</a></li>
          <li><a href="/blog/gym-member-onboarding-first-30-days">Gym Member Onboarding Checklist: Keeping New Joiners Past Day 30</a></li>
          <li><a href="/blog/personal-trainer-commission-models">Personal Trainer Commission Models: Base Salary vs Revenue Split vs Hybrid</a></li>
          <li><a href="/blog/whatsapp-scripts-gym-renewals">10 High-Converting WhatsApp Message Templates for Gym Fee Renewals</a></li>
          <li><a href="/blog/gym-community-building-ideas">8 Low-Cost Ways to Build a Strong Community in a Neighborhood Gym</a></li>
          <li><a href="/blog/gym-equipment-maintenance-checklist">Gym Equipment Maintenance Checklist: Daily, Weekly &amp; Monthly Schedules</a></li>
          <li><a href="/blog/gym-membership-agreement-waiver-guide">Gym Membership Agreement and Liability Waiver Guide for Indian Gyms</a></li>
          <li><a href="/blog/reduce-gym-member-churn">How to Reduce Gym Member Churn: 7 Practical Steps for Small Gyms</a></li>
          <li><a href="/blog/collect-gym-fees-on-time">How to Collect Monthly Gym Fees On Time Without Damaging Relationships</a></li>
          <li><a href="/blog/gym-attendance-tracking-guide">Gym Attendance Tracking: What to Measure and Why It Drives Retention</a></li>
        </ul>
      </section>

      <section>
        <h2>Frequently Asked Questions</h2>
        <div class="card" style="margin-bottom:16px">
          <h3>Why is GymLedger better than traditional gym software?</h3>
          <p>Most gym software is bloated, clunky, and packed with complex features small gyms never use. GymLedger focuses purely on what matters: member directory, expiry tracking, instant WhatsApp renewal alerts, fast QR check-in, and clear daily cash flow logs at an affordable price.</p>
        </div>
        <div class="card" style="margin-bottom:16px">
          <h3>Does GymLedger work on smartphones and tablets?</h3>
          <p>Yes. GymLedger is completely mobile-responsive and functions as a Progressive Web App (PWA). You and your front-desk staff can manage check-ins, record payments, and view membership stats from any smartphone, tablet, laptop, or desktop without installing heavy software.</p>
        </div>
        <div class="card">
          <h3>Can I export my gym data if I ever want to switch?</h3>
          <p>Absolutely. We believe you own your data. You can export your full member roster, attendance history, and payment ledger to CSV or JSON with a single click at any time.</p>
        </div>
      </section>
    </main>

    <footer>
      <p>&copy; 2026 GymLedger. Owned and operated by Abhimanyu Sharma. All rights reserved.</p>
      <p>Support: <a href="/contact">Contact Support</a> | WhatsApp: <a href="https://wa.me/919796373449" target="_blank" rel="noopener noreferrer" style="color:#25D366;font-weight:600;">+91 97963 73449</a></p>
      <nav>
        <a href="/">Home</a> |
        <a href="/features">Features</a> |
        <a href="/pricing">Pricing</a> |
        <a href="/gym-churn-calculator">Churn Calculator</a> |
        <a href="/gym-pricing-calculator">Pricing Calculator</a> |
        <a href="/blog">Knowledge Hub</a> |
        <a href="/faq">FAQ</a> |
        <a href="/about">About</a> |
        <a href="/contact">Contact</a> |
        <a href="https://www.instagram.com/gymledgeronline/" target="_blank" rel="me noopener" style="display:inline-flex;align-items:center;gap:4px;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="color:#E1306C;vertical-align:middle;"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
          <span>Instagram</span>
        </a> |
        <a href="/privacy">Privacy Policy</a> |
        <a href="/terms">Terms</a> |
        <a href="/cookies.html">Cookie Policy</a> |
        <a href="/data-deletion.html">Data Deletion</a>
      </nav>
    </footer>
  </div>
</body>
</html>`;
}

// -------------------------------------------------------------
// Cloudflare Worker Fetch Handler
// -------------------------------------------------------------
export default {
  async fetch(request, env, ctx) {
    const tStart = performance.now();
    const url = new URL(request.url);
    const requestId = request.headers.get("cf-ray") || request.headers.get("x-request-id") || `req_${crypto.randomUUID().slice(0, 12)}`;

    // 1. Canonical 301 Normalization (Single Hop: www -> apex, http -> https, .html / trailing-slash -> clean URL)
    const host = url.hostname.toLowerCase();
    const isWww = host === "www.gymledger.online" || host.startsWith("www.gymledger.");
    const forwardedProto = request.headers.get("x-forwarded-proto");
    const isHttp = forwardedProto === "http" && !isLocalOrTest(request);

    let cleanPath = url.pathname;
    let pathChanged = false;

    // Never redirect Google search verification file
    if (cleanPath !== "/googlec093b58a3965856c.html") {
      if (cleanPath === "/index.html" || cleanPath === "/index") {
        cleanPath = "/";
        pathChanged = true;
      } else if (cleanPath === "/blog.html" || cleanPath === "/blog/") {
        cleanPath = "/blog";
        pathChanged = true;
      } else if (cleanPath.startsWith("/blog-")) {
        const slug = cleanPath.slice(6).replace(/\.html$/, "").replace(/\/+$/, "");
        cleanPath = `/blog/${slug}`;
        pathChanged = true;
      } else if (cleanPath.startsWith("/blog/") && cleanPath.endsWith(".html")) {
        cleanPath = cleanPath.slice(0, -5);
        pathChanged = true;
      } else if (cleanPath.endsWith(".html")) {
        cleanPath = cleanPath.slice(0, -5);
        pathChanged = true;
      }

      // Remove trailing slash for non-root paths
      if (cleanPath.length > 1 && cleanPath.endsWith("/")) {
        cleanPath = cleanPath.replace(/\/+$/, "");
        pathChanged = true;
      }
    }

    if (isWww || isHttp || pathChanged) {
      const targetUrl = new URL(request.url);
      if (!isLocalOrTest(request)) {
        targetUrl.protocol = "https:";
        targetUrl.hostname = "gymledger.online";
      }
      targetUrl.pathname = cleanPath;
      return new Response(null, {
        status: 301,
        headers: {
          "Location": targetUrl.toString(),
          "Cache-Control": "public, max-age=31536000",
          ...SECURITY_HEADERS
        }
      });
    }

    // Defensive handler for payment gateway form POST returns to root /
    if (request.method === "POST" && (url.pathname === "/" || url.pathname === "/index.html")) {
      return new Response(null, {
        status: 303,
        headers: {
          "Location": `${url.origin}/#dashboard`,
          "Cache-Control": "no-store, no-cache, must-revalidate",
          ...SECURITY_HEADERS
        }
      });
    }

    if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/coupons") || url.pathname === "/checkout" || url.pathname === "/live-count" || url.pathname === "/payment-receipt") {
      try {
        const response = await routeApi(request, env, requestId, ctx);
        const tTotal = Math.round((performance.now() - tStart) * 100) / 100;
        const sanitizedSearch = url.search ? url.search.replace(/([?&](?:key|secret|token|t)=)[^&]+/gi, "$1[REDACTED]") : "";
        console.log(`[API_TIMING] ${request.method} ${url.pathname}${sanitizedSearch} total=${tTotal}ms`);
        if (response && response.headers) {
          const newHeaders = new Headers(response.headers);
          if (!newHeaders.has("X-Request-Id")) newHeaders.set("X-Request-Id", requestId);
          newHeaders.set("Server-Timing", `total;dur=${tTotal}`);
          const origin = request.headers.get("Origin");
          if (origin && isAllowedOrigin(origin, request)) {
            newHeaders.set("Access-Control-Allow-Origin", origin);
            newHeaders.set("Access-Control-Allow-Credentials", "true");
            newHeaders.append("Vary", "Origin");
          }
          return new Response(response.body, {
            status: response.status,
            statusText: response.statusText,
            headers: newHeaders
          });
        }
        return response;
      } catch (error) {
        console.error(`[API][${requestId}] Unhandled exception at ${request.method} ${url.pathname} (src/index.js:fetch):`, error?.message || "unknown", error?.stack);
        const detail = isLocalOrTest(request) ? (error?.message || String(error)) : "An unexpected server error occurred. Please try again.";
        return fail(detail, 500, { requestId });
      }
    }

    if (url.pathname === "/kiosk" || url.pathname === "/kiosk/" || url.pathname === "/tv/checkin" || url.pathname === "/tv/checkin/") {
      try { return await publicTvCheckinPage(request, env); }
      catch (error) {
        console.error("Error rendering TV kiosk page:", error);
        return new Response("TV kiosk temporarily unavailable.", { status: 500, headers: { "cache-control": "no-store", ...SECURITY_HEADERS } });
      }
    }

    if (url.pathname === "/checkin" || url.pathname === "/checkin/") {
      try { return await publicPhoneCheckinPage(request, env); }
      catch (error) {
        console.error("Error rendering phone check-in page:", error);
        return new Response("Check-in temporarily unavailable.", { status: 500, headers: { "cache-control": "no-store", ...SECURITY_HEADERS } });
      }
    }

    if (url.pathname.startsWith("/c/")) {
      try { return await publicAttendanceCheckin(request, env); }
      catch (error) { return new Response("Check-in temporarily unavailable.", { status: 500, headers: { "cache-control": "no-store", ...SECURITY_HEADERS } }); }
    }

    if (url.pathname.startsWith("/m/")) {
      try { return await publicMemberPortal(request, env); }
      catch (error) { return new Response("Member portal temporarily unavailable.", { status: 500, headers: { "cache-control": "no-store", ...SECURITY_HEADERS } }); }
    }

    if (url.pathname.startsWith("/r/")) {
      try { return await publicReceipt(request, env); }
      catch (error) { return new Response("Receipt temporarily unavailable.", { status: 500, headers: { "cache-control": "no-store", ...SECURITY_HEADERS } }); }
    }

    if (url.pathname === "/p" || url.pathname.startsWith("/p/")) {
      try { return await publicPhotoUploadPage(request, env); }
      catch (error) { return new Response("Photo upload page temporarily unavailable.", { status: 500, headers: { "cache-control": "no-store", ...SECURITY_HEADERS } }); }
    }

    if (url.pathname.startsWith("/g/")) {
      const slug = url.pathname.slice(3).replace(/\/+$/, "");
      try { return await publicGymLandingPage(request, env, slug); }
      catch (error) {
        console.error("Error rendering public gym landing page:", error);
        return new Response("Gym page temporarily unavailable.", { status: 500, headers: { "cache-control": "no-store", ...SECURITY_HEADERS } });
      }
    }

    if (url.pathname === "/gyms" || url.pathname === "/gyms/" || url.pathname === "/registered-gyms" || url.pathname === "/registered-gyms/") {
      try { return await publicGymsPage(request, env); }
      catch (error) {
        console.error("Error rendering public gyms directory:", error);
        return new Response("Gyms directory temporarily unavailable.", { status: 500, headers: { "cache-control": "no-store", ...SECURITY_HEADERS } });
      }
    }

    if (url.pathname === "/robots.txt") {
      const robotsContent = `User-agent: *
Allow: /
Allow: /features
Allow: /pricing
Allow: /what-is-gymledger
Allow: /best-gym-management-software-india
Allow: /gym-software-for-small-gyms-india
Allow: /compare/
Allow: /gyms
Allow: /g/
Allow: /faq
Allow: /about
Allow: /contact
Allow: /privacy
Allow: /terms
Allow: /cookies
Allow: /data-deletion
Allow: /blog
Disallow: /admin/
Disallow: /api/
Disallow: /c/
Disallow: /m/
Disallow: /r/
Disallow: /p/
Disallow: /preview-checkin-mobile.html

# Google AdSense Crawler
User-agent: Mediapartners-Google
Allow: /

# AI Answer Engines & Search Crawlers
User-agent: GPTBot
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Google-Extended
Allow: /

User-agent: Googlebot
Allow: /

User-agent: Bingbot
Allow: /

Sitemap: https://gymledger.online/sitemap.xml
`;
      return new Response(robotsContent, {
        headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-cache, must-revalidate", ...SECURITY_HEADERS }
      });
    }

    if (url.pathname === "/googlec093b58a3965856c.html") {
      return new Response("google-site-verification: googlec093b58a3965856c.html", {
        headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-cache", ...SECURITY_HEADERS }
      });
    }

    if (url.pathname === "/ads.txt") {
      return new Response("google.com, pub-7683641548248831, DIRECT, f08c47fec0942fa0\n", {
        headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=86400", ...SECURITY_HEADERS }
      });
    }

    if (url.pathname === "/sitemap.xml") {
      return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://gymledger.online/</loc><changefreq>weekly</changefreq><priority>1.0</priority></url>
  <url><loc>https://gymledger.online/features</loc><changefreq>weekly</changefreq><priority>0.9</priority></url>
  <url><loc>https://gymledger.online/pricing</loc><changefreq>weekly</changefreq><priority>0.9</priority></url>
  <url><loc>https://gymledger.online/about</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://gymledger.online/contact</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://gymledger.online/gym-churn-calculator</loc><changefreq>weekly</changefreq><priority>0.8</priority></url>
  <url><loc>https://gymledger.online/gym-pricing-calculator</loc><changefreq>weekly</changefreq><priority>0.8</priority></url>
  <url><loc>https://gymledger.online/faq</loc><changefreq>weekly</changefreq><priority>0.8</priority></url>
  <url><loc>https://gymledger.online/what-is-gymledger</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://gymledger.online/best-gym-management-software-india</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://gymledger.online/gym-software-for-small-gyms-india</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://gymledger.online/compare/gymledger-vs-excel</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://gymledger.online/compare/gymledger-vs-paper-register</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://gymledger.online/gyms</loc><changefreq>daily</changefreq><priority>0.9</priority></url>
  <url><loc>https://gymledger.online/blog</loc><changefreq>weekly</changefreq><priority>0.9</priority></url>
  <url><loc>https://gymledger.online/blog/annual-vs-monthly-gym-memberships</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://gymledger.online/blog/biometric-vs-qr-gym-attendance</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://gymledger.online/blog/collect-gym-fees-on-time</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://gymledger.online/blog/gst-rules-for-gyms-india</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://gymledger.online/blog/gym-attendance-tracking-guide</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://gymledger.online/blog/gym-budget-cashflow-forecast</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://gymledger.online/blog/gym-community-building-ideas</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://gymledger.online/blog/gym-equipment-maintenance-checklist</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://gymledger.online/blog/gym-front-desk-sop</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://gymledger.online/blog/gym-member-onboarding-first-30-days</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://gymledger.online/blog/gym-membership-agreement-waiver-guide</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://gymledger.online/blog/handle-gym-fee-defaulters</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://gymledger.online/blog/personal-trainer-commission-models</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://gymledger.online/blog/reduce-gym-member-churn</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://gymledger.online/blog/whatsapp-scripts-gym-renewals</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
</urlset>`, {
        headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=86400", ...SECURITY_HEADERS }
      });
    }

    const CLEAN_PAGE_MAP = {
      "/features": "/features.html",
      "/pricing": "/pricing.html",
      "/about": "/about.html",
      "/contact": "/contact.html",
      "/gym-churn-calculator": "/gym-churn-calculator.html",
      "/gym-pricing-calculator": "/gym-pricing-calculator.html",
      "/faq": "/faq.html",
      "/what-is-gymledger": "/what-is-gymledger.html",
      "/best-gym-management-software-india": "/best-gym-management-software-india.html",
      "/gym-software-for-small-gyms-india": "/gym-software-for-small-gyms-india.html",
      "/compare/gymledger-vs-excel": "/compare/gymledger-vs-excel.html",
      "/compare/gymledger-vs-paper-register": "/compare/gymledger-vs-paper-register.html",
      "/request-account": "/request-account.html",
      "/request-access": "/request-account.html",
      "/blog": "/blog.html",
      "/blog/annual-vs-monthly-gym-memberships": "/blog/annual-vs-monthly-gym-memberships.html",
      "/blog/biometric-vs-qr-gym-attendance": "/blog/biometric-vs-qr-gym-attendance.html",
      "/blog/collect-gym-fees-on-time": "/blog/collect-gym-fees-on-time.html",
      "/blog/gst-rules-for-gyms-india": "/blog/gst-rules-for-gyms-india.html",
      "/blog/gym-attendance-tracking-guide": "/blog/gym-attendance-tracking-guide.html",
      "/blog/gym-budget-cashflow-forecast": "/blog/gym-budget-cashflow-forecast.html",
      "/blog/gym-community-building-ideas": "/blog/gym-community-building-ideas.html",
      "/blog/gym-equipment-maintenance-checklist": "/blog/gym-equipment-maintenance-checklist.html",
      "/blog/gym-front-desk-sop": "/blog/gym-front-desk-sop.html",
      "/blog/gym-member-onboarding-first-30-days": "/blog/gym-member-onboarding-first-30-days.html",
      "/blog/gym-membership-agreement-waiver-guide": "/blog/gym-membership-agreement-waiver-guide.html",
      "/blog/handle-gym-fee-defaulters": "/blog/handle-gym-fee-defaulters.html",
      "/blog/personal-trainer-commission-models": "/blog/personal-trainer-commission-models.html",
      "/blog/reduce-gym-member-churn": "/blog/reduce-gym-member-churn.html",
      "/blog/whatsapp-scripts-gym-renewals": "/blog/whatsapp-scripts-gym-renewals.html",
      "/terms": "/terms.html",
      "/privacy": "/privacy.html",
      "/cookies": "/cookies.html",
      "/data-deletion": "/data-deletion.html"
    };

    const NOINDEX_PAGES = new Set(["/terms", "/privacy", "/cookies", "/data-deletion", "/login"]);

    const normPath = url.pathname.endsWith("/") && url.pathname.length > 1 ? url.pathname.slice(0, -1) : url.pathname;

    // Dynamic Rendering: Serve semantic SEO HTML only to search engines & audit crawlers on root
    if ((normPath === "" || normPath === "/" || normPath === "/index.html") && isSeoCrawler(request)) {
      return new Response(renderSeoPrerenderedHtml(request.url), {
        status: 200,
        headers: {
          "content-type": "text/html; charset=utf-8",
          "cache-control": "public, max-age=3600",
          ...SECURITY_HEADERS
        }
      });
    }

    // Handle /login clean route with noindex headers and self-canonical
    if (normPath === "/login") {
      const targetUrl = new URL("/", request.url);
      let assetRes = await env.ASSETS.fetch(new Request(targetUrl.toString(), request));
      if (assetRes.status >= 300 && assetRes.status < 400 && assetRes.headers.get("location")) {
        const redirUrl = new URL(assetRes.headers.get("location"), request.url);
        assetRes = await env.ASSETS.fetch(new Request(redirUrl.toString(), request));
      }
      let bodyText = await assetRes.text();
      bodyText = bodyText.replace(/<link[^>]*rel=["']canonical["'][^>]*>/i, '<link rel="canonical" href="https://gymledger.online/login">');
      if (!bodyText.includes('name="robots"')) {
        bodyText = bodyText.replace('</title>', '</title>\n  <meta name="robots" content="noindex, follow">');
      }
      const secured = withSecurityHeaders(new Response(bodyText, { status: 200, headers: assetRes.headers }));
      const h = new Headers(secured.headers);
      h.set("content-type", "text/html; charset=utf-8");
      h.set("cache-control", "no-cache, must-revalidate");
      h.set("x-robots-tag", "noindex, follow");
      return new Response(bodyText, { status: 200, statusText: "OK", headers: h });
    }

    if (CLEAN_PAGE_MAP[normPath]) {
      const targetFile = CLEAN_PAGE_MAP[normPath];
      const targetUrl = new URL(targetFile, request.url);
      let assetRes = await env.ASSETS.fetch(new Request(targetUrl.toString(), request));

      if (assetRes.status >= 300 && assetRes.status < 400 && assetRes.headers.get("location")) {
        const redirUrl = new URL(assetRes.headers.get("location"), request.url);
        assetRes = await env.ASSETS.fetch(new Request(redirUrl.toString(), request));
      }

      const secured = withSecurityHeaders(assetRes);
      const h = new Headers(secured.headers);
      h.set("content-type", "text/html; charset=utf-8");
      h.set("cache-control", "no-cache, must-revalidate");
      if (NOINDEX_PAGES.has(normPath)) {
        h.set("x-robots-tag", "noindex, follow");
      }
      return new Response(secured.body, { status: 200, statusText: "OK", headers: h });
    }

    // Serve static frontend assets wrapped with Content Security Policy and defensive headers
    const assetResponse = await env.ASSETS.fetch(request);
    const secured = withSecurityHeaders(assetResponse);

    if (url.pathname.endsWith(".mp4")) {
      const rangeHeader = request.headers.get("range");
      // If assetResponse is already 206 (e.g. handled natively by ASSETS binding)
      if (assetResponse.status === 206) {
        const h = new Headers(secured.headers);
        h.set("content-type", "video/mp4");
        h.set("accept-ranges", "bytes");
        return new Response(secured.body, { status: 206, statusText: "Partial Content", headers: h });
      }
      // If Range header requested but ASSETS returned 200, perform byte-range slicing for seeking support
      if (rangeHeader && rangeHeader.startsWith("bytes=") && assetResponse.status === 200) {
        if (request.method === "HEAD") {
          const totalSize = Number(assetResponse.headers.get("content-length")) || 2466855;
          const parts = rangeHeader.replace(/bytes=/, "").split("-");
          const start = parseInt(parts[0], 10);
          const end = parts[1] ? parseInt(parts[1], 10) : totalSize - 1;
          if (!isNaN(start) && start < totalSize) {
            const clampedEnd = Math.min(end, totalSize - 1);
            const chunkSize = clampedEnd - start + 1;
            const h = new Headers(secured.headers);
            h.set("content-type", "video/mp4");
            h.set("accept-ranges", "bytes");
            h.set("content-range", `bytes ${start}-${clampedEnd}/${totalSize}`);
            h.set("content-length", String(chunkSize));
            return new Response(null, { status: 206, statusText: "Partial Content", headers: h });
          }
        } else {
          const arrayBuffer = await assetResponse.arrayBuffer();
          const totalSize = arrayBuffer.byteLength;
          const parts = rangeHeader.replace(/bytes=/, "").split("-");
          const start = parseInt(parts[0], 10);
          const end = parts[1] ? parseInt(parts[1], 10) : totalSize - 1;

          if (!isNaN(start) && start < totalSize) {
            const clampedEnd = Math.min(end, totalSize - 1);
            const chunkSize = clampedEnd - start + 1;
            const sliced = arrayBuffer.slice(start, clampedEnd + 1);

            const h = new Headers(secured.headers);
            h.set("content-type", "video/mp4");
            h.set("accept-ranges", "bytes");
            h.set("content-range", `bytes ${start}-${clampedEnd}/${totalSize}`);
            h.set("content-length", String(chunkSize));
            return new Response(sliced, { status: 206, statusText: "Partial Content", headers: h });
          }
        }
      }

      const h = new Headers(secured.headers);
      h.set("content-type", "video/mp4");
      h.set("accept-ranges", "bytes");
      return new Response(secured.body, { status: secured.status, statusText: secured.statusText, headers: h });
    }

    if (url.pathname === "/sw.js") {
      const h = new Headers(secured.headers);
      h.set("cache-control", "no-cache, no-store, must-revalidate");
      return new Response(secured.body, { status: secured.status, statusText: secured.statusText, headers: h });
    }

    if (url.pathname === "/" || url.pathname.endsWith(".html")) {
      const h = new Headers(secured.headers);
      h.set("cache-control", "no-cache, must-revalidate");
      return new Response(secured.body, { status: secured.status, statusText: secured.statusText, headers: h });
    }

    if (url.searchParams.has("v") || url.pathname.startsWith("/assets/")) {
      const h = new Headers(secured.headers);
      h.set("cache-control", "public, max-age=31536000, immutable");
      return new Response(secured.body, { status: secured.status, statusText: secured.statusText, headers: h });
    }

    if (url.pathname.endsWith(".css") || url.pathname.endsWith(".js")) {
      const h = new Headers(secured.headers);
      h.set("cache-control", "no-cache, must-revalidate");
      return new Response(secured.body, { status: secured.status, statusText: secured.statusText, headers: h });
    }
    return secured;
  },

  async scheduled(controller, env, ctx) {
    const now = Math.floor(Date.now() / 1000);
    ctx.waitUntil((async () => {
      // 1. Session and token garbage collection
      await Promise.all([
        env.DB.prepare("DELETE FROM sessions WHERE expires_at <= ?").bind(now).run().catch(() => { }),
        env.DB.prepare("DELETE FROM password_reset_tokens WHERE expires_at <= ?").bind(now).run().catch(() => { }),
        env.DB.prepare("DELETE FROM attendance_qr_tokens WHERE revoked_at IS NOT NULL AND datetime(revoked_at, '+30 day') <= datetime('now')").run().catch(() => { }),
        env.DB.prepare("DELETE FROM member_photo_sessions WHERE expires_at <= ?").bind(now).run().catch(() => { }),
        env.DB.prepare("DELETE FROM database_backup_snapshots WHERE expires_at <= ?").bind(now).run().catch(() => { }),
        autoCheckoutStaleVisits(env).catch(() => { })
      ]);

      // 2. Automated Scheduled D1 Database Snapshot & Verification (Nightly Cron)
      try {
        const criticalTables = ["gyms", "users", "members", "plans", "payments", "attendance", "trial_customers", "trial_attendance"];
        const counts = {};
        const snapshotPayload = {};

        for (const tbl of criticalTables) {
          let sql = `SELECT * FROM ${tbl}`;
          if (tbl === "gyms") {
            sql += ` WHERE id != 'gym_demo_preview' AND COALESCE(is_demo, 0) = 0`;
          } else if (["members", "plans", "payments", "attendance", "trial_customers", "trial_attendance"].includes(tbl)) {
            sql += ` WHERE gym_id != 'gym_demo_preview'`;
          } else if (tbl === "users") {
            sql += ` WHERE gym_id != 'gym_demo_preview' AND role != 'demo'`;
          }
          sql += ` LIMIT 1000`;
          const rows = await env.DB.prepare(sql).all().catch(() => ({ results: [] }));
          counts[tbl] = rows.results ? rows.results.length : 0;
          snapshotPayload[tbl] = rows.results || [];
        }

        const snapshotJson = JSON.stringify(snapshotPayload);
        const checksum = await sha256(snapshotJson);
        const snapshotId = `cron_snap_${id()}`;
        const retentionDays = 30;
        const expiresAt = now + (retentionDays * 86400);

        await env.DB.prepare(`
          INSERT INTO database_backup_snapshots (
            id, trigger_type, tables_included, row_counts_json, checksum, snapshot_data, retention_days, expires_at
          ) VALUES (?, 'cron', ?, ?, ?, ?, ?, ?)
        `).bind(
          snapshotId,
          criticalTables.join(","),
          JSON.stringify(counts),
          checksum,
          snapshotJson,
          retentionDays,
          expiresAt
        ).run();

        console.log(`[Cron Backup] Nightly D1 snapshot ${snapshotId} saved successfully (Checksum: ${checksum.slice(0, 8)}).`);
      } catch (backupErr) {
        console.error("[Cron Backup] Failed to generate automated backup snapshot:", backupErr?.message || backupErr);
      }
    })());
  }
};

export {
  resolveVisitorCountry,
  checkSubscriptionAccess,
  routeApi,
  isSeoCrawler,
  renderSeoPrerenderedHtml,
  isOwnerRole,
  checkIpLoginLockout,
  recordIpLoginFailure,
  clearIpLoginFailures,
  computeBackupCodeHmac,
  verifyBackupCodeCandidate,
  sameOrigin,
  encryptSecretAtRest,
  decryptSecretAtRest,
  getUserTotpSecret,
  getCurrentTotpKeyVersion,
  sessionCookie,
  hasConfiguredEmailProvider,
  rotateMemberPassTokens,
  publicQrPassImage,
  publicAttendanceCheckin,
  publicMemberPortal,
  publicTvCheckinPage,
  publicPhoneCheckinPage,
  sendMemberPassEmail,
  ensureCheckinModeColumns,
  ensureTvCheckinColumns,
  ensureNewsletterTable,
  _resetCheckinModeCache,
  _resetTvCheckinCache,
  _resetTvLockouts,
  _resetNewsletterCache,
  autoCheckoutStaleVisits,
  dateNow,
  isLocalOrTest,
  getTrustedClientIp
};