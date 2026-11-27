import test from "node:test";
import assert from "node:assert/strict";
import {
  getPlanEntitlements, hasPlanFeature, canAddMember,
  getPlanMemberLimit, normalizePlanCode
} from "../src/config/plan-entitlements.js";

test("Basic plan has unlimited members and no WhatsApp OTP or Gym Shop", () => {
  assert.equal(getPlanMemberLimit("basic"), null);
  assert.equal(canAddMember("basic", 99), true);
  assert.equal(canAddMember("basic", 1000), true);
  assert.equal(hasPlanFeature("basic", "gym_shop"), false);
  assert.equal(hasPlanFeature("basic", "whatsapp_otp"), false);
});

test("Pro plan has unlimited members, gym shop, but no WhatsApp OTP", () => {
  assert.equal(getPlanMemberLimit("pro"), null);
  assert.equal(canAddMember("pro", 1000), true);
  assert.equal(hasPlanFeature("pro", "gym_shop"), true);
  assert.equal(hasPlanFeature("pro", "expense_management"), true);
  assert.equal(hasPlanFeature("pro", "whatsapp_otp"), false);
});

test("Premium Plus unlocks WhatsApp and advanced features with unlimited members", () => {
  assert.equal(getPlanMemberLimit("premium_plus"), null);
  assert.equal(canAddMember("premium_plus", 1000), true);
  assert.equal(hasPlanFeature("premium_plus", "gym_shop"), true);
  assert.equal(hasPlanFeature("premium_plus", "whatsapp_otp"), true);
  assert.equal(hasPlanFeature("premium_plus", "whatsapp_expiry_reminders"), true);
  assert.equal(hasPlanFeature("premium_plus", "public_api"), true);
});

test("Legacy customers preserve access but do not receive WhatsApp by default", () => {
  assert.equal(normalizePlanCode("premium"), "legacy");
  assert.equal(getPlanEntitlements("legacy").memberLimit, null);
  assert.equal(hasPlanFeature("legacy", "attendance"), true);
  assert.equal(hasPlanFeature("legacy", "whatsapp_otp"), false);
});
