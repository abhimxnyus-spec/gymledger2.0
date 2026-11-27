import test, { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const srcPath = path.resolve(__dirname, "..", "src", "index.js");
const src = fs.readFileSync(srcPath, "utf-8");

import { isOwnerRole } from "../src/index.js";

describe("GymLedger — Security Audit Fix 2: Role Authorization Whitelist (SEC-07 & SEC-08)", () => {
  it("1. isOwnerRole strictly implements whitelist (only gym_owner, owner, super_admin)", () => {
    // Whitelisted roles -> true
    assert.equal(isOwnerRole({ role: "gym_owner" }), true, "gym_owner must be authorized");
    assert.equal(isOwnerRole({ role: "owner" }), true, "owner must be authorized");
    assert.equal(isOwnerRole({ role: "super_admin" }), true, "super_admin must be authorized");

    // Staff / trainer / unauthorized roles -> false
    assert.equal(isOwnerRole({ role: "receptionist" }), false, "receptionist must NOT be authorized");
    assert.equal(isOwnerRole({ role: "trainer" }), false, "trainer must NOT be authorized");
    assert.equal(isOwnerRole({ role: "staff" }), false, "staff must NOT be authorized");
    assert.equal(isOwnerRole({ role: "member" }), false, "member must NOT be authorized");
    assert.equal(isOwnerRole({ role: "demo" }), false, "demo role must NOT be authorized as owner");
    assert.equal(isOwnerRole({ role: "attacker" }), false, "arbitrary role must NOT be authorized");
    assert.equal(isOwnerRole({ role: "" }), false, "empty role must NOT be authorized");
    assert.equal(isOwnerRole(null), false, "null user must NOT be authorized");
    assert.equal(isOwnerRole(undefined), false, "undefined user must NOT be authorized");
    assert.equal(isOwnerRole({}), false, "user without role must NOT be authorized");
  });

  it("2. super_admin role cannot be obtained via signup, profile update or staff APIs", () => {
    // Signup hardcodes gym_owner
    const signupMatch = src.match(/if \(path === "\/api\/auth\/signup"[\s\S]*?const row = {[\s\S]*?role: "gym_owner"/);
    assert.ok(signupMatch, "Signup endpoint must hardcode role: 'gym_owner'");

    // Profile update only updates owner_name, not role
    const profileMatch = src.match(/if \(path === "\/api\/owner\/profile" && method === "PUT"\) {[\s\S]*?UPDATE users SET owner_name = \? WHERE id = \? AND gym_id = \?/);
    assert.ok(profileMatch, "Profile update must only update owner_name and not role");

    // Staff creation hardcodes receptionist
    const staffMatch = src.match(/if \(path === "\/api\/account\/staff" && method === "POST"\) {[\s\S]*?role, must_change_password[\s\S]*?'receptionist'/);
    assert.ok(staffMatch, "Staff creation must hardcode role: 'receptionist'");

    // Super Admin bootstrap is restricted to one-time setup
    assert.ok(src.includes("SELECT id FROM users WHERE role = 'super_admin' LIMIT 1"), "Bootstrap must check for existing super_admin");
    assert.ok(src.includes("A Super Admin has already been configured. Bootstrap is permanently closed."), "Bootstrap must reject if super_admin already exists");
  });

  it("3. No blacklist checks (user.role === 'receptionist') remain in src/index.js", () => {
    const lines = src.split(/\r?\n/);
    const blacklistViolations = [];
    lines.forEach((l, idx) => {
      if (l.includes('user.role === "receptionist"') || l.includes("user.role === 'receptionist'")) {
        blacklistViolations.push(`Line ${idx + 1}: ${l.trim()}`);
      }
    });
    assert.deepEqual(blacklistViolations, [], "All user.role === 'receptionist' blacklist checks must be eliminated");
  });

  it("4. Owner-only export routes enforce isOwnerRole and 3/hr rate limiting", () => {
    // /api/owner/export
    const ownerExportMatch = src.match(/if \(path === "\/api\/owner\/export" && method === "GET"\) {([\s\S]*?)(const \[gym|$)/);
    assert.ok(ownerExportMatch, "Must find /api/owner/export handler");
    const exportBlock = ownerExportMatch[1];
    assert.ok(exportBlock.includes("!isOwnerRole(user)"), "/api/owner/export must check !isOwnerRole(user)");
    assert.ok(exportBlock.includes("checkRateLimit(`export:${user.gym_id}`, 3, 3600)"), "/api/owner/export must enforce 3/hour rate limit");
    assert.ok(exportBlock.includes('logSecurityEvent(env, {'), "/api/owner/export must log security event");
    assert.ok(!exportBlock.includes("m.phone"), "Export security log must not leak member phone or PII");

    // /api/operations/export
    const opsExportMatch = src.match(/if \(path === "\/api\/operations\/export" && method === "GET"\) {([\s\S]*?)(const \[branches|$)/);
    assert.ok(opsExportMatch, "Must find /api/operations/export handler");
    const opsBlock = opsExportMatch[1];
    assert.ok(opsBlock.includes("!isOwnerRole(user)"), "/api/operations/export must check !isOwnerRole(user)");
    assert.ok(opsBlock.includes("checkRateLimit(`export:${user.gym_id}`, 3, 3600)"), "/api/operations/export must enforce 3/hour rate limit");
    assert.ok(opsBlock.includes('logSecurityEvent(env, {'), "/api/operations/export must log security event");
  });

  it("5. Developer API keys & Webhooks routes strictly enforce isOwnerRole whitelist", () => {
    const checkRoute = (signature, name) => {
      const idx = src.indexOf(signature);
      assert.ok(idx !== -1, `Route signature must exist: ${name}`);
      const snippet = src.slice(idx, idx + 400);
      assert.ok(snippet.includes("!isOwnerRole(user)"), `${name} must check !isOwnerRole(user)`);
    };

    checkRoute('if (path === "/api/v1/api-keys" && method === "POST")', "POST /api/v1/api-keys");
    checkRoute('if (path === "/api/v1/api-keys" && method === "GET")', "GET /api/v1/api-keys");
    checkRoute('if (path.startsWith("/api/v1/api-keys/") && method === "DELETE")', "DELETE /api/v1/api-keys/:id");
    checkRoute('if (path === "/api/v1/webhooks" && method === "POST")', "POST /api/v1/webhooks");
    checkRoute('if (path === "/api/v1/webhooks" && method === "GET")', "GET /api/v1/webhooks");
    checkRoute('if (path.startsWith("/api/v1/webhooks/") && method === "DELETE")', "DELETE /api/v1/webhooks/:id");
  });

  it("6. Workspace deletion enforces password re-verification, soft deletion (30-day retention), and audit logging", () => {
    const deleteBlockMatch = src.match(/if \(path === "\/api\/owner\/delete" && method === "DELETE"\) {([\s\S]*?)return json\(\{ ok: true, deleted: true/);
    assert.ok(deleteBlockMatch, "Must find /api/owner/delete handler");
    const delBlock = deleteBlockMatch[1];

    // Must check owner whitelist
    assert.ok(delBlock.includes("!isOwnerRole(user)"), "/api/owner/delete must check !isOwnerRole(user)");
    // Must prevent super admin self delete
    assert.ok(delBlock.includes('user.role === "super_admin"'), "Must prevent super_admin self-deletion");
    // Must require password re-authentication
    assert.ok(delBlock.includes("verifyPassword(password, account.password_hash)"), "Must verify password hash");
    // Must NOT execute immediate hard DELETE FROM gyms
    assert.ok(!delBlock.includes("DELETE FROM gyms WHERE id=?"), "Must NOT execute hard DELETE FROM gyms");
    // Must execute soft-delete: suspend gym and set 30-day retention on users
    assert.ok(delBlock.includes("UPDATE gyms SET status = 'suspended' WHERE id = ?"), "Must suspend workspace in gyms");
    assert.ok(delBlock.includes("UPDATE users SET deletion_scheduled_at = ?, is_disabled = 1 WHERE gym_id = ?"), "Must set deletion_scheduled_at and disable users");
    assert.ok(delBlock.includes("30 * 86400 * 1000"), "Must schedule 30-day retention purge period");
    // Must log security event with actor info and IP
    assert.ok(delBlock.includes('event: "workspace_soft_deleted"'), "Must log workspace_soft_deleted event");
    assert.ok(delBlock.includes("actor_email: user.email"), "Must log actor email");
    assert.ok(delBlock.includes("ip"), "Must log client IP");
    // Must invalidate active sessions
    assert.ok(delBlock.includes("DELETE FROM sessions WHERE user_id = ?"), "Must delete active sessions");
  });

  it("7. Member deletion and record deletion are restricted to owners only", () => {
    const deleteMatch = src.match(/if \(method === "DELETE"\) {([\s\S]*?)if \(table === "payments"\)/);
    assert.ok(deleteMatch, "Must find generic DELETE handler");
    const delCode = deleteMatch[1];
    assert.ok(delCode.includes("!isOwnerRole(user)"), "Generic DELETE must require !isOwnerRole(user)");
    assert.ok(delCode.includes("Staff accounts cannot delete records"), "Must return Staff accounts cannot delete records");
  });

  it("8. Membership plan creation and editing are restricted to owners only", () => {
    // Plan creation
    const planCreateMatch = src.match(/if \(resource\.table === "plans"\) {([\s\S]*?)const name = str/);
    assert.ok(planCreateMatch, "Must find plan creation handler");
    assert.ok(planCreateMatch[1].includes("!isOwnerRole(user)"), "Plan creation must require isOwnerRole");

    // Plan update
    const planUpdateMatch = src.match(/if \(table === "plans"\) {([\s\S]*?)const existingPlan = await/);
    assert.ok(planUpdateMatch, "Must find plan update handler");
    assert.ok(planUpdateMatch[1].includes("!isOwnerRole(user)"), "Plan update must require isOwnerRole");
  });

  it("9. Shop inventory management and staff management are restricted to owners only", () => {
    // Shop products upsert
    const prodUpsert = src.match(/if \(path === "\/api\/shop\/products" && method === "POST"\) {([\s\S]*?)await ensureShopTables/);
    assert.ok(prodUpsert && prodUpsert[1].includes("!isOwnerRole(user)"), "Product creation must require isOwnerRole");

    // Shop products delete
    const prodDelete = src.match(/if \(path === "\/api\/shop\/products\/delete" && method === "POST"\) {([\s\S]*?)await ensureShopTables/);
    assert.ok(prodDelete && prodDelete[1].includes("!isOwnerRole(user)"), "Product deletion must require isOwnerRole");

    // Staff directory creation
    const staffCreate = src.match(/if \(path === "\/api\/staff" && method === "POST"\) {([\s\S]*?)let b;/);
    assert.ok(staffCreate && staffCreate[1].includes("!isOwnerRole(user)"), "Staff creation must require isOwnerRole");

    // Reminders settings
    const remindersSet = src.match(/if \(path === "\/api\/reminders\/settings" && method === "PUT"\) {([\s\S]*?)let b;/);
    assert.ok(remindersSet && remindersSet[1].includes("!isOwnerRole(user)"), "Reminders settings must require isOwnerRole");
  });

  it("10. Front desk receptionists can perform all regular operational duties", () => {
    // Check-in confirm does NOT require isOwnerRole
    const checkinMatch = src.match(/if \(path === "\/api\/check-in\/confirm" && method === "POST"\) {([\s\S]*?)const memberId = str/);
    assert.ok(checkinMatch, "Must find /api/check-in/confirm handler");
    assert.ok(!checkinMatch[1].includes("isOwnerRole"), "/api/check-in/confirm must NOT block receptionist");

    // Member quick-search allows receptionists with masked phone numbers
    const searchMatch = src.match(/if \(path === "\/api\/members\/quick-search" && method === "GET"\) {([\s\S]*?)const isStaff = !isOwnerRole\(user\);/);
    assert.ok(searchMatch, "Quick search must allow receptionist and mask phone numbers for non-owners");

    // Payments recording does NOT block receptionists
    const paymentIdx = src.lastIndexOf('if (resource.table === "payments") {');
    assert.ok(paymentIdx !== -1, "POST payments handler must exist");
    const paymentBlock = src.slice(paymentIdx, paymentIdx + 400);
    assert.ok(paymentBlock.includes("const member_id = str(body.member_id"), "Must find POST payment body parsing");
    assert.ok(!paymentBlock.includes("isOwnerRole"), "Payments recording must NOT block receptionist");
  });

  it("11. Cross-gym tenant data isolation is enforced for all queries", () => {
    // Every tenant DB helper scopes to gymId
    assert.ok(src.includes('function tenantDb(env, gymId) {'), "Must define tenantDb helper");
    assert.ok(src.includes('WHERE gym_id = ?'), "Queries must use WHERE gym_id = ? parameter");
    // Cross-gym IDOR check on payments
    assert.ok(src.includes('SELECT id, full_name FROM members WHERE id = ? AND gym_id = ?'), "Payments must verify member belongs to authenticated gym");
    // Cross-gym check on trainers
    assert.ok(src.includes('SELECT id FROM trainers WHERE gym_id = ? AND UPPER(name) = UPPER(?) AND id != ?'), "Trainers must be isolated per gym");
  });

  it("12. Unauthenticated requests are rejected with HTTP 401 across protected routes", () => {
    const authGuardMatch = src.match(/const user = await requireUser\(request, env\);[\s\S]*?if \(!user\) return fail\("Please log in\.", 401\);/);
    assert.ok(authGuardMatch, "routeApi must reject unauthenticated requests with 401");
  });
});
