import test, { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

describe("GymLedger — Removal of 5 Marketing Text Elements & Related CSS", () => {
  const rootDir = process.cwd();
  const appJsPath = path.join(rootDir, "public", "app.js");
  const stylesCssPath = path.join(rootDir, "public", "styles.css");
  const indexHtmlPath = path.join(rootDir, "public", "index.html");

  const appJs = fs.readFileSync(appJsPath, "utf-8");
  const stylesCss = fs.readFileSync(stylesCssPath, "utf-8");
  const indexHtml = fs.readFileSync(indexHtmlPath, "utf-8");

  it("1. 'MEMBER SELF-SERVICE PORTAL' and its wrapper are completely removed", () => {
    assert.doesNotMatch(appJs, /MEMBER SELF-SERVICE PORTAL/i, "Must not contain 'MEMBER SELF-SERVICE PORTAL'");
    assert.doesNotMatch(indexHtml, /MEMBER SELF-SERVICE PORTAL/i, "index.html must not contain 'MEMBER SELF-SERVICE PORTAL'");
    // Ensure membership section header directly starts with h2
    assert.match(appJs, /<div class="membership-check-header">\s*<h2>Check Your Membership<\/h2>/);
  });

  it("2. 'DISCOVER LOCAL WORKSPACES' and its wrapper are completely removed", () => {
    assert.doesNotMatch(appJs, /DISCOVER LOCAL WORKSPACES/i, "Must not contain 'DISCOVER LOCAL WORKSPACES'");
    assert.doesNotMatch(indexHtml, /DISCOVER LOCAL WORKSPACES/i, "index.html must not contain 'DISCOVER LOCAL WORKSPACES'");
    // Ensure find gyms section header directly starts with h2
    assert.match(appJs, /<div class="find-gyms-header">\s*<h2>Find Gyms Near Me<\/h2>/);
  });

  it("3 & 4. 'LIVE APP' badge and 'YOUR GYM, ORGANISED · SMART MANAGEMENT' are completely removed", () => {
    assert.doesNotMatch(appJs, /Live App/i, "Must not contain 'Live App' badge");
    assert.doesNotMatch(appJs, /hero-live-badge/, "Must not contain hero-live-badge class");
    assert.doesNotMatch(appJs, /YOUR GYM, ORGANISED/i, "Must not contain 'YOUR GYM, ORGANISED'");
    assert.doesNotMatch(appJs, /SMART MANAGEMENT/i, "Must not contain 'SMART MANAGEMENT'");
    // Ensure hero content directly starts with h1
    assert.match(appJs, /<div class="hero-content">\s*<h1>Run Your Gym\.<br><em>Not Your Paperwork\.<\/em><\/h1>/);
  });

  it("5. 'Gym owners run their members, attendance and payments on GymLedger.' is completely removed", () => {
    assert.doesNotMatch(appJs, /Gym owners run their members/i, "Must not contain lead paragraph in app.js");
    // Ensure trusted by section transitions from tag directly to marquee
    assert.match(appJs, /<section class="trusted" aria-label="Trusted by gyms">\s*<span class="tag"><span class="dot"><\/span>Trusted by<\/span>\s*<div class="marquee">/);
  });

  it("6. Unused CSS rules and keyframes are cleaned up from styles.css", () => {
    assert.doesNotMatch(stylesCss, /\.hero-live-badge/, "Unused .hero-live-badge CSS must be removed");
    assert.doesNotMatch(stylesCss, /badge-pulse/, "Unused badge-pulse keyframes must be removed");
    assert.doesNotMatch(stylesCss, /\.trusted\s+\.lead/, "Unused .trusted .lead CSS must be removed");
  });

  it("7. Heading margins in styles.css are balanced after eyebrow removals", () => {
    // Check balanced spacing for .hero h1, .membership-check-header h2, and .find-gyms-header h2
    assert.match(stylesCss, /\.membership-check-header h2\{[^}]*margin:0 0 10px;/);
    assert.match(stylesCss, /\.find-gyms-header h2\{[^}]*margin:0 0 10px;/);
    assert.match(stylesCss, /\.hero h1\s*\{[^}]*margin:\s*0 0 18px;/);
    assert.match(stylesCss, /\.trusted \.marquee\s*\{[^}]*margin-top:\s*28px;/);
  });
});
