/**
 * Single Source of Truth for GymLedger Pricing Plans
 * Used by:
 * - Logged-in owner Subscription page (subscriptionPage)
 * - Public landing page #pricing section
 * - Public /pricing route
 * - Server-side /pricing SEO Offer schema in src/index.js
 */
(function (root) {
  const GYMLEDGER_PLANS = [
    {
      id: "basic",
      name: "Basic Studio",
      badgeText: "Starter",
      badgeClass: "starter",
      price: "₹149",
      priceNumeric: "149",
      currency: "INR",
      interval: "/ month",
      billingDuration: "P1M",
      description: "Ideal for single personal trainers or new boutique gyms.",
      featuresTitle: "What's included:",
      featured: false,
      features: [
        { text: "Unlimited active gym members", strong: false },
        { text: "Camera & QR front-desk attendance check-in", strong: false },
        { text: "Digital fee collection & PDF receipts", strong: false },
        { text: "Membership expiry & pending dues warnings", strong: false },
        { text: "1 front-desk staff / receptionist login", strong: false }
      ]
    },
    {
      id: "pro",
      name: "Pro Annual ⚡",
      badgeText: "Recommended",
      badgeClass: "recommended",
      price: "₹1,299",
      priceNumeric: "1299",
      currency: "INR",
      interval: "/ year",
      billingDuration: "P1Y",
      description: "Everything for thriving gyms with stock inventory & staff (₹108/mo).",
      featuresTitle: "Everything in Basic, plus:",
      featured: true,
      features: [
        { text: "Everything in Basic Studio", strong: true },
        { text: "Gym shop & supplement inventory ledger", strong: false },
        { text: "Monthly revenue collection & profit analytics", strong: false },
        { text: "Trainer schedules & client assignments", strong: false },
        { text: "Up to 5 front-desk staff accounts", strong: false },
        { text: "Priority 24/7 WhatsApp concierge support", strong: false }
      ]
    },
    {
      id: "premium_plus",
      name: "Premium Plus 🚀",
      badgeText: "Multi-Branch",
      badgeClass: "multi",
      price: "₹2,999",
      priceNumeric: "2999",
      currency: "INR",
      interval: "/ month",
      billingDuration: "P1M",
      description: "Designed for high-volume gym chains and multi-location franchises.",
      featuresTitle: "Everything in Pro, plus:",
      featured: false,
      features: [
        { text: "Everything in Pro Annual", strong: true },
        { text: "Multi-branch centralized management", strong: false },
        { text: "Automated WhatsApp fee renewal reminders", strong: false },
        { text: "Custom branded member web portal", strong: false },
        { text: "Unlimited staff logins & audit logs", strong: false },
        { text: "Developer REST API access", strong: false }
      ]
    }
  ];

  root.GYMLEDGER_PLANS = GYMLEDGER_PLANS;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { GYMLEDGER_PLANS };
  }
})(typeof globalThis !== "undefined" ? globalThis : this);
