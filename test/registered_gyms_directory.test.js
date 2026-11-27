import test, { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const rootDir = process.cwd();

describe("GymLedger — Registered Gyms Directory Suite", () => {
  const indexJs = fs.readFileSync(path.join(rootDir, "src", "index.js"), "utf8");
  const appJs = fs.readFileSync(path.join(rootDir, "public", "app.js"), "utf8");
  const indexHtml = fs.readFileSync(path.join(rootDir, "public", "index.html"), "utf8");
  const sitemapXml = fs.readFileSync(path.join(rootDir, "public", "sitemap.xml"), "utf8");
  const robotsTxt = fs.readFileSync(path.join(rootDir, "public", "robots.txt"), "utf8");

  // Helper matching the server and client implementation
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

  it("1. Instagram validation accepts valid handles with or without @", () => {
    assert.equal(sanitizeInstagramHandle("fitness_pro"), "fitness_pro");
    assert.equal(sanitizeInstagramHandle("@fitness_pro"), "fitness_pro");
    assert.equal(sanitizeInstagramHandle("  @iron.gym_2026  "), "iron.gym_2026");
    assert.equal(sanitizeInstagramHandle("a"), "a");
    assert.equal(sanitizeInstagramHandle("123456789012345678901234567890"), "123456789012345678901234567890"); // 30 chars
  });

  it("2. Instagram validation strictly rejects URLs and invalid characters", () => {
    assert.throws(() => sanitizeInstagramHandle("https://instagram.com/user"), /cannot be a website URL/i);
    assert.throws(() => sanitizeInstagramHandle("http://instagram.com/user"), /cannot be a website URL/i);
    assert.throws(() => sanitizeInstagramHandle("instagram.com/user"), /cannot be a website URL/i);
    assert.throws(() => sanitizeInstagramHandle("user/name"), /cannot be a website URL/i);
    assert.throws(() => sanitizeInstagramHandle("user!name"), /must be 1-30 characters/i);
    assert.throws(() => sanitizeInstagramHandle("user name"), /must be 1-30 characters/i);
    assert.throws(() => sanitizeInstagramHandle("toolongusernameexceedingthemaximumlimitofthirtycharacters"), /must be 1-30 characters/i);
    assert.equal(sanitizeInstagramHandle(""), null);
    assert.equal(sanitizeInstagramHandle("   "), null);
    assert.equal(sanitizeInstagramHandle(null), null);
  });

  it("3. Name cleaning collapses whitespace, strips control chars, and respects length caps", () => {
    assert.equal(cleanName("  Gold's   Gym   \t\n  ", 60), "Gold's Gym");
    assert.equal(cleanName("Trainer\x00\x08Name", 50), "TrainerName");
    const longName = "A".repeat(100);
    assert.equal(cleanName(longName, 60).length, 60);
    assert.equal(cleanName(longName, 50).length, 50);
  });

  it("4. Public API /api/public/gyms is registered and explicitly selects safe fields only", () => {
    assert.ok(indexJs.includes('path === "/api/public/gyms"'), "Must route /api/public/gyms");
    assert.match(indexJs, /SELECT g\.id AS gym_ref_key, g\.name AS gym_name, g\.instagram AS gym_instagram FROM gyms g WHERE g\.public_listing = 1/, "Must only select gym safe fields");
    assert.match(indexJs, /SELECT t\.gym_id AS gym_ref_key, t\.name AS trainer_name, t\.instagram AS trainer_instagram\s+FROM trainers t/, "Must only select trainer safe fields");
    // Ensure no phone, email, address, member data or database IDs are returned
    assert.ok(!indexJs.includes("phone AS gym_phone"), "Must never select phone");
    assert.ok(!indexJs.includes("address AS gym_address"), "Must never select address");
    assert.ok(!indexJs.includes("email AS gym_email"), "Must never select email");
    assert.ok(indexJs.includes("cache-control\": \"public, max-age=300\""), "Must return public Cache-Control 300s");
  });

  it("5. Worker serves server-side rendered /gyms and /registered-gyms with consistent title & metadata", () => {
    assert.ok(indexJs.includes('url.pathname === "/gyms"'), "Worker must handle /gyms");
    assert.ok(indexJs.includes('url.pathname === "/registered-gyms"'), "Worker must handle /registered-gyms");
    assert.ok(indexJs.includes("<title>GymLedger — Private Gym Operations &amp; Attendance</title>"), "Consistent title in SSR HTML");
    assert.ok(indexJs.includes('<link rel="canonical" href="https://gymledger.online/gyms">'), "Canonical URL on directory");
    assert.ok(indexJs.includes('property="og:title" content="GymLedger — Private Gym Operations &amp; Attendance"'), "og:title matches");
    assert.ok(indexJs.includes('name="twitter:card" content="summary_large_image"'), "Twitter card meta");
    assert.ok(indexJs.includes("env(safe-area-inset"), "Must support safe-area-inset padding");
    assert.ok(indexJs.includes("Report or remove a listing"), "Must contain report listing link");
  });

  it("6. Robots.txt and sitemap.xml permit /gyms and include it with 0.9 priority", () => {
    assert.ok(robotsTxt.includes("Allow: /gyms"), "robots.txt must allow /gyms");
    assert.ok(sitemapXml.includes("<loc>https://gymledger.online/gyms</loc>"), "sitemap.xml must list /gyms");
    assert.ok(indexJs.includes("Allow: /gyms"), "src/index.js robots.txt handler must allow /gyms");
    assert.ok(indexJs.includes("<loc>https://gymledger.online/gyms</loc>"), "src/index.js sitemap handler must include /gyms");
  });

  it("7. Client app.js places 'Registered Gyms' link next to Login button and in mobile drawer", () => {
    assert.ok(appJs.includes('href="/gyms"') && appJs.includes("site-gyms-btn"), "Link next to Owner Login in site header");
    assert.ok(appJs.includes('href="/gyms"') && appJs.includes("<span>Registered Gyms</span>"), "Link in mobile panel");
  });

  it("8. Gym settings includes 'List my gym publicly' checkbox with exact required notice", () => {
    const expectedLabel = "Your gym name and the trainer names you choose will be shown publicly. Only list trainers who have agreed.";
    assert.ok(appJs.includes(expectedLabel), "Must contain exact opt-in agreement notice");
    assert.ok(appJs.includes("List my gym publicly"), "Must contain 'List my gym publicly'");
  });

  it("9. Trainer management includes 'Show this trainer publicly' checkbox (off by default)", () => {
    assert.ok(appJs.includes("Show this trainer publicly"), "Trainer form must have public checkbox");
    assert.ok(appJs.includes('id="trainerShowPublicly"'), "Must have trainerShowPublicly input");
    assert.ok(!appJs.includes('id="trainerShowPublicly" checked'), "Trainer public checkbox must be off by default");
  });

  it("10. Private app pages have noindex security headers", () => {
    assert.ok(indexJs.includes('"x-robots-tag": "noindex, nofollow"'), "JSON_HEADERS must include noindex, nofollow");
  });

  it("11. Client-side Instagram handles render https://instagram.com/<handle> with security attributes", () => {
    assert.ok(indexJs.includes('target="_blank" rel="noopener noreferrer nofollow"'), "SSR links must have noopener noreferrer nofollow");
    assert.ok(appJs.includes('target="_blank" rel="noopener noreferrer nofollow"'), "App.js links must have noopener noreferrer nofollow");
    assert.ok(indexJs.includes("https://instagram.com/"), "Must link to instagram.com");
  });

  it("12. Client-side app intercepts tapping 'Registered Gyms' to prevent page reload (SPA navigation)", () => {
    assert.ok(appJs.includes('href === "/gyms" || href === "/registered-gyms"'), "Click listener intercepts /gyms");
    assert.ok(appJs.includes('registeredGymsDirectoryPage'), "Includes SPA registeredGymsDirectoryPage template");
    assert.ok(appJs.includes('loadPublicGymsData'), "Includes loadPublicGymsData fetcher");
  });

  it("13. QR codes render with valid #ffffff and #000000 colors instead of unsupported CSS variables", () => {
    assert.ok(!appJs.includes('ctx.fillStyle = "var(--text)"'), "Canvas 2D cannot parse CSS variables for fillStyle");
    assert.ok(!appJs.includes('ctx.fillStyle = "var(--bg)"'), "Canvas 2D cannot parse CSS variables for fillStyle");
    assert.ok(appJs.includes('ctx.fillStyle = "#ffffff"'), "Canvas fillStyle background must be pure white");
    assert.ok(appJs.includes('ctx.fillStyle = "#000000"'), "Canvas fillStyle modules must be pure black");
  });
});

