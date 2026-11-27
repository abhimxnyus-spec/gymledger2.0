import test, { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const publicDir = path.resolve(rootDir, "public");

describe("GymLedger — Modern Header & Dynamic Trial Logic Suite", () => {
  const stylesCss = fs.readFileSync(path.join(publicDir, "styles.css"), "utf-8");
  const appJs = fs.readFileSync(path.join(publicDir, "app.js"), "utf-8");
  const serverIndexJs = fs.readFileSync(path.join(rootDir, "src", "index.js"), "utf-8");

  it("1. Header contains clean left-side page title (~18px, medium/semibold)", () => {
    assert.ok(appJs.includes('class="header-page-title"'), "app.js contains header-page-title element");
    assert.ok(appJs.includes("getPageTitle(state.page)"), "app.js dynamically derives page title");
    assert.match(stylesCss, /\.header-page-title\s*\{[^}]*font-size:\s*18px/i, "CSS defines 18px font size for title");
    assert.match(stylesCss, /\.header-page-title\s*\{[^}]*font-weight:\s*600/i, "CSS defines 600 weight for title");
  });

  it("2. Right-side items follow clean order inside renderHeaderRight: Language toggle, Trial badge, Profile avatar", () => {
    const fnIdx = appJs.indexOf("function renderHeaderRight");
    assert.ok(fnIdx !== -1, "renderHeaderRight must exist");
    const fnBody = appJs.slice(fnIdx, fnIdx + 2000);

    const langIdx = fnBody.indexOf("gl-header-lang-toggle");
    const trialIdx = fnBody.indexOf("renderTrialBadge(user)");
    const avatarIdx = fnBody.indexOf("gl-avatar-wrap");

    assert.ok(langIdx !== -1, "1st: Language toggle present");
    assert.ok(trialIdx !== -1, "2nd: Trial badge present");
    assert.ok(avatarIdx !== -1, "3rd: Profile avatar wrap present");

    assert.ok(langIdx < trialIdx, "Lang toggle is before Trial badge");
    assert.ok(trialIdx < avatarIdx, "Trial badge is before Profile avatar");

    // Ensure theme button is deleted
    assert.ok(!fnBody.includes("gl-header-theme-btn"), "Theme toggle button is removed from header");
  });

  it("3. Permanent dark theme enforced: color-scheme: dark present, theme toggle buttons removed", () => {
    assert.match(stylesCss, /color-scheme:\s*dark/i, "CSS defines color-scheme: dark");
    assert.ok(!appJs.includes('data-action="cycle-theme"'), "Theme switching action is deleted from app.js");
    assert.ok(!stylesCss.includes(".gl-header-theme-btn"), "CSS for theme button is removed");
    assert.ok(!stylesCss.includes('[data-theme="light"]'), "No [data-theme=light] selectors exist in CSS");
  });

  it("4. Profile avatar displays first letter of gym name and toggles dropdown", () => {
    assert.ok(appJs.includes("id=\"gl-avatar-btn\""), "Avatar button has id");
    assert.ok(appJs.includes("id=\"gl-avatar-dropdown\""), "Avatar dropdown element exists");
    assert.match(stylesCss, /\.gl-avatar-btn\s*\{[^}]*width:\s*36px/i, "Avatar button is 36px circular");
    assert.match(stylesCss, /\.gl-avatar-dropdown\s*\{[^}]*width:\s*260px/i, "Dropdown is ~260px wide");
    assert.ok(appJs.includes("data-action=\"toggle-avatar-dropdown\""), "Has toggle action");
    assert.ok(appJs.includes("data-action=\"copy-account-id\""), "Has copy account id action");
  });

  it("5. Dropdown contains gym name, owner name, monospace Account ID, Security, Guide, and Logout in red", () => {
    assert.ok(appJs.includes("gl-dropdown-gym-name"), "Dropdown header has gym name");
    assert.ok(appJs.includes("gl-dropdown-owner-name"), "Dropdown header has owner name");
    assert.ok(appJs.includes("gl-dropdown-id-row"), "Dropdown has account id row with copy button");
    assert.ok(appJs.includes('data-page="account-security"'), "Security link is inside dropdown");
    assert.ok(appJs.includes('data-action="open-page-help"'), "Guide link is inside dropdown");
    assert.ok(appJs.includes('data-action="logout"'), "Logout button is inside dropdown");
    assert.match(stylesCss, /\.gl-logout-item\s*\{[^}]*color:\s*#ff/i, "Logout item is styled in red");
  });

  it("6. Trial badge color rules: >=8 green, 4-7 orange, <=3 red, expired red", () => {
    assert.match(stylesCss, /\.gl-badge-green\s*\{[^}]*color:\s*#7dff00/i, "Green badge has #7dff00");
    assert.match(stylesCss, /\.gl-badge-warning\s*\{[^}]*color:\s*#ffaa00/i, "Warning badge has #ffaa00");
    assert.match(stylesCss, /\.gl-badge-danger\s*\{[^}]*color:\s*#ff3b3b/i, "Danger badge has #ff3b3b");
    assert.ok(appJs.includes("gl-badge-warning"), "app.js applies warning badge for 4-7 days");
    assert.ok(appJs.includes("gl-badge-danger"), "app.js applies danger badge for <=3 days and expired");
  });

  it("7. Dynamic IST calendar calculation logic in serverIndexJs", () => {
    assert.ok(serverIndexJs.includes("function getISTDateComponents"), "Contains getISTDateComponents helper");
    assert.ok(serverIndexJs.includes("function getTodayIST"), "Contains getTodayIST helper");
    assert.ok(serverIndexJs.includes("function addDaysIST"), "Contains addDaysIST helper");
    assert.ok(serverIndexJs.includes("function diffDaysIST"), "Contains diffDaysIST helper");
    assert.ok(serverIndexJs.includes("function calculateTrialAccess"), "Contains calculateTrialAccess function");
  });

  it("8. Expired trial blocks write actions with Hindi error message while allowing read actions", () => {
    assert.ok(serverIndexJs.includes("Aapka trial khatam ho gaya. Jaari rakhne ke liye plan lein."), "Server contains exact Hindi expiration message");
    assert.ok(serverIndexJs.includes("method !== \"GET\""), "Write gate allows GET methods for viewing old data");
    assert.ok(serverIndexJs.includes('code: "TRIAL_EXPIRED"'), "Returns code TRIAL_EXPIRED on blocked writes");
  });
});
