import test, { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const appJsPath = path.resolve(process.cwd(), "public/app.js");
const indexJsPath = path.resolve(process.cwd(), "src/index.js");

const appJs = fs.readFileSync(appJsPath, "utf-8");
const indexJs = fs.readFileSync(indexJsPath, "utf-8");

describe("GymLedger — Role-Based Menu & Route Protection Suite", () => {
  it("1. Central role-to-menu configuration is defined in app.js", () => {
    assert.match(appJs, /const\s+OWNER_ONLY_PAGES\s*=/, "OWNER_ONLY_PAGES must be defined");
    assert.match(appJs, /const\s+ROLE_MENU_CONFIG\s*=/, "ROLE_MENU_CONFIG must be defined");
    assert.match(appJs, /function\s+getMenuPagesForUser\s*\(/, "getMenuPagesForUser helper must be defined");
  });

  it("2. Super Admin menu excludes all gym-operation items and includes the 6 allowed items", () => {
    // Operation items excluded for Super Admin
    const removedItems = ["trials", "plans", "payments", "trainers", "website-settings", "monthly-collections"];
    // 6 kept items: dashboard, members, member-history, business-suite, owner-controls, super-admin
    const keptItems = ["dashboard", "members", "member-history", "business-suite", "owner-controls", "super-admin"];

    // Evaluate ROLE_MENU_CONFIG from app.js in a safe context
    const match = appJs.match(/const\s+ROLE_MENU_CONFIG\s*=\s*({[\s\S]*?});\s*function/);
    assert.ok(match, "Could not extract ROLE_MENU_CONFIG block");

    const roleConfig = eval(`(() => { const demoAllowedPages = ["dashboard", "members", "payments", "trainers", "gyms"]; return (${match[1]}); })()`);
    assert.ok(roleConfig.super_admin, "super_admin config must exist");
    assert.ok(roleConfig.gym_owner, "gym_owner config must exist");

    // Super Admin assertions
    for (const item of removedItems) {
      assert.equal(roleConfig.super_admin.includes(item), false, `Super Admin menu must NOT contain ${item}`);
    }
    for (const item of keptItems) {
      assert.equal(roleConfig.super_admin.includes(item), true, `Super Admin menu MUST contain ${item}`);
    }
    assert.equal(roleConfig.super_admin.length, 6, "Super Admin menu must contain exactly 6 items");

    // Gym Owner assertions
    for (const item of removedItems) {
      assert.equal(roleConfig.gym_owner.includes(item), true, `Gym Owner menu MUST contain ${item}`);
    }
    for (const item of ["dashboard", "members", "member-history", "business-suite", "owner-controls"]) {
      assert.equal(roleConfig.gym_owner.includes(item), true, `Gym Owner menu MUST contain ${item}`);
    }
    assert.equal(roleConfig.gym_owner.includes("super-admin"), false, "Gym Owner menu must NOT contain super-admin");
  });

  it("3. Desktop and mobile navigation use getMenuPagesForUser() consistently", () => {
    // Desktop nav in shell()
    assert.match(appJs, /const\s+navPages\s*=\s*getMenuPagesForUser\s*\(\s*state\.user\s*\)/, "shell() must fetch navPages using getMenuPagesForUser");
    assert.match(appJs, /<nav class="nav">\s*\$\{navPages\.map\(/, "Desktop nav must iterate navPages");
    // Mobile drawer nav in shell()
    assert.match(appJs, /<nav class="mobile-drawer-nav">\s*\$\{navPages\.map\(/, "Mobile drawer nav must iterate navPages");
  });

  it("4. Client route protection redirects Super Admin on owner-only pages", () => {
    // renderPage() guard
    assert.match(appJs, /state\.user\?\.role\s*===\s*["']super_admin["']\s*\)\s*{\s*if\s*\(\s*OWNER_ONLY_PAGES\.includes\s*\(\s*state\.page\s*\)\s*\)\s*{\s*state\.page\s*=\s*["']dashboard["']/, "renderPage must redirect super_admin from owner-only pages");
    // loadData() guard
    assert.match(appJs, /state\.user\?\.role\s*===\s*["']super_admin["']\s*&&\s*OWNER_ONLY_PAGES\.includes\s*\(\s*state\.page\s*\)/, "loadData must guard state.page for super_admin");
    // checkAuth() direct URL / bookmark guard
    assert.match(appJs, /state\.user\.role\s*===\s*["']super_admin["']\s*&&\s*OWNER_ONLY_PAGES\.includes\s*\(\s*requestedPage\s*\)/, "checkAuth must redirect super_admin on direct URL opening of owner-only page");
    // popstate history guard
    assert.match(appJs, /state\.user\.role\s*===\s*["']super_admin["']\s*&&\s*OWNER_ONLY_PAGES\.includes\s*\(\s*currentPath\s*\)/, "popstate must redirect super_admin when navigating to owner-only path");
  });

  it("5. Server-side API protection returns HTTP 403 for Super Admin requests on owner-only endpoints", () => {
    assert.match(indexJs, /if\s*\(\s*user\.role\s*===\s*["']super_admin["']\s*\)/, "Worker must check user.role === 'super_admin'");
    assert.match(indexJs, /code:\s*["']OWNER_ONLY_RESOURCE["']/, "Worker must return OWNER_ONLY_RESOURCE error code");
    assert.match(indexJs, /fail\s*\(\s*["']This operation is restricted to gym owners only\.["'],\s*403/, "Worker must return 403 fail message for owner-only endpoints");
    assert.match(indexJs, /\/api\/attendance/, "Worker role check must cover /api/attendance");
    assert.match(indexJs, /\/api\/trials/, "Worker role check must cover /api/trials");
    assert.match(indexJs, /\/api\/plans/, "Worker role check must cover /api/plans");
    assert.match(indexJs, /\/api\/payments/, "Worker role check must cover /api/payments");
    assert.match(indexJs, /\/api\/trainers/, "Worker role check must cover /api/trainers");
    assert.match(indexJs, /\/api\/monthly-collections/, "Worker role check must cover /api/monthly-collections");
  });

  it("6. Overview page hides collections card, today's check-ins, attendance section, and add member for Super Admin", () => {
    // Attendance section omitted for super admin
    assert.match(appJs, /\${!isSuperAdmin\s*\?\s*attendanceSection\(\)/, "Attendance section must be hidden for Super Admin");
    // Collected this month card omitted for super admin
    assert.match(appJs, /\${!isSuperAdmin\s*\?\s*`\s*<div class="metric clickable" data-dashboard-card="collected-this-month"/, "Collected this month metric must be hidden for Super Admin");
    // Today checkins card omitted for super admin
    assert.match(appJs, /\${!isSuperAdmin\s*\?\s*`\s*<div class="metric clickable" data-dashboard-card="today-checkins"/, "Today checkins metric must be hidden for Super Admin");
    // Add member button omitted for super admin in pageHead
    assert.match(appJs, /isSuperAdmin\s*\?\s*["']["']\s*:\s*`<button class="btn btn-primary" data-action="add-member">＋ Add member<\/button>`/, "Overview pageHead must omit add-member button for Super Admin");
    // Operations cards customized for super admin
    assert.match(appJs, /<div class="operation-card" data-page="super-admin"/, "Operations grid must show Super Admin Console for Super Admin");
  });

  it("7. All Members page and profile modal hide operational action buttons for Super Admin", () => {
    // Add member in All Members pageHead omitted for super admin
    assert.match(appJs, /pageHead\s*\(\s*["']All Members["'].*?isSuperAdmin\s*\?\s*["']["']\s*:\s*`<button class="btn btn-primary" data-action="add-member"/s, "All Members pageHead must omit add-member for Super Admin");
    // memberProfileModal action buttons omitted for super admin
    assert.match(appJs, /isSuperAdmin\s*\?\s*["']["']\s*:\s*`<button class="btn btn-primary btn-sm" data-renew-member/, "memberProfileModal must omit Renew button for Super Admin");
    assert.match(appJs, /isSuperAdmin\s*\?\s*["']["']\s*:\s*`<button class="btn btn-ghost btn-sm" data-attendance-qr/, "memberProfileModal must omit Check-in QR for Super Admin");
  });
});
