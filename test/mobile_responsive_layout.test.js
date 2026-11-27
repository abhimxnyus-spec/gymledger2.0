import test, { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.resolve(__dirname, "..", "public");

describe("GymLedger — Mobile Responsive Layout Verification Suite", () => {
  const indexHtml = fs.readFileSync(path.join(publicDir, "index.html"), "utf-8");
  const stylesCss = fs.readFileSync(path.join(publicDir, "styles.css"), "utf-8");
  const appJs = fs.readFileSync(path.join(publicDir, "app.js"), "utf-8");

  it("1. Viewport Meta tag includes viewport-fit=cover for iPhone safe areas", () => {
    assert.match(
      indexHtml,
      /<meta\s+name=["']viewport["']\s+content=["'][^"']*viewport-fit=cover[^"']*["']/i,
      "index.html must include viewport-fit=cover in its viewport meta tag"
    );
  });

  it("2. Member ID badge and mono-code prevent character breaking across lines", () => {
    assert.match(
      stylesCss,
      /\.member-id-badge\s*\{[^}]*white-space:\s*nowrap/i,
      ".member-id-badge must have white-space: nowrap"
    );
    assert.match(
      stylesCss,
      /\.member-id-badge\s*\{[^}]*word-break:\s*keep-all/i,
      ".member-id-badge must have word-break: keep-all"
    );
    assert.match(
      stylesCss,
      /\.mono-code\s*\{[^}]*white-space:\s*nowrap/i,
      ".mono-code must have white-space: nowrap"
    );
  });

  it("3. Attendance section in app.js has responsive input row and actions layout", () => {
    assert.ok(appJs.includes('class="attendance-hero-panel"'), "Should contain .attendance-hero-panel");
    assert.ok(appJs.includes('class="attendance-input-row"'), "Should contain .attendance-input-row");
    assert.ok(appJs.includes('id="attendance-member-input"'), "Should contain #attendance-member-input");
    assert.ok(appJs.includes('id="attendance-submit-btn"'), "Should contain #attendance-submit-btn");
    assert.ok(appJs.includes('id="attendance-checkout-btn"'), "Should contain #attendance-checkout-btn");
  });

  it("4. Check-in success banner in app.js uses structured main and stats containers", () => {
    assert.ok(appJs.includes('class="checkin-success-main"'), "Should contain .checkin-success-main container");
    assert.ok(appJs.includes('class="checkin-success-stats"'), "Should contain .checkin-success-stats container");
    assert.ok(appJs.includes('class="checkin-success-heading"'), "Should contain .checkin-success-heading");
    assert.ok(appJs.includes('class="checkin-success-member"'), "Should contain .checkin-success-member");
  });

  it("5. CSS contains responsive stack rules for checkin-card and actions on mobile viewports", () => {
    assert.match(
      stylesCss,
      /@media\s*\(\s*max-width:\s*768px\s*\)[\s\S]*?\.checkin-card\s*\{[^}]*flex-direction:\s*column/i,
      ".checkin-card must stack vertically (flex-direction: column) on mobile"
    );
    assert.match(
      stylesCss,
      /@media\s*\(\s*max-width:\s*768px\s*\)[\s\S]*?\.checkin-actions\s*\{[^}]*flex-wrap:\s*wrap/i,
      ".checkin-actions must allow wrapping on mobile"
    );
    assert.match(
      stylesCss,
      /@media\s*\(\s*max-width:\s*768px\s*\)[\s\S]*?\.checkin-success-banner\s*\{[^}]*flex-direction:\s*column/i,
      ".checkin-success-banner must stack vertically on mobile"
    );
  });

  it("6. Search bar input on mobile has adequate right padding to prevent collision with clear button", () => {
    // Check quick checkin search input padding in mobile query
    assert.match(
      stylesCss,
      /@media\s*\(\s*max-width:\s*768px\s*\)[\s\S]*?\.quick-checkin-input\s*\{[^}]*padding:\s*13px\s+46px/i,
      ".quick-checkin-input must have at least 46px right padding on mobile to clear the close button"
    );
  });

  it("7. Ultra-narrow viewport (320px–350px) allows full-width button wrapping without overflow", () => {
    assert.match(
      stylesCss,
      /@media\s*\(\s*max-width:\s*350px\s*\)[\s\S]*?\.checkin-actions\s+\.btn[^}]*flex:\s*1\s+1\s+100%/i,
      "Ultra-narrow viewport must allow buttons to take 100% width cleanly"
    );
  });

  it("8. Desktop layout preservation: checkin-card base is flex row with spaced actions", () => {
    assert.match(
      stylesCss,
      /\.checkin-card\s*\{[^}]*justify-content:\s*space-between/i,
      "Desktop checkin-card must preserve space-between layout"
    );
    assert.match(
      stylesCss,
      /\.checkin-success-banner\s*\{[^}]*justify-content:\s*space-between/i,
      "Desktop checkin-success-banner must preserve space-between layout"
    );
  });

  it("9. iOS Safari mobile nav drawer scroll isolation, 100dvh, safe areas, and body lock", () => {
    // Body scroll lock in app.js
    assert.match(appJs, /function lockBodyScroll\(\)/);
    assert.match(appJs, /function unlockBodyScroll\(\)/);
    assert.match(appJs, /document\.body\.style\.position\s*=\s*["']fixed["']/);
    assert.match(appJs, /document\.body\.classList\.add\(["']mobile-drawer-open["']\)/);
    assert.match(appJs, /window\.addEventListener\(["']pagehide["'],\s*unlockBodyScroll\)/);
    assert.match(appJs, /window\.addEventListener\(["']beforeunload["'],\s*unlockBodyScroll\)/);
    assert.match(appJs, /window\.addEventListener\(["']popstate["'],\s*closeMobileNav\)/);

    // CSS drawer styles for 100dvh, overscroll-behavior, safe areas, and body lock
    assert.match(stylesCss, /\.mobile-nav-drawer\s*\{[^}]*height:\s*100dvh/i);
    assert.match(stylesCss, /\.mobile-nav-drawer\s*\{[^}]*overscroll-behavior:\s*contain/i);
    assert.match(stylesCss, /\.mobile-nav-drawer\s*\{[^}]*env\(safe-area-inset-top/i);
    assert.match(stylesCss, /\.mobile-nav-drawer\s*\{[^}]*env\(safe-area-inset-bottom/i);
    assert.match(stylesCss, /\.mobile-drawer-footer\s*\{[^}]*env\(safe-area-inset-bottom/i);
    assert.match(stylesCss, /body\.mobile-drawer-open\s*\{[^}]*position:\s*fixed/i);
    assert.match(stylesCss, /\.mobile-nav-backdrop\s*\{[^}]*overscroll-behavior:\s*contain/i);
  });
});

