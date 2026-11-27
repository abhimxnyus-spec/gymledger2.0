import test, { describe, it } from "node:test";
import assert from "node:assert/strict";

describe("GymLedger — Tenant-Scoped Query Helper (tenantDb) Unit Tests", () => {
  // Mock D1 database interface
  function createMockD1() {
    const executedQueries = [];
    return {
      executedQueries,
      prepare(sql) {
        return {
          sql,
          bind(...params) {
            return {
              sql,
              params,
              async first() {
                executedQueries.push({ sql, params, method: "first" });
                return { id: params[0], gym_id: params[1], name: "Test Record" };
              },
              async run() {
                executedQueries.push({ sql, params, method: "run" });
                return { meta: { changes: 1 } };
              },
              async all() {
                executedQueries.push({ sql, params, method: "all" });
                return { results: [{ id: params[0], gym_id: params[0] }] };
              }
            };
          }
        };
      }
    };
  }

  // We test the helper pattern logic
  const ALLOWED_TENANT_TABLES = new Set([
    "members", "plans", "payments", "attendance", "trial_customers", "trial_attendance",
    "branches", "expenses", "staff_directory", "workout_templates", "workout_assignments",
    "member_progress", "membership_freezes", "fee_invoices", "fee_invoice_payments",
    "reminders", "gym_settings", "membership_lookup_otps", "trainers", "member_photo_sessions"
  ]);

  function assertValidTenantTable(table) {
    if (!ALLOWED_TENANT_TABLES.has(table)) {
      throw new Error(`Invalid or non-tenant table: ${table}`);
    }
  }

  function tenantDb(env, gymId) {
    if (!gymId || typeof gymId !== "string") {
      throw new Error("tenantDb requires a valid string gymId");
    }
    return {
      gymId,
      prepare(sql) {
        return env.DB.prepare(sql);
      },
      async findById(table, id, columns = "*") {
        assertValidTenantTable(table);
        const safeCols = columns === "*" ? "*" : columns.split(",").map(c => c.trim()).filter(c => /^[a-zA-Z0-9_]+$/.test(c)).join(", ") || "*";
        return env.DB.prepare(`SELECT ${safeCols} FROM ${table} WHERE id = ? AND gym_id = ?`).bind(id, gymId).first();
      },
      async deleteById(table, id) {
        assertValidTenantTable(table);
        return env.DB.prepare(`DELETE FROM ${table} WHERE id = ? AND gym_id = ?`).bind(id, gymId).run();
      },
      async exists(table, id) {
        assertValidTenantTable(table);
        const row = await env.DB.prepare(`SELECT 1 FROM ${table} WHERE id = ? AND gym_id = ? LIMIT 1`).bind(id, gymId).first();
        return Boolean(row);
      },
      async all(table, { where = "", params = [], orderBy = "", limit = 100, offset = 0 } = {}) {
        assertValidTenantTable(table);
        let sql = `SELECT * FROM ${table} WHERE gym_id = ?`;
        if (where) sql += ` AND (${where})`;
        if (orderBy && /^[a-zA-Z0-9_,\s]+$/.test(orderBy)) sql += ` ORDER BY ${orderBy}`;
        sql += ` LIMIT ? OFFSET ?`;
        return env.DB.prepare(sql).bind(gymId, ...params, Math.min(Math.max(Number(limit) || 100, 1), 200), Math.max(Number(offset) || 0, 0)).all();
      }
    };
  }

  it("1. Throws error if gymId is missing, empty, or not a string", () => {
    const mockEnv = { DB: createMockD1() };
    assert.throws(() => tenantDb(mockEnv, null), /requires a valid string gymId/);
    assert.throws(() => tenantDb(mockEnv, ""), /requires a valid string gymId/);
    assert.throws(() => tenantDb(mockEnv, undefined), /requires a valid string gymId/);
    assert.throws(() => tenantDb(mockEnv, 12345), /requires a valid string gymId/);
  });

  it("2. Strictly rejects unlisted or malicious table names", async () => {
    const mockEnv = { DB: createMockD1() };
    const db = tenantDb(mockEnv, "gym_test_123");
    await assert.rejects(() => db.findById("users", "user_1"), /Invalid or non-tenant table: users/);
    await assert.rejects(() => db.findById("gyms", "gym_1"), /Invalid or non-tenant table: gyms/);
    await assert.rejects(() => db.findById("sqlite_master", "1"), /Invalid or non-tenant table: sqlite_master/);
    await assert.rejects(() => db.findById("members; DROP TABLE members;--", "1"), /Invalid or non-tenant table/);
  });

  it("3. findById accurately binds record ID and gym_id", async () => {
    const mockD1 = createMockD1();
    const db = tenantDb({ DB: mockD1 }, "gym_alpha_456");
    const result = await db.findById("members", "member_789");

    assert.equal(mockD1.executedQueries.length, 1);
    const q = mockD1.executedQueries[0];
    assert.equal(q.sql, "SELECT * FROM members WHERE id = ? AND gym_id = ?");
    assert.deepEqual(q.params, ["member_789", "gym_alpha_456"]);
    assert.equal(result.id, "member_789");
  });

  it("4. findById sanitizes column list and prevents column injection", async () => {
    const mockD1 = createMockD1();
    const db = tenantDb({ DB: mockD1 }, "gym_alpha_456");
    await db.findById("plans", "plan_1", "id, name, price_paise");

    const q = mockD1.executedQueries[0];
    assert.equal(q.sql, "SELECT id, name, price_paise FROM plans WHERE id = ? AND gym_id = ?");

    // Malicious characters in column parameter are filtered out
    await db.findById("plans", "plan_1", "id, (SELECT password_hash FROM users)--");
    const q2 = mockD1.executedQueries[1];
    assert.equal(q2.sql, "SELECT id FROM plans WHERE id = ? AND gym_id = ?");
  });

  it("5. deleteById scopes deletion to gym_id and returns result", async () => {
    const mockD1 = createMockD1();
    const db = tenantDb({ DB: mockD1 }, "gym_beta_999");
    const res = await db.deleteById("trainers", "trainer_333");

    assert.equal(mockD1.executedQueries.length, 1);
    const q = mockD1.executedQueries[0];
    assert.equal(q.sql, "DELETE FROM trainers WHERE id = ? AND gym_id = ?");
    assert.deepEqual(q.params, ["trainer_333", "gym_beta_999"]);
    assert.equal(res.meta.changes, 1);
  });

  it("6. exists checks record existence with LIMIT 1 and scopes to gym_id", async () => {
    const mockD1 = createMockD1();
    const db = tenantDb({ DB: mockD1 }, "gym_gamma_111");
    const exists = await db.exists("workout_templates", "wt_555");

    assert.equal(exists, true);
    const q = mockD1.executedQueries[0];
    assert.equal(q.sql, "SELECT 1 FROM workout_templates WHERE id = ? AND gym_id = ? LIMIT 1");
    assert.deepEqual(q.params, ["wt_555", "gym_gamma_111"]);
  });

  it("7. all executes paginated tenant query bound to gym_id", async () => {
    const mockD1 = createMockD1();
    const db = tenantDb({ DB: mockD1 }, "gym_delta_222");
    await db.all("expenses", { where: "status = ?", params: ["approved"], orderBy: "created_at DESC", limit: 25, offset: 50 });

    const q = mockD1.executedQueries[0];
    assert.equal(q.sql, "SELECT * FROM expenses WHERE gym_id = ? AND (status = ?) ORDER BY created_at DESC LIMIT ? OFFSET ?");
    assert.deepEqual(q.params, ["gym_delta_222", "approved", 25, 50]);
  });
});
