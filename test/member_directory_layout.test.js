import test, { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.resolve(__dirname, "..", "public");

describe("GymLedger — Simplified 3-Column Member Directory Table Suite", () => {
  const stylesCss = fs.readFileSync(path.join(publicDir, "styles.css"), "utf-8");
  const appJs = fs.readFileSync(path.join(publicDir, "app.js"), "utf-8");
  const enLocale = JSON.parse(fs.readFileSync(path.join(publicDir, "locales", "en.json"), "utf-8"));
  const hiLocale = JSON.parse(fs.readFileSync(path.join(publicDir, "locales", "hi.json"), "utf-8"));

  it("1. Table wrapper has overflow-x auto and table has member-directory-table class", () => {
    assert.ok(appJs.includes('class="table-wrap member-directory-table-wrap"'), "Table wrap must have member-directory-table-wrap class");
    assert.ok(appJs.includes('class="member-directory-table"'), "Table must have member-directory-table class");
    assert.match(stylesCss, /\.member-directory-table-wrap\s*\{[^}]*overflow-x:\s*auto/i, "Table wrap must have overflow-x: auto");
  });

  it("2. Table header has exactly 3 columns: Member ID, Full Name, Phone", () => {
    assert.ok(appJs.includes('<th class="col-member-id">Member ID</th>'), "Header must have .col-member-id Member ID");
    assert.ok(appJs.includes('<th>Full Name</th>'), "Header must have Full Name");
    assert.ok(appJs.includes('<th>Phone</th>'), "Header must have Phone");

    // Ensure removed columns are not in the table header
    const tableHeaderMatch = appJs.match(/<table class="member-directory-table">[\s\S]*?<thead>[\s\S]*?<tr>([\s\S]*?)<\/tr>[\s\S]*?<\/thead>/);
    assert.ok(tableHeaderMatch, "Table thead must exist");
    const headerHtml = tableHeaderMatch[1];
    assert.ok(!headerHtml.includes('City / Locality'), "City / Locality column removed from header");
    assert.ok(!headerHtml.includes('<th>Plan</th>'), "Plan column removed from header");
    assert.ok(!headerHtml.includes('<th>Start Date</th>'), "Start Date column removed from header");
    assert.ok(!headerHtml.includes('<th>Expiry</th>'), "Expiry column removed from header");
    assert.ok(!headerHtml.includes('<th>Status</th>'), "Status column removed from header");
    assert.ok(!headerHtml.includes('<th>Billing</th>'), "Billing column removed from header");
    assert.ok(!headerHtml.includes('Actions'), "Actions column removed from header");
  });

  it("3. Member rows display Member ID (4-digit format with copy button), Full Name with avatar & email, and Phone", () => {
    assert.ok(appJs.includes('<td class="col-member-id">'), "Row must have col-member-id cell");
    assert.ok(appJs.includes('data-copy="'), "Row must include data-copy button for Member ID");
    assert.ok(appJs.includes('class="member-table-avatar"'), "Row must render avatar photo or placeholder");
    assert.ok(appJs.includes('class="mono-code">${esc(m.phone)}</span>'), "Row must render phone number");
  });

  it("4. Every member row is tappable/clickable with cursor pointer, hover highlight, and keyboard support", () => {
    assert.ok(appJs.includes('class="clickable-row member-directory-row"'), "Row must have clickable-row and member-directory-row classes");
    assert.ok(appJs.includes('data-member-profile="${esc(m.id)}"'), "Row must bind data-member-profile to member ID");
    assert.ok(appJs.includes('tabindex="0"'), "Row must be focusable with tabindex=0");
    assert.ok(appJs.includes('role="button"'), "Row must have role=button for accessibility");

    // CSS pointer & hover
    assert.match(stylesCss, /\.member-directory-table\s+tbody\s+tr\.member-directory-row\s*\{[^}]*cursor:\s*pointer/i, "Row must have cursor: pointer");
    assert.match(stylesCss, /\.member-directory-table\s+tbody\s+tr\.member-directory-row:hover\s+td\s*\{[^}]*background:\s*var\(--surface-2\)/i, "Hover row must highlight with surface-2");

    // Keyboard Enter/Space activation
    assert.ok(appJs.includes('row.dataset.memberProfile'), "Keyboard handler must open profile modal on Enter/Space");
  });

  it("5. Table hint above table provides bilingual tap hint", () => {
    assert.ok(appJs.includes('${t("members.tap_hint", "Naam ya Member ID par tap karke poori details dekho.")}'), "Members page must render translated tap hint");
    assert.equal(enLocale.members.tap_hint, "Tap on Name or Member ID to view complete details.");
    assert.equal(hiLocale.members.tap_hint, "नाम या Member ID पर टैप करके पूरी डिटेल्स देखें।");
  });

  it("6. Profile modal retains all detailed member information and actions", () => {
    // Verify memberProfileModal has all required fields
    assert.ok(appJs.includes('function memberProfileModal('), "memberProfileModal function must exist");
    assert.ok(appJs.includes('full_name'), "Profile must show full name");
    assert.ok(appJs.includes('photo_url'), "Profile must show photo");
    assert.ok(appJs.includes('phone'), "Profile must show phone");
    assert.ok(appJs.includes('email'), "Profile must show email");
    assert.ok(appJs.includes('address_line1'), "Profile must show address");
    assert.ok(appJs.includes('city'), "Profile must show city/locality");
    assert.ok(appJs.includes('plan_name'), "Profile must show plan");
    assert.ok(appJs.includes('start_date'), "Profile must show start date");
    assert.ok(appJs.includes('end_date'), "Profile must show expiry date");
    assert.ok(appJs.includes('legacy_id'), "Profile must show legacy ID if present");
    assert.ok(appJs.includes('recentAttendance'), "Profile must show visit history");
    assert.ok(appJs.includes('recentPayments'), "Profile must show payment history");
    assert.ok(appJs.includes('data-receipt='), "Profile must show receipts");
    assert.ok(appJs.includes('data-renew-member'), "Profile must have renew button");
    assert.ok(appJs.includes('data-delete="members"'), "Profile must have delete action");
  });
});
