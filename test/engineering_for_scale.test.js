import test from "node:test";
import assert from "node:assert/strict";

// 1. Translation / i18n
import { t, resolveLocale, DEFAULT_LOCALE } from "../src/lib/i18n.js";

// 2. Regional Config
import {
  getRegionConfig,
  calculateRegionalTax,
  isRegionalHoliday,
  getNextBusinessDay
} from "../src/config/regions.js";

// 3. Multi-Region & Data Residency
import {
  resolveDataResidencyRegion,
  validateCrossBorderTransfer,
  DATA_RESIDENCY_REGIONS
} from "../src/lib/regionRouter.js";

// 4. Regional Monitoring & Telemetry
import {
  extractRegionalContext,
  recordRegionalMetric,
  checkRegionalHealth,
  getRegionalMetricsSnapshot
} from "../src/lib/regionalTelemetry.js";

// 5. Public API & Webhooks
import { generateApiKey, hashApiKey, authenticatePublicApi } from "../src/lib/publicApi.js";
import { signWebhookPayload, verifyWebhookSignature } from "../src/lib/webhooks.js";

test("GymLedger — Engineering for Scale Suite", async (tSuite) => {

  await tSuite.test("1. Translation Management (Crowdin / Lokalise compatible)", () => {
    // 1.1 English translation with parameter interpolation
    const enText = t("pricing.currency_switch", { countryName: "India" }, "en");
    assert.equal(enText, "Prices shown for India. Switch region");

    // 1.2 Hindi translation with parameter interpolation
    const hiText = t("pricing.currency_switch", { countryName: "भारत" }, "hi");
    assert.equal(hiText, "भारत के लिए मूल्य दिखाए गए हैं। क्षेत्र बदलें");

    // 1.3 Plural resolution
    const oneDay = t("members.fee_due_days", { count: 1 }, "en");
    assert.equal(oneDay, "1 day overdue");
    const fiveDays = t("members.fee_due_days", { count: 5 }, "en");
    assert.equal(fiveDays, "5 days overdue");

    // 1.4 Fallback to English when key is missing in target locale
    const fallbackText = t("attendance.mark_present", {}, "es");
    assert.equal(fallbackText, "Mark Attendance");

    // 1.5 Locale resolution from Accept-Language and cookie
    assert.equal(resolveLocale("hi-IN,hi;q=0.9,en;q=0.8"), "hi");
    assert.equal(resolveLocale("en-US,en;q=0.9"), "en");
    assert.equal(resolveLocale("fr-FR,fr;q=0.9"), "en"); // unsupported falls back to default en
    assert.equal(resolveLocale("en-US", "gym_locale=hi"), "hi"); // cookie takes precedence
  });

  await tSuite.test("2. Per-Region Config: Taxes, Gateways & Holidays as Data", () => {
    // 2.1 India Tax Engine: 18% GST (CGST 9% + SGST 9% intra-state)
    const inTaxIntra = calculateRegionalTax(9900, "IN", false);
    assert.equal(inTaxIntra.system, "GST");
    assert.equal(inTaxIntra.isInclusive, true);
    assert.equal(inTaxIntra.taxableAmount, 8390); // 9900 / 1.18
    assert.equal(inTaxIntra.totalTax, 1510);
    assert.equal(inTaxIntra.breakdown[0].component, "CGST");
    assert.equal(inTaxIntra.breakdown[1].component, "SGST");

    // 2.2 India Tax Engine: 18% IGST for inter-state
    const inTaxInter = calculateRegionalTax(9900, "IN", true);
    assert.equal(inTaxInter.breakdown[0].component, "IGST");
    assert.equal(inTaxInter.breakdown[0].amount, 1510);

    // 2.3 UK VAT: 20%
    const ukTax = calculateRegionalTax(1000, "GB");
    assert.equal(ukTax.system, "VAT");
    assert.equal(ukTax.totalTax, 200);

    // 2.4 Regional Holiday Check
    assert.equal(isRegionalHoliday("2026-01-26", "IN"), true); // Republic Day
    assert.equal(isRegionalHoliday("2026-08-15", "IN"), true); // Independence Day
    assert.equal(isRegionalHoliday("2026-07-04", "US"), true); // US Independence Day
    assert.equal(isRegionalHoliday("2026-01-26", "US"), false); // Not a US holiday

    // 2.5 Next Business Day calculation (skips holidays and weekends)
    // Jan 23, 2026 is Friday -> Next business day skipping Sat 24, Sun 25, Mon 26 (Republic Day) is Tuesday Jan 27!
    const nextBiz = getNextBusinessDay("2026-01-23T00:00:00Z", "IN");
    assert.equal(nextBiz, "2026-01-27");
  });

  await tSuite.test("3. Multi-Region Database Strategy & Data Residency", () => {
    // 3.1 India routes to IN_MUMBAI (DPDP compliance)
    const inResidency = resolveDataResidencyRegion("IN");
    assert.equal(inResidency.id, "IN_MUMBAI");
    assert.equal(inResidency.d1LocationHint, "apac");
    assert.equal(inResidency.allowedCrossBorderExport, false);

    // 3.2 Germany routes to EU_FRANKFURT (GDPR compliance)
    const euResidency = resolveDataResidencyRegion("DE");
    assert.equal(euResidency.id, "EU_FRANKFURT");
    assert.equal(euResidency.d1LocationHint, "weur");

    // 3.3 Cross-border transfer validation
    const blockedTransfer = validateCrossBorderTransfer("IN_MUMBAI", "US");
    assert.equal(blockedTransfer.allowed, false);
    assert.ok(blockedTransfer.reason.includes("DPDP"));

    const allowedTransfer = validateCrossBorderTransfer("IN_MUMBAI", "IN");
    assert.equal(allowedTransfer.allowed, true);
  });

  await tSuite.test("4. Regional Monitoring & Error Tracking by Country", () => {
    // 4.1 Extract regional context from Cloudflare request headers
    const req = new Request("https://gymledger.online/api/pricing", {
      headers: {
        "CF-IPCountry": "IN",
        "cf-ray": "8e3290bca12-BOM",
        "CF-Connecting-IP": "203.0.113.195",
        "CF-Connecting-ASN": "13335"
      }
    });

    const geo = extractRegionalContext(req);
    assert.equal(geo.country, "IN");
    assert.equal(geo.colo, "BOM");
    assert.equal(geo.asn, "13335");

    // 4.2 Record regional metrics
    recordRegionalMetric({ country: "IN", eventType: "api_request", durationMs: 45, statusCode: 200 });
    recordRegionalMetric({ country: "IN", eventType: "api_request", durationMs: 50, statusCode: 200 });
    const snapshot = getRegionalMetricsSnapshot();
    assert.ok(snapshot.IN.totalRequests >= 2);

    // 4.3 Regional Health & Outage Detection (circuit breaker)
    // Simulate high failure spike in country 'XY'
    for (let i = 0; i < 15; i++) {
      recordRegionalMetric({ country: "XY", eventType: "payment_failure", statusCode: 502 });
    }
    const health = checkRegionalHealth("XY");
    assert.equal(health.degraded, true);
    assert.ok(health.reason.includes("High error rate"));
  });

  await tSuite.test("5. Public API Authentication & Scopes", async () => {
    // 5.1 Generate cryptographically secure API key
    const generated = await generateApiKey();
    assert.ok(generated.key.startsWith("gym_live_"));
    assert.ok(generated.keyPrefix.startsWith("gym_live_"));
    assert.equal(typeof generated.keyHash, "string");
    assert.equal(generated.keyHash.length, 64); // SHA-256 64-hex chars

    // 5.2 Hash verification
    const recomputedHash = await hashApiKey(generated.key);
    assert.equal(recomputedHash, generated.keyHash);

    // 5.3 Public API authentication with mock database
    const mockDb = {
      prepare(query) {
        return {
          bind(...args) {
            return {
              async first() {
                if (args[0] === generated.keyHash) {
                  return {
                    id: "key_123",
                    gym_id: "gym_test_123",
                    scopes: "read:members,write:attendance",
                    rate_limit_per_min: 120,
                    is_active: 1,
                    expires_at: null
                  };
                }
                return null;
              },
              async run() { return { meta: { changes: 1 } }; }
            };
          }
        };
      }
    };

    // Valid scope
    const authReq = new Request("https://gymledger.online/api/v1/members", {
      headers: { "Authorization": `Bearer ${generated.key}` }
    });
    const authSuccess = await authenticatePublicApi(authReq, { DB: mockDb }, "read:members");
    assert.equal(authSuccess.authenticated, true);
    assert.equal(authSuccess.gymId, "gym_test_123");

    // Invalid scope requested
    const authScopeFail = await authenticatePublicApi(authReq, { DB: mockDb }, "write:billing");
    assert.equal(authScopeFail.authenticated, false);
    assert.equal(authScopeFail.status, 403);

    // Invalid key token
    const invalidReq = new Request("https://gymledger.online/api/v1/members", {
      headers: { "Authorization": "Bearer gym_live_fakekey_12345" }
    });
    const authInvalid = await authenticatePublicApi(invalidReq, { DB: mockDb });
    assert.equal(authInvalid.authenticated, false);
    assert.equal(authInvalid.status, 401);
  });

  await tSuite.test("6. Outbound Webhook HMAC Signatures & Replay Protection", async () => {
    const payload = JSON.stringify({
      id: "evt_123",
      event: "attendance.recorded",
      gym_id: "gym_test_123",
      data: { memberNumber: "0042", checkinTime: "2026-10-29T12:00:00Z" }
    });
    const secret = "whsec_test_secret_99887766";
    const nowSec = Math.floor(Date.now() / 1000);

    // 6.1 Sign webhook payload
    const signatureHeader = await signWebhookPayload(payload, secret, nowSec);
    assert.ok(signatureHeader.startsWith(`t=${nowSec},v1=`));

    // 6.2 Verify valid signature
    const isValid = await verifyWebhookSignature(payload, signatureHeader, secret);
    assert.equal(isValid, true);

    // 6.3 Tampered payload fails verification
    const tamperedPayload = payload.replace("0042", "0099");
    const isTamperedValid = await verifyWebhookSignature(tamperedPayload, signatureHeader, secret);
    assert.equal(isTamperedValid, false);

    // 6.4 Wrong secret fails verification
    const isWrongSecretValid = await verifyWebhookSignature(payload, signatureHeader, "whsec_wrong");
    assert.equal(isWrongSecretValid, false);

    // 6.5 Replay attack prevention: Expired timestamp (> 300s old) fails verification
    const expiredTimestamp = nowSec - 400;
    const expiredSignature = await signWebhookPayload(payload, secret, expiredTimestamp);
    const isExpiredValid = await verifyWebhookSignature(payload, expiredSignature, secret);
    assert.equal(isExpiredValid, false);
  });

});
