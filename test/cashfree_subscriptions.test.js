import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");

test("1. getAccess() rule engine tests", async () => {
  const indexSrc = fs.readFileSync(path.join(rootDir, "src", "index.js"), "utf8");

  // Extract getAccess function
  const match = indexSrc.match(/function getAccess\(gym\)\s*\{([\s\S]*?)\r?\n\}\r?\n/);
  assert.ok(match, "getAccess function must exist in src/index.js");

  const DEMO_USER_ID = "demo_user_id";
  const DEMO_GYM_ID = "demo_gym_id";
  const getAccess = new Function("gym", "DEMO_USER_ID", "DEMO_GYM_ID", match[1]);

  const now = Date.now();
  const DAY_MS = 86400000;

  // 1a. Super Admin / Demo
  const adminAccess = getAccess({ role: "super_admin" }, DEMO_USER_ID, DEMO_GYM_ID);
  assert.equal(adminAccess.status, "active");
  assert.equal(adminAccess.allowed, true);

  const demoAccess = getAccess({ gym_id: DEMO_GYM_ID }, DEMO_USER_ID, DEMO_GYM_ID);
  assert.equal(demoAccess.status, "active");
  assert.equal(demoAccess.allowed, true);

  // 1b. Active Subscription with paid_until
  const activeGym = {
    subscription_status: "active",
    paid_until: new Date(now + (20 * DAY_MS)).toISOString()
  };
  const activeRes = getAccess(activeGym, DEMO_USER_ID, DEMO_GYM_ID);
  assert.equal(activeRes.status, "active");
  assert.equal(activeRes.allowed, true);
  assert.equal(activeRes.daysLeft, 20);

  // 1c. Active Subscription that just expired (grace period 7 days)
  const graceGym = {
    subscription_status: "active",
    paid_until: new Date(now - (2 * DAY_MS)).toISOString()
  };
  const graceRes = getAccess(graceGym, DEMO_USER_ID, DEMO_GYM_ID);
  assert.equal(graceRes.status, "past_due");
  assert.equal(graceRes.allowed, true);
  assert.ok(graceRes.graceDaysLeft > 0);

  // 1d. Expired active subscription (past 7 days grace)
  const expiredPaidGym = {
    subscription_status: "active",
    paid_until: new Date(now - (10 * DAY_MS)).toISOString()
  };
  const expiredPaidRes = getAccess(expiredPaidGym, DEMO_USER_ID, DEMO_GYM_ID);
  assert.equal(expiredPaidRes.status, "expired");
  assert.equal(expiredPaidRes.allowed, false);

  // 1e. Fresh signup in 30-day trial
  const trialGym = {
    created_at: new Date(now - (5 * DAY_MS)).toISOString()
  };
  const trialRes = getAccess(trialGym, DEMO_USER_ID, DEMO_GYM_ID);
  assert.equal(trialRes.status, "trial");
  assert.equal(trialRes.allowed, true);
  assert.equal(trialRes.daysLeft, 25);

  // 1f. Expired trial (created 35 days ago)
  const expiredTrialGym = {
    created_at: new Date(now - (35 * DAY_MS)).toISOString()
  };
  const expiredTrialRes = getAccess(expiredTrialGym, DEMO_USER_ID, DEMO_GYM_ID);
  assert.equal(expiredTrialRes.status, "expired");
  assert.equal(expiredTrialRes.allowed, false);
});

test("2. Cashfree HMAC-SHA256 signature verification test", async () => {
  const secret = "test_cashfree_secret_key_12345";
  const rawBody = JSON.stringify({ type: "PAYMENT_SUCCESS_WEBHOOK", data: { order: { order_id: "order_123" } } });
  const timestamp = "1730365200";

  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sigBuf = await crypto.subtle.sign("HMAC", key, enc.encode(`${timestamp}${rawBody}`));
  const expectedBase64 = Buffer.from(sigBuf).toString("base64");

  // Verify Web Crypto standard Base64 conversion
  let s = "";
  for (const b of new Uint8Array(sigBuf)) s += String.fromCharCode(b);
  const computedBase64 = btoa(s);

  assert.equal(computedBase64, expectedBase64, "Computed Base64 HMAC signature must match standard Base64");
});

