/**
 * GymLedger server-side plan entitlements.
 * Import this module in src/index.js and enforce it in API handlers.
 * Never rely on frontend visibility alone for access control.
 */
export const PLAN_CATALOG = Object.freeze({
  basic: Object.freeze({
    code: "basic", name: "Basic", memberLimit: null,
    features: Object.freeze([
      "member_management", "member_profiles", "membership_plans",
      "fee_management", "automatic_fee_entry", "attendance",
      "expiry_tracking", "pending_dues", "basic_reports", "digital_receipts"
    ])
  }),
  pro: Object.freeze({
    code: "pro", name: "Pro", memberLimit: null,
    features: Object.freeze([
      "member_management", "member_profiles", "membership_plans",
      "fee_management", "automatic_fee_entry", "attendance",
      "expiry_tracking", "pending_dues", "basic_reports", "digital_receipts",
      "gym_shop", "inventory", "quick_billing", "expense_management",
      "trainer_management", "workout_assignments", "member_progress",
      "trial_customers", "membership_freeze", "absent_member_tracking",
      "advanced_reports", "pdf_exports", "staff_accounts_3", "priority_email_support"
    ])
  }),
  premium_plus: Object.freeze({
    code: "premium_plus", name: "Premium Plus", memberLimit: null,
    features: Object.freeze([
      "member_management", "member_profiles", "membership_plans",
      "fee_management", "automatic_fee_entry", "attendance",
      "expiry_tracking", "pending_dues", "basic_reports", "digital_receipts",
      "gym_shop", "inventory", "quick_billing", "expense_management",
      "trainer_management", "workout_assignments", "member_progress",
      "trial_customers", "membership_freeze", "absent_member_tracking",
      "advanced_reports", "pdf_exports", "staff_accounts_3", "priority_email_support",
      "whatsapp_otp", "whatsapp_expiry_reminders", "whatsapp_payment_confirmation",
      "whatsapp_delivery_logs", "multiple_branches", "public_gym_website",
      "advanced_analytics", "public_api", "webhooks", "advanced_exports",
      "backup_controls", "staff_activity_logs", "priority_support"
    ])
  }),
  // Preserve existing customers until an administrator explicitly migrates them.
  legacy: Object.freeze({
    code: "legacy", name: "Legacy", memberLimit: null,
    features: Object.freeze(["*"])
  })
});

export function normalizePlanCode(value) {
  const code = String(value || "").trim().toLowerCase();
  if (["basic", "pro", "premium_plus", "legacy"].includes(code)) return code;
  // Map historical paid plan labels without silently granting WhatsApp.
  if (["premium", "monthly", "yearly", "annual"].includes(code)) return "legacy";
  return "basic";
}

export function getPlanEntitlements(planCode) {
  return PLAN_CATALOG[normalizePlanCode(planCode)];
}

export function hasPlanFeature(planCode, feature) {
  const features = getPlanEntitlements(planCode).features;
  if (normalizePlanCode(planCode) === "legacy" && String(feature).startsWith("whatsapp_")) return false;
  return features.includes("*") || features.includes(feature);
}

export function getPlanMemberLimit(planCode) {
  return null;
}

export function canAddMember(planCode, activeMemberCount) {
  return true;
}

export function assertPlanFeature(planCode, feature) {
  if (!hasPlanFeature(planCode, feature)) {
    const error = new Error("This feature is not available in your current GymLedger plan.");
    error.code = "PLAN_UPGRADE_REQUIRED";
    error.status = 402;
    throw error;
  }
}
