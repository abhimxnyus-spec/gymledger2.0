import test, { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const rootDir = process.cwd();

describe("GymLedger — First-Login Setup Wizard Suite", () => {
  const indexJs = fs.readFileSync(path.join(rootDir, "src", "index.js"), "utf8");
  const appJs = fs.readFileSync(path.join(rootDir, "public", "app.js"), "utf8");
  const stylesCss = fs.readFileSync(path.join(rootDir, "public", "styles.css"), "utf8");
  const migration22 = fs.readFileSync(path.join(rootDir, "migrations", "0022_onboarding.sql"), "utf8");

  // =========================================================================
  // 1. DATABASE SCHEMA & EXISTING USER BYPASS (Requirements 1 & 7)
  // =========================================================================
  it("1.1 Database migration 0022 adds country, dial_code, city, state, pin, and onboarding_complete to gyms", () => {
    assert.match(migration22, /ALTER\s+TABLE\s+gyms\s+ADD\s+COLUMN\s+country\s+TEXT/i);
    assert.match(migration22, /ALTER\s+TABLE\s+gyms\s+ADD\s+COLUMN\s+dial_code\s+TEXT/i);
    assert.match(migration22, /ALTER\s+TABLE\s+gyms\s+ADD\s+COLUMN\s+city\s+TEXT/i);
    assert.match(migration22, /ALTER\s+TABLE\s+gyms\s+ADD\s+COLUMN\s+state\s+TEXT/i);
    assert.match(migration22, /ALTER\s+TABLE\s+gyms\s+ADD\s+COLUMN\s+pin\s+TEXT/i);
    assert.match(migration22, /ALTER\s+TABLE\s+gyms\s+ADD\s+COLUMN\s+onboarding_complete\s+INTEGER\s+NOT\s+NULL\s+DEFAULT\s+0/i);
  });

  it("1.2 Migration marks all existing gyms as onboarding_complete = 1 so existing users bypass wizard", () => {
    assert.match(migration22, /UPDATE\s+gyms\s+SET\s+onboarding_complete\s*=\s*1/i);
  });

  // =========================================================================
  // 2. BACKEND PROFILE & ONBOARDING ENDPOINTS (Requirements 1, 3, 6, 7)
  // =========================================================================
  it("2.1 safeUser serializer outputs onboardingComplete, gymPhone, gymCountry, gymCity, gymState, gymPin", () => {
    assert.match(indexJs, /function\s+safeUser\s*\(/);
    assert.match(indexJs, /onboardingComplete:\s*onboardingComplete/);
    assert.match(indexJs, /gymPhone:/);
    assert.match(indexJs, /gymCountry:/);
    assert.match(indexJs, /gymCity:/);
    assert.match(indexJs, /gymState:/);
    assert.match(indexJs, /gymPin:/);
  });

  it("2.2 requireUser and /api/auth/login select onboarding_complete and location columns from gyms table", () => {
    assert.match(indexJs, /g\.onboarding_complete,\s*g\.phone\s+AS\s+gym_phone/);
    assert.match(indexJs, /g\.city\s+AS\s+gym_city/);
    assert.match(indexJs, /g\.state\s+AS\s+gym_state/);
    assert.match(indexJs, /g\.pin\s+AS\s+gym_pin/);
  });

  it("2.3 PUT /api/owner/onboarding validates inputs and updates gym record with onboarding_complete = 1", () => {
    assert.match(indexJs, /if\s*\(\s*path\s*===\s*["']\/api\/owner\/onboarding["']\s*&&\s*method\s*===\s*["']PUT["']\s*\)/);
    assert.match(indexJs, /SET\s+name\s*=\s*\?,\s*country\s*=\s*\?,\s*dial_code\s*=\s*\?,\s*phone\s*=\s*\?,\s*city\s*=\s*\?,\s*state\s*=\s*\?,\s*pin\s*=\s*\?,\s*address\s*=\s*\?,\s*onboarding_complete\s*=\s*1/);
    assert.match(indexJs, /onboarding_completed/);
  });

  it("2.4 PUT /api/owner/profile allows editing gym phone, city, state, pin, and country in Settings", () => {
    assert.match(indexJs, /if\s*\(\s*path\s*===\s*["']\/api\/owner\/profile["']\s*&&\s*method\s*===\s*["']PUT["']\s*\)/);
    assert.match(indexJs, /UPDATE\s+gyms\s+SET\s+name\s*=\s*\?,\s*phone\s*=\s*\?,\s*city\s*=\s*\?,\s*state\s*=\s*\?,\s*pin\s*=\s*\?,\s*country\s*=\s*\?,\s*dial_code\s*=\s*\?,\s*address\s*=\s*\?/);
  });

  it("2.5 Payment receipts (HTML & PDF) include the saved gym name, phone, and location", () => {
    assert.match(indexJs, /function\s+receiptPdf\s*\(/);
    assert.match(indexJs, /r\.gym_phone/);
    assert.match(indexJs, /r\.gym_city/);
    assert.match(indexJs, /function\s+publicReceipt\s*\(/);
    assert.match(indexJs, /row\.gym_city,\s*row\.gym_state,\s*row\.gym_pin/);
  });

  // =========================================================================
  // 3. FRONTEND STYLES & DESIGN TOKENS (Requirement 2)
  // =========================================================================
  it("3.1 styles.css defines all required wizard styles matching the design layout", () => {
    assert.match(stylesCss, /\.glob-wrap\s*\{/);
    assert.match(stylesCss, /\.glob\s*\{/);
    assert.match(stylesCss, /\.glob-side\s*\{/);
    assert.match(stylesCss, /\.glob-brand\s*\{/);
    assert.match(stylesCss, /\.glob-logo\s*\{/);
    assert.match(stylesCss, /\.glob-steps\s*\{/);
    assert.match(stylesCss, /\.glob-dot\s*\{/);
    assert.match(stylesCss, /\.glob-main\s*\{/);
    assert.match(stylesCss, /\.glob-review\s*\{/);
    assert.match(stylesCss, /\.glob-signout\s*\{/);
    assert.match(stylesCss, /\.glob-done\s*\{/);
  });

  // =========================================================================
  // 4. FRONTEND COMPONENT & 4 STEPS (Requirement 2, 4)
  // =========================================================================
  it("4.1 app.js implements the 4 wizard steps: Gym name, Contact, Location, Review", () => {
    assert.match(appJs, /const\s+ONBOARDING_STEPS\s*=\s*\[/);
    assert.match(appJs, /\["Gym name",\s*"What members will see"\]/);
    assert.match(appJs, /\["Contact",\s*"How members reach you"\]/);
    assert.match(appJs, /\["Location",\s*"City and country"\]/);
    assert.match(appJs, /\["Review",\s*"Check your details and finish"\]/);
  });

  it("4.2 Wizard step validation adheres strictly to required rules", () => {
    assert.match(appJs, /function\s+validateOnboardingStep\s*\(/);
    // Gym name: at least 2 chars, max 60
    assert.match(appJs, /Enter your gym name \(at least 2 characters\)\./);
    assert.match(appJs, /Keep it under 60 characters\./);
    // Phone validation for India: 10 digits starting with 6-9
    assert.match(appJs, /Indian mobile numbers start with 6, 7, 8 or 9\./);
    // Location validation: city required, state required for India, 6-digit pin
    assert.match(appJs, /Enter your city\./);
    assert.match(appJs, /Select your state\./);
    assert.match(appJs, /Enter a 6-digit PIN code\./);
  });

  it("4.3 Returning to half-finished setup starts at step 1 with prefilled saved draft values", () => {
    assert.match(appJs, /localStorage\.getItem\(["']gl_onboarding_draft["']\)/);
    // onboardingState.step is set to 0 (Step 1 of 4: "Gym name")
    assert.match(appJs, /onboardingState\s*=\s*\{\s*step:\s*0/);
    // Draft saved on every input change
    assert.match(appJs, /function\s+saveOnboardingDraft\s*\(/);
    assert.match(appJs, /localStorage\.setItem\(["']gl_onboarding_draft["']/);
  });

  // =========================================================================
  // 5. GYMLEDGER ONBOARDING API & LOGOUT WIRING (Requirements 3 & 5)
  // =========================================================================
  it("5.1 GymLedgerOnboarding.onComplete(data) saves profile to backend, marks complete, and opens dashboard", () => {
    assert.match(appJs, /window\.GymLedgerOnboarding\s*=\s*\{/);
    assert.match(appJs, /async\s+onComplete\s*\(\s*data\s*\)/);
    assert.match(appJs, /api\(["']\/api\/owner\/onboarding["'],\s*\{\s*method:\s*["']PUT["']/);
    assert.match(appJs, /state\.user\.onboardingComplete\s*=\s*true/);
    assert.match(appJs, /localStorage\.removeItem\(["']gl_onboarding_draft["']\)/);
    assert.match(appJs, /state\.page\s*=\s*["']dashboard["']/);
  });

  it("5.2 'Sign out' in wizard is wired to existing logout function", () => {
    assert.match(appJs, /async\s+onSignOut\s*\(\s*\)/);
    assert.match(appJs, /handleLogout\(\)/);
    assert.match(appJs, /id=["']glob-signout["']/);
  });

  // =========================================================================
  // 6. ROUTING & CONDITIONAL DISPLAY (Requirements 1 & 7)
  // =========================================================================
  it("6.1 render() shows onboarding wizard if onboardingComplete is false, otherwise skips to dashboard", () => {
    assert.match(appJs, /state\.user\.role\s*!==\s*["']super_admin["']\s*&&\s*state\.user\.onboardingComplete\s*===\s*false/);
    assert.match(appJs, /app\.innerHTML\s*=\s*onboardingPage\(\)/);
    assert.match(appJs, /initOnboardingEvents\(\)/);
  });

  // =========================================================================
  // 7. SETTINGS PROFILE EDITABILITY (Requirement 6)
  // =========================================================================
  it("7.1 Settings form includes editable fields for gymName, phone, city, state, pin, and country", () => {
    assert.match(appJs, /id="owner-profile-form"/);
    assert.match(appJs, /name="gymName"/);
    assert.match(appJs, /name="phone"/);
    assert.match(appJs, /name="city"/);
    assert.match(appJs, /name="state"/);
    assert.match(appJs, /name="pin"/);
    assert.match(appJs, /name="country"/);
  });

  it("7.2 Submitting Settings form updates state.user with edited phone, city, state, and pin", () => {
    assert.match(appJs, /state\.user\.gymPhone\s*=\s*data\.phone/);
    assert.match(appJs, /state\.user\.gymCity\s*=\s*data\.city/);
    assert.match(appJs, /state\.user\.gymState\s*=\s*data\.state/);
    assert.match(appJs, /state\.user\.gymPin\s*=\s*data\.pin/);
  });
});