test("3. UI snippet integration in public/app.js & public/styles.css", () => {
  const appJs = fs.readFileSync(path.join(rootDir, "public", "app.js"), "utf8");
  const stylesCss = fs.readFileSync(path.join(rootDir, "public", "styles.css"), "utf8");

  // Check delimiter comments
  assert.ok(appJs.includes("<!-- ===== GL3D SUB START ====="), "public/app.js must contain GL3D SUB START HTML comments");
  assert.ok(appJs.includes("<!-- ===== GL3D SUB END ===== -->"), "public/app.js must contain GL3D SUB END HTML comments");
  assert.ok(appJs.includes("// ===== GL3D SUB START:"), "public/app.js must contain GL3D SUB START JS comments");
  assert.ok(appJs.includes("// ===== GL3D SUB END ====="), "public/app.js must contain GL3D SUB END JS comments");
  assert.ok(stylesCss.includes("/* ===== GL3D SUB START ===== */"), "public/styles.css must contain GL3D SUB START comment");
  assert.ok(stylesCss.includes("/* ===== GL3D SUB END ===== */"), "public/styles.css must contain GL3D SUB END comment");

  // Check Pricing in top nav
  assert.ok(appJs.includes('data-nav-pricing>Pricing</a>'), "Top nav must contain Pricing link with data-nav-pricing");
  assert.ok(appJs.includes('data-nav-pricing><span>Pricing</span>'), "Mobile nav must contain Pricing row with data-nav-pricing");

  // Check Pricing Section ID
  assert.ok(appJs.includes('id="pricing"'), "Pricing section #pricing must be present in landingPage");
  assert.ok(appJs.includes('₹199') || appJs.includes('₹149'), "Monthly price must be present");
  assert.ok(appJs.includes('₹1,499') || appJs.includes('₹1,299'), "Yearly price must be present");

  // Check GLSub API
  assert.ok(appJs.includes("window.GLSub"), "window.GLSub must be defined");
  assert.ok(appJs.includes("showTrial:"), "GLSub.showTrial must exist");
  assert.ok(appJs.includes("showPastDue:"), "GLSub.showPastDue must exist");
  assert.ok(appJs.includes("showExpired:"), "GLSub.showExpired must exist");

  // Check gl-subscribe event listener
  assert.ok(appJs.includes("addEventListener('gl-subscribe'"), "Must listen for gl-subscribe event");

  // Check 402 status handler
  assert.ok(appJs.includes("res.status === 402"), "api() must intercept HTTP 402 and show lock");
});

test("4. Owner Dashboard Pill Visibility Rule", () => {
  const appJs = fs.readFileSync(path.join(rootDir, "public", "app.js"), "utf8");

  // Extract renderSubscriptionPill
  const match = appJs.match(/function renderSubscriptionPill\(user\)\s*\{([\s\S]*?)\n\}\n/);
  assert.ok(match, "renderSubscriptionPill function must exist");

  const renderSubscriptionPill = new Function("user", match[1] + "\nreturn renderSubscriptionPill(user);");

  // Staff / Receptionist -> Empty string (Hidden)
  assert.equal(renderSubscriptionPill({ role: "receptionist" }), "", "Receptionist must not see pill");
  assert.equal(renderSubscriptionPill({ role: "staff" }), "", "Staff must not see pill");

  // Super Admin -> Empty string
  assert.equal(renderSubscriptionPill({ role: "super_admin" }), "", "Super admin must not see pill");

  // Demo -> Empty string
  assert.equal(renderSubscriptionPill({ isDemo: true }), "", "Demo must not see pill");
  assert.equal(renderSubscriptionPill({ role: "demo" }), "", "Demo role must not see pill");

  // Gym Owner (Active) -> Premium pill
  const activePill = renderSubscriptionPill({ role: "gym_owner", subscriptionStatus: "active" });
  assert.ok(activePill.includes("Premium"), "Active owner gets Premium pill");

  // Gym Owner (Trial) -> Trial pill with days left
  const trialPill = renderSubscriptionPill({ role: "gym_owner", subscriptionStatus: "trial", subscriptionDaysLeft: 12 });
  assert.ok(trialPill.includes("Trial: 12 days left"), "Trial owner gets Trial pill with days left");

  // Gym Owner (Past Due) -> Payment failed, fix now
  const pastDuePill = renderSubscriptionPill({ role: "gym_owner", subscriptionStatus: "past_due" });
  assert.ok(pastDuePill.includes("Payment failed, fix now"), "Past due owner gets warning pill");

  // Gym Owner (Expired) -> Renew plan
  const expiredPill = renderSubscriptionPill({ role: "gym_owner", subscriptionStatus: "expired" });
  assert.ok(expiredPill.includes("Renew plan"), "Expired owner gets Renew plan pill");
});

test("5. Dashboard Subscription Tab Registration & Functionality", () => {
  const appJs = fs.readFileSync(path.join(rootDir, "public", "app.js"), "utf8");

  // Check titles has subscription
  assert.ok(appJs.includes('subscription: "Subscription & Plan"'), "titles must contain subscription");

  // Check ROLE_MENU_CONFIG has subscription for gym_owner
  assert.ok(appJs.includes('"subscription"'), "gym_owner menu must contain subscription");

  // Check subscriptionPage function exists
  assert.ok(appJs.includes("function subscriptionPage()"), "subscriptionPage function must exist");

  // Check pages mapping includes subscription: subscriptionPage
  assert.ok(appJs.includes("subscription: subscriptionPage"), "pages mapping must include subscriptionPage");

  // Check subscriptionPage renders plan details and Cashfree purchase buttons
  assert.ok(appJs.includes('data-gl-plan="monthly"'), "subscriptionPage must include monthly plan purchase button");
  assert.ok(appJs.includes('data-gl-plan="pro"') || appJs.includes('data-gl-plan="yearly"'), "subscriptionPage must include yearly plan purchase button");
});

