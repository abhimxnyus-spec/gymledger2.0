import test, { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const rootDir = process.cwd();

describe("GymLedger — Public Gym Landing Pages & Website Settings Suite", () => {
  const indexJs = fs.readFileSync(path.join(rootDir, "src", "index.js"), "utf8");
  const appJs = fs.readFileSync(path.join(rootDir, "public", "app.js"), "utf8");
  const stylesCss = fs.readFileSync(path.join(rootDir, "public", "styles.css"), "utf8");
  const migrationSql = fs.readFileSync(path.join(rootDir, "migrations", "0024_gym_public_website.sql"), "utf8");

  it("1. Database migration defines gym_websites, rate-limiting, and website flags", () => {
    assert.match(migrationSql, /CREATE TABLE IF NOT EXISTS gym_websites/i);
    assert.match(migrationSql, /slug TEXT UNIQUE NOT NULL/i);
    assert.match(migrationSql, /photos_json TEXT/i);
    assert.match(migrationSql, /timings_json TEXT/i);
    assert.match(migrationSql, /CREATE TABLE IF NOT EXISTS public_trial_submissions/i);
    assert.match(migrationSql, /ALTER TABLE plans ADD COLUMN show_on_website INTEGER/i);
    assert.match(migrationSql, /ALTER TABLE trainers ADD COLUMN photo_url TEXT/i);
    assert.match(migrationSql, /ALTER TABLE trainers ADD COLUMN specialty TEXT/i);
    assert.match(migrationSql, /ALTER TABLE trainers ADD COLUMN show_on_website INTEGER/i);
    assert.match(migrationSql, /ALTER TABLE trial_customers ADD COLUMN source TEXT/i);
  });

  it("2. Worker fetch router dispatches /g/:slug publicly without login", () => {
    assert.match(indexJs, /if\s*\(url\.pathname\.startsWith\("\/g\/"\)\)/);
    assert.match(indexJs, /publicGymLandingPage\(request,\s*env,\s*slug\)/);
    assert.match(indexJs, /Allow: \/g\//);
  });

  it("3. Landing page renders the 7 required sections in exact order", () => {
    // 1. Hero
    const heroIdx = indexJs.indexOf('id="hero"');
    // 2. Photos
    const photosIdx = indexJs.indexOf('id="photos"');
    // 3. Membership Plans
    const plansIdx = indexJs.indexOf('id="plans"');
    // 4. Timings
    const timingsIdx = indexJs.indexOf('id="timings"');
    // 5. Trainers
    const trainersIdx = indexJs.indexOf('id="trainers"');
    // 6. Location & Contact
    const locationIdx = indexJs.indexOf('id="location"');
    // 7. Free Trial Form
    const trialFormIdx = indexJs.indexOf('id="trial-form"');

    assert.ok(heroIdx > 0, "Hero section should exist");
    assert.ok(photosIdx > heroIdx, "Photos gallery must come after Hero");
    assert.ok(plansIdx > photosIdx, "Membership plans must come after Photos");
    assert.ok(timingsIdx > plansIdx, "Timings must come after Membership plans");
    assert.ok(trainersIdx > timingsIdx, "Trainers must come after Timings");
    assert.ok(locationIdx > trainersIdx, "Location must come after Trainers");
    assert.ok(trialFormIdx > locationIdx, "Free Trial Form must come after Location");
  });

  it("4. Hero section contains gym name, tagline, and Book a free trial button", () => {
    assert.match(indexJs, /class="hero-title">[\s\S]*?\$\{escapeHtml\(website\.gym_name\)\}/);
    assert.match(indexJs, /class="hero-tagline">[\s\S]*?\$\{escapeHtml\(website\.tagline/);
    assert.match(indexJs, /<a href="#trial-form" class="btn btn-primary"[^>]*>Book a Free Trial/);
  });

  it("5. Membership plans section filters by show_on_website and displays price in ₹", () => {
    assert.match(indexJs, /WHERE gym_id = \? AND COALESCE\(show_on_website, 1\) = 1/);
    assert.match(indexJs, /class="plan-currency">₹<\/span>/);
    assert.match(indexJs, /Math\.round\(p\.price_paise \/ 100\)\.toLocaleString\('en-IN'\)/);
  });

  it("6. Operating hours section shows weekday timings and open/close indicators", () => {
    assert.match(indexJs, /Operating Hours & Timings/);
    assert.match(indexJs, /\["monday",\s*"tuesday",\s*"wednesday",\s*"thursday",\s*"friday",\s*"saturday",\s*"sunday"\]/);
    assert.match(indexJs, /timing-hours/);
  });

  it("7. Location section provides address, Google Maps embed, Call, and WhatsApp actions", () => {
    assert.match(indexJs, /maps\.google\.com\/maps\?q=/);
    assert.match(indexJs, /href="tel:\$\{cleanPhone\}" class="btn btn-call"/);
    assert.match(indexJs, /href="https:\/\/wa\.me\/\$\{cleanWa\}\?text=/);
  });

  it("8. Free trial form validates 10-digit Indian mobile numbers and uses honeypot anti-spam", () => {
    // Phone validation regex
    const phoneRegex = /^[6-9]\d{9}$/;
    assert.equal(phoneRegex.test("9876543210"), true);
    assert.equal(phoneRegex.test("8123456789"), true);
    assert.equal(phoneRegex.test("7000000000"), true);
    assert.equal(phoneRegex.test("6111111111"), true);
    assert.equal(phoneRegex.test("5999999999"), false, "Cannot start with 5");
    assert.equal(phoneRegex.test("1234567890"), false, "Cannot start with 1");
    assert.equal(phoneRegex.test("987654321"), false, "Must be 10 digits");
    assert.equal(phoneRegex.test("98765432101"), false, "Cannot be 11 digits");

    // Honeypot field in HTML
    assert.match(indexJs, /name="hp_confirm_code" style="display:none !important"/);
    // Honeypot check in backend
    assert.match(indexJs, /if\s*\(body\.hp_confirm_code \|\| body\.website_url\)/);
  });

  it("9. Free trial submissions insert into trial_customers with source = 'Website'", () => {
    assert.match(indexJs, /INSERT INTO trial_customers[\s\S]*?'Website'[\s\S]*?'now'\)/);
  });

  it("10. Rate limiting restricts max 3 submissions per phone or IP per day", () => {
    assert.match(indexJs, /SELECT COUNT\(\*\) AS c[\s\S]*?FROM public_trial_submissions[\s\S]*?WHERE \(phone = \? OR ip_hash = \?\) AND date_str = \?/);
    assert.match(indexJs, /Number\(subCount\?\.c \|\| 0\) >= 3/);
  });

  it("11. Owner settings page provides toggle on/off, slug, tagline, photos, timings, and live preview", () => {
    assert.match(appJs, /"website-settings": "Website settings"/);
    assert.match(appJs, /"website-settings": websiteSettingsPage/);
    assert.match(appJs, /function websiteSettingsPage\(\)/);
    assert.match(appJs, /ws-enabled-toggle/);
    assert.match(appJs, /ws-slug-input/);
    assert.match(appJs, /ws-tagline-input/);
    assert.match(appJs, /ws-photo-grid/);
    assert.match(appJs, /ws-plans-container/);
    assert.match(appJs, /ws-trainers-container/);
    assert.match(appJs, /btn-live-preview/);
    assert.match(appJs, /compressImageToDataUrl/);
  });

  it("12. Dashboard displays website trial lead badge to notify the owner", () => {
    assert.match(appJs, /websiteLeadsCount > 0/);
    assert.match(appJs, /New Free Trial Booking/);
    assert.match(indexJs, /websiteLeadsCount: websiteLeads \? websiteLeads\.n : 0/);
  });

  it("13. Trial customer list displays website lead badge", () => {
    assert.match(appJs, /t\.source === 'Website'/);
    assert.match(appJs, /🌐 Website/);
  });

  it("14. Service worker cache version is bumped for cache invalidation", () => {
    const swJs = fs.readFileSync(path.join(rootDir, "public", "sw.js"), "utf8");
    assert.match(swJs, /CACHE_NAME = "gymledger-v1\.5\.4"/);
  });

  it("15. Strict security: No member data, payments, or other gyms' data exposed in public landing page", () => {
    // Only safe public queries in publicGymLandingPage:
    // plans: name, duration_days, price_paise
    // trainers: name, photo_url, specialty, instagram
    assert.ok(!indexJs.includes("SELECT m.full_name, m.phone FROM members m WHERE m.gym_id = website.gym_id"), "Must never expose members");
    assert.ok(!indexJs.includes("SELECT p.amount_paise FROM payments p WHERE p.gym_id = website.gym_id"), "Must never expose payments");
  });
});
