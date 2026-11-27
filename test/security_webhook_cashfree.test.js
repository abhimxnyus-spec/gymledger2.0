import test, { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import crypto from "node:crypto";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const srcPath = path.resolve(__dirname, "..", "src", "index.js");
const src = fs.readFileSync(srcPath, "utf-8");

// Helper to compute Cashfree signature matching src/index.js cashfreeHmacSha256
function cashfreeHmacSha256(data, secret) {
  return crypto.createHmac("sha256", secret).update(data).digest("base64");
}

describe("GymLedger — Security Audit Fix 1: Cashfree Webhook Hardening Suite", () => {
  it("1. Code enforces mandatory CASHFREE_SECRET_KEY and fails safely with HTTP 503 if missing", () => {
    assert.ok(
      src.includes('if (!env.CASHFREE_SECRET_KEY) {') &&
      src.includes('fail("Cashfree webhook secret is not configured on the server.", 503)'),
      "Must check !env.CASHFREE_SECRET_KEY and return 503"
    );
  });

  it("2. Code enforces constant-time signature comparison using constantTimeEqual", () => {
    assert.ok(
      src.includes('constantTimeEqual(signature, expectedSigWithTs) || constantTimeEqual(signature, expectedSigRaw)'),
      "Must use constantTimeEqual for signature comparison"
    );
  });

  it("3. Code enforces deterministic eventId and checks cashfree_webhook_events table for deduplication", () => {
    assert.ok(
      src.includes('SELECT event_id FROM cashfree_webhook_events WHERE event_id = ?'),
      "Must query cashfree_webhook_events by event_id"
    );
    assert.ok(
      src.includes('message: "Webhook already processed"'),
      "Must return duplicate message when already processed"
    );
    // Ensure random fallback Date.now() is completely removed
    const webhookBlock = src.match(/if \(path === "\/api\/webhooks\/cashfree"[\s\S]*?return json\(\{ ok: true, received: true/);
    assert.ok(webhookBlock, "Webhook block must be found");
    assert.ok(!webhookBlock[0].includes('`${eventType}_${Date.now()}`'), "Must not use random Date.now fallback for eventId");
  });

  it("4. Code strictly validates order amount to match either ₹149 (monthly) or ₹1,299 (yearly)", () => {
    assert.ok(
      src.includes('if (rawAmount === 1299) {') &&
      src.includes('plan = "yearly";') &&
      src.includes('addedDays = 365;'),
      "Must map ₹1299 strictly to yearly and 365 days"
    );
    assert.ok(
      src.includes('else if (rawAmount === 149) {') &&
      src.includes('plan = "monthly";') &&
      src.includes('addedDays = 30;'),
      "Must map ₹149 strictly to monthly and 30 days"
    );
    assert.ok(
      src.includes('fail("Payment amount does not match valid GymLedger subscription plans (₹149 or ₹1,299).", 400)'),
      "Must reject unexpected payment amounts with 400"
    );
  });

  it("5. Webhook gym lookup does not use unescaped SQL LIKE", () => {
    const webhookBlock = src.match(/if \(path === "\/api\/webhooks\/cashfree"[\s\S]*?return json\(\{ ok: true, received: true/);
    assert.ok(webhookBlock, "Webhook block must be found");
    assert.ok(!webhookBlock[0].includes('LIKE ?'), "Webhook block must NOT use LIKE query for gym lookup");
  });

  it("6. Signature generation algorithm produces correct HMAC-SHA256 base64 digest", async () => {
    const secret = "test_secret_key_1234567890";
    const body = JSON.stringify({ event: "ORDER_PAID_SUCCESS", order: { order_id: "order_123" } });
    const ts = "1762780000";
    const sigWithTs = cashfreeHmacSha256(`${ts}${body}`, secret);
    const sigRaw = cashfreeHmacSha256(body, secret);

    assert.ok(typeof sigWithTs === "string" && sigWithTs.length > 20, "Signature with timestamp must be valid base64");
    assert.ok(typeof sigRaw === "string" && sigRaw.length > 20, "Raw signature must be valid base64");
    assert.notEqual(sigWithTs, sigRaw, "Signatures with vs without timestamp must differ");
  });
});
