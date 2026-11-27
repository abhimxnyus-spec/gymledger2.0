import test, { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");

import {
  PLAN_CATALOG,
  normalizePlanCode,
  getPlanEntitlements,
  hasPlanFeature,
  getPlanMemberLimit,
  canAddMember,
  assertPlanFeature
} from "../src/config/plan-entitlements.js";
import { getPricingForCountry, getFormattedPricing } from "../src/config/pricing.js";

describe("GymLedger — Three-Tier Subscription System Verification Suite", () => {
  const indexSrc = fs.readFileSync(path.join(rootDir, "src", "index.js"), "utf8");
  const appJs = fs.readFileSync(path.join(rootDir, "public", "app.js"), "utf8");
  const stylesCss = fs.readFileSync(path.join(rootDir, "public", "styles.css"), "utf8");

  describe("1. Plan Catalog & Entitlements Specification", () => {
    it("Basic plan: unlimited members, no WhatsApp OTP/automation, core ledger included", () => {
      const basic = getPlanEntitlements("basic");
      assert.equal(basic.code, "basic");
      assert.equal(basic.name, "Basic");
      assert.equal(basic.memberLimit, null);
      assert.equal(canAddMember("basic", 99), true);
      assert.equal(canAddMember("basic", 100), true);
      assert.equal(hasPlanFeature("basic", "member_management"), true);
      assert.equal(hasPlanFeature("basic", "attendance"), true);
      assert.equal(hasPlanFeature("basic", "digital_receipts"), true);
      assert.equal(hasPlanFeature("basic", "gym_shop"), false);
      assert.equal(hasPlanFeature("basic", "whatsapp_otp"), false);
      assert.equal(hasPlanFeature("basic", "whatsapp_expiry_reminders"), false);
      assert.equal(hasPlanFeature("basic", "public_api"), false);
    });

    it("Pro plan: unlimited members, shop/inventory, trainers, expenses, best value badge", () => {
      const pro = getPlanEntitlements("pro");
      assert.equal(pro.code, "pro");
      assert.equal(pro.name, "Pro");
      assert.equal(pro.memberLimit, null);
      assert.equal(canAddMember("pro", 299), true);
      assert.equal(canAddMember("pro", 300), true);
      assert.equal(hasPlanFeature("pro", "gym_shop"), true);
      assert.equal(hasPlanFeature("pro", "inventory"), true);
      assert.equal(hasPlanFeature("pro", "trainer_management"), true);
      assert.equal(hasPlanFeature("pro", "expense_management"), true);
      assert.equal(hasPlanFeature("pro", "whatsapp_otp"), false);
    });

    it("Premium Plus plan: unlimited members, full WhatsApp automation, public API, webhooks", () => {
      const prem = getPlanEntitlements("premium_plus");
      assert.equal(prem.code, "premium_plus");
      assert.equal(prem.name, "Premium Plus");
      assert.equal(prem.memberLimit, null);
      assert.equal(canAddMember("premium_plus", 499), true);
      assert.equal(canAddMember("premium_plus", 500), true);
      assert.equal(hasPlanFeature("premium_plus", "gym_shop"), true);
      assert.equal(hasPlanFeature("premium_plus", "whatsapp_otp"), true);
      assert.equal(hasPlanFeature("premium_plus", "whatsapp_expiry_reminders"), true);
      assert.equal(hasPlanFeature("premium_plus", "whatsapp_payment_confirmation"), true);
      assert.equal(hasPlanFeature("premium_plus", "public_api"), true);
      assert.equal(hasPlanFeature("premium_plus", "webhooks"), true);
    });

    it("Legacy accounts: preserve all core features with unlimited member limit", () => {
      const legacy = getPlanEntitlements("legacy");
      assert.equal(legacy.code, "legacy");
      assert.equal(legacy.name, "Legacy");
      assert.equal(legacy.memberLimit, null);
      assert.equal(canAddMember("legacy", 10000), true);
      assert.equal(hasPlanFeature("legacy", "member_management"), true);
      assert.equal(hasPlanFeature("legacy", "gym_shop"), true);
      // WhatsApp requires explicit Premium Plus upgrade
      assert.equal(hasPlanFeature("legacy", "whatsapp_otp"), false);
      assert.equal(hasPlanFeature("legacy", "whatsapp_expiry_reminders"), false);
    });
  });

  describe("2. Backend Route Integration in src/index.js", () => {
    it("Imports plan entitlements functions", () => {
      assert.match(indexSrc, /import\s*\{[\s\S]*?PLAN_CATALOG[\s\S]*?from\s*["']\.\/config\/plan-entitlements\.js["']/);
    });

    it("Subscription create-session supports basic (₹149), pro (₹1,299), premium_plus (₹2,999)", () => {
      assert.match(indexSrc, /planCode\s*=\s*["']pro["'];\s*interval\s*=\s*["']year["'];\s*amount\s*=\s*1299;/);
      assert.match(indexSrc, /planCode\s*=\s*["']premium_plus["'];\s*interval\s*=\s*["']month["'];\s*amount\s*=\s*2999;/);
      assert.match(indexSrc, /planCode\s*=\s*["']basic["'];\s*interval\s*=\s*["']month["'];\s*amount\s*=\s*149;/);
    });

    it("Cashfree webhook validates ₹149, ₹1,299, ₹2,999 and updates plan codes", () => {
      assert.match(indexSrc, /rawAmount\s*===\s*149[\s\S]*?planCode\s*=\s*["']basic["']/);
      assert.match(indexSrc, /rawAmount\s*===\s*1299[\s\S]*?planCode\s*=\s*["']pro["']/);
      assert.match(indexSrc, /rawAmount\s*===\s*2999[\s\S]*?planCode\s*=\s*["']premium_plus["']/);
      assert.match(indexSrc, /UPDATE gyms[\s\S]*?subscription_plan_code\s*=\s*\?,\s*subscription_billing_interval\s*=\s*\?,\s*subscription_member_limit\s*=\s*\?/);
    });

    it("Subscription status endpoint returns planCode, planName, memberLimit, and activeMembers", () => {
      assert.match(indexSrc, /path\s*===\s*["']\/api\/subscription\/status["']/);
      assert.match(indexSrc, /planCode:\s*planCode/);
      assert.match(indexSrc, /planName:\s*entitlements\.name/);
      assert.match(indexSrc, /memberLimit:\s*memberLimit/);
      assert.match(indexSrc, /activeMembers:\s*Number\(activeMemberCountRow/);
    });

    it("Enforces active member limits on member creation and reactivation", () => {
      assert.match(indexSrc, /async function checkGymMemberLimit/);
      assert.match(indexSrc, /MEMBER_LIMIT_EXCEEDED/);
    });

    it("Enforces plan feature gates for WhatsApp, API keys, and Webhooks", () => {
      assert.match(indexSrc, /hasPlanFeature\(planCode,\s*["']whatsapp_expiry_reminders["']\)/);
      assert.match(indexSrc, /hasPlanFeature\(planCode,\s*["']public_api["']\)/);
      assert.match(indexSrc, /hasPlanFeature\(planCode,\s*["']webhooks["']\)/);
    });
  });

  describe("3. Frontend UI Integration in public/app.js & public/styles.css", () => {
    it("Landing page displays 3 plan cards with correct pricing and limits", () => {
      assert.match(appJs, /<h3>Basic<\/h3>[\s\S]*?₹149<small>\s*\/ month<\/small>/);
      assert.match(appJs, /<h3>Pro<\/h3>[\s\S]*?₹1,299<small>\s*\/ year<\/small>/);
      assert.match(appJs, /<h3>Premium Plus<\/h3>[\s\S]*?₹2,999<small>\s*\/ month<\/small>/);
      assert.match(appJs, /data-gl-plan="basic"/);
      assert.match(appJs, /data-gl-plan="pro"/);
      assert.match(appJs, /data-gl-plan="premium_plus"/);
    });

    it("Expired modal offers Basic, Pro, and Premium Plus options", () => {
      assert.match(appJs, /Basic:\s*₹149\s*\/\s*mo/);
      assert.match(appJs, /Pro:\s*₹1,299\s*\/\s*yr/);
      assert.match(appJs, /Premium Plus:\s*₹2,999\s*\/\s*mo/);
    });

    it("CSS supports responsive 3-column auto-fit grid", () => {
      assert.match(stylesCss, /grid-template-columns:\s*repeat\(auto-fit,\s*minmax\(280px,\s*1fr\)\)/);
      assert.match(stylesCss, /grid-template-columns:\s*repeat\(auto-fit,\s*minmax\(260px,\s*1fr\)\)/);
    });
  });
});
