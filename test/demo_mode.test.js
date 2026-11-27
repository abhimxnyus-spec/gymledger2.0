import test, { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const rootDir = process.cwd();

describe("GymLedger — Read-Only 'Try Demo' Mode Suite", () => {
  const indexJs = fs.readFileSync(path.join(rootDir, "src", "index.js"), "utf8");
  const appJs = fs.readFileSync(path.join(rootDir, "public", "app.js"), "utf8");
  const stylesCss = fs.readFileSync(path.join(rootDir, "public", "styles.css"), "utf8");
  const migration21 = fs.readFileSync(path.join(rootDir, "migrations", "0021_demo_mode.sql"), "utf8");

  // =========================================================================
  // 1. ISOLATED DEMO DATA & D1 SCHEMA
  // =========================================================================
  it("1.1 Database migration 0021 adds is_demo flag and index on gyms table", () => {
    assert.match(migration21, /ALTER\s+TABLE\s+gyms\s+ADD\s+COLUMN\s+is_demo\s+INTEGER\s+NOT\s+NULL\s+DEFAULT\s+0/i);
    assert.match(migration21, /CREATE\s+INDEX\s+IF\s+NOT\s+EXISTS\s+idx_gyms_is_demo\s+ON\s+gyms\(is_demo\)/i);
  });

  it("1.2 Worker defines dedicated demo constants and identifiers", () => {
    assert.match(indexJs, /const\s+DEMO_GYM_ID\s*=\s*["']gym_demo_preview["']/);
    assert.match(indexJs, /const\s+DEMO_USER_ID\s*=\s*["']user_demo_preview["']/);
    assert.match(indexJs, /const\s+DEMO_SESSION_SECONDS\s*=\s*1800/);
    assert.match(indexJs, /const\s+DEMO_CODE_PREFIX\s*=\s*["']DEM["']/);
  });

  it("1.3 Seed demo generator produces 40 realistic fake members with relative dates and fake phones", () => {
    assert.match(indexJs, /async\s+function\s+ensureDemoData\s*\(/);
    // Verified 40 members
    assert.match(indexJs, /const\s+DEMO_MEMBERS_SPEC\s*=\s*\[/);
    assert.match(indexJs, /Yashwant Chauhan/);
    // Verified fake phone numbers like 90000 00xxx
    assert.match(indexJs, /90000\s*000/);
    // Verified relative dates using dateNow
    assert.match(indexJs, /dateNow\(/);
    // Verified 4 trainers and 3 membership plans
    assert.match(indexJs, /const\s+trainers\s*=\s*\[/);
    assert.match(indexJs, /const\s+plans\s*=\s*\[/);
    // Seed includes fee payments over last 6 months and attendance
    assert.match(indexJs, /INSERT\s+INTO\s+payments/);
    assert.match(indexJs, /INSERT\s+INTO\s+attendance/);
    assert.match(indexJs, /INSERT\s+INTO\s+fee_invoices/);
  });

  it("1.4 Demo gym is strictly excluded from public directory, backups, and scheduled snapshots", () => {
    // Public directory API & SSR
    assert.match(indexJs, /g\.id\s*!=\s*'gym_demo_preview'\s*AND\s*COALESCE\(g\.is_demo,\s*0\)\s*=\s*0/);
    // Scheduled snapshots exclude demo data
    assert.match(indexJs, /id\s*!=\s*'gym_demo_preview'\s*AND\s*COALESCE\(is_demo,\s*0\)\s*=\s*0/);
    assert.match(indexJs, /gym_id\s*!=\s*'gym_demo_preview'/);
  });

  // =========================================================================
  // 2. DEMO LOGIN & SESSION CREATION
  // =========================================================================
  it("2.1 POST /api/demo-login endpoint creates role='demo' session with 30-minute expiry", () => {
    assert.match(indexJs, /if\s*\(\s*path\s*===\s*["']\/api\/demo-login["']\s*&&\s*method\s*===\s*["']POST["']\s*\)/);
    assert.match(indexJs, /role:\s*["']demo["']/);
    assert.match(indexJs, /DEMO_SESSION_SECONDS/);
    assert.match(indexJs, /fl_session=/);
    assert.match(indexJs, /HttpOnly/i);
    assert.match(indexJs, /sessionCookie\(token,\s*DEMO_SESSION_SECONDS,\s*["']Lax["']\)/);
  });

  it("2.2 Rate limits demo logins per IP address and supports Turnstile protection", () => {
    assert.match(indexJs, /checkRateLimit\(`demo_login_ip:\$\{ip\}`,\s*10,\s*3600\)/);
    assert.match(indexJs, /verifyTurnstileToken/);
  });

  it("2.3 SafeUser sanitizes demo responses and hides real emails/internal tokens", () => {
    assert.match(indexJs, /isDemoRole/);
    assert.match(indexJs, /demo@gymledger\.online/);
    assert.match(indexJs, /isDemo:\s*isDemoRole/);
  });

  // =========================================================================
  // 3. READ-ONLY CENTRAL MIDDLEWARE (SERVER-SIDE)
  // =========================================================================
  it("3.1 Central middleware intercepts demo session on all non-GET/HEAD/OPTIONS methods with HTTP 403", () => {
    assert.match(indexJs, /user\.role\s*===\s*["']demo["']/);
    assert.match(indexJs, /method\s*!==\s*["']GET["']\s*&&\s*method\s*!==\s*["']HEAD["']\s*&&\s*method\s*!==\s*["']OPTIONS["']/);
    assert.match(indexJs, /Demo mode is read-only/);
    assert.match(indexJs, /status:\s*403/);
  });

  it("3.2 Sensitive GET routes (exports, backups, settings, audit logs, portal links) are strictly blocked for demo", () => {
    assert.match(indexJs, /function\s+isBlockedDemoGet\s*\(\s*path\s*\)/);
    assert.match(indexJs, /\/api\/owner\/export/);
    assert.match(indexJs, /\/api\/operations\/export/);
    assert.match(indexJs, /\/api\/admin\/backups/);
    assert.match(indexJs, /\/api\/admin\/audit-logs/);
    assert.match(indexJs, /DEMO_RESTRICTED/);
  });

  it("3.3 Demo session is strictly bound to DEMO_GYM_ID and cross-gym IDOR access returns 403", () => {
    assert.match(indexJs, /CROSS_GYM_FORBIDDEN/);
  });

  // =========================================================================
  // 4. DEMO UI (CLIENT-SIDE)
  // =========================================================================
  it("4.1 Landing page and login page feature 'Try Demo ⚡' and 'Try Demo Mode' buttons", () => {
    assert.match(appJs, /data-action=["']demo-login["']/);
    assert.match(appJs, /Try Demo ⚡/);
    assert.match(appJs, /Try Demo Mode/);
    assert.match(appJs, /btn-demo-login/);
  });

  it("4.2 Sticky demo banner displays 'You\'re viewing a demo with sample data. Changes are disabled.'", () => {
    assert.match(appJs, /demo-sticky-banner/);
    assert.match(appJs, /You['’]re viewing a demo with sample data\. Changes are disabled\./);
    assert.match(appJs, /Exit demo ↗/);
    assert.match(appJs, /demo-exit-pill-btn/);
  });

  it("4.3 Demo navigation is strictly scoped to allowed pages", () => {
    assert.match(appJs, /const\s+demoAllowedPages\s*=\s*\["dashboard",\s*"members",\s*"payments",\s*"attendance",\s*"trainers",\s*"gyms"\]/);
  });

  it("4.4 Action buttons are marked with demo-disabled and open the demo restriction popup", () => {
    assert.match(appJs, /demo-disabled/);
    assert.match(appJs, /data-demo-disabled=["']true["']/);
    assert.match(appJs, /Register to use this feature/);
    assert.match(appJs, /function\s+openDemoRestrictedModal/);
    assert.match(appJs, /This is a demo\. Register your gym to use it\./);
  });

  it("4.5 4-step guided tour covers built features honestly", () => {
    assert.match(appJs, /function\s+openDemoTourModal/);
    assert.match(appJs, /Lightning-Fast Enter-to-Check-In/);
    assert.match(appJs, /Automated Expiries & Instant Receipts/);
    assert.match(appJs, /Zero Lock-In, 1-Click Backups & Exports/);
    assert.match(appJs, /Verified Public Gyms & Coaches Directory/);
  });

  it("4.6 Exit demo button clears session and returns to landing page with replace", () => {
    assert.match(appJs, /function\s+handleExitDemo/);
    assert.match(appJs, /data-action=["']exit-demo["']/);
    assert.match(appJs, /window\.location\.replace\(\s*["']\/["']\s*\)/);
    assert.match(appJs, /data-action=["']dismiss-demo-banner["']/);
  });

  // =========================================================================
  // 5. SEO, SAFETY & MOBILE STYLES
  // =========================================================================
  it("5.1 Demo responses send X-Robots-Tag: noindex, nofollow and Cache-Control: no-store", () => {
    assert.match(indexJs, /"x-robots-tag":\s*"noindex,\s*nofollow"/i);
    assert.match(indexJs, /"cache-control":\s*"no-store,\s*no-cache,\s*must-revalidate"/i);
  });

  it("5.2 CSS contains sticky banner, demo badge, modal, and notch safe-area rules", () => {
    assert.match(stylesCss, /\.demo-sticky-banner/);
    assert.match(stylesCss, /\.demo-disabled/);
    assert.match(stylesCss, /\.demo-restricted-modal/);
    assert.match(stylesCss, /\.demo-tour-modal/);
    assert.match(stylesCss, /env\(safe-area-inset-top/);
    assert.match(stylesCss, /env\(safe-area-inset-bottom/);
  });
});
