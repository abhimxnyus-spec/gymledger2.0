/**
 * GymLedger three-tier pricing configuration.
 * India pricing is authoritative for the selected launch plans.
 * International pricing is intentionally left on the existing schedule until
 * the owner confirms international price points.
 */
export const COOKIE_NAME = "gym_pricing_country";

const INDIA_PLANS = {
  basic: {
    id: "basic", code: "basic", name: "Basic", interval: "month",
    amountMinor: 14900, currency: "INR", formattedPrice: "₹149",
    billingLabel: "Per Month", description: "Essential tools for small gyms.",
    memberLimit: null, buttonText: "Choose Basic", isPopular: false,
    features: [
      "Unlimited active members", "Member profiles and unique Gym Member ID",
      "Membership plans and expiry tracking", "Fee collection and payment records",
      "Automatic fee entry", "Daily attendance and quick check-in",
      "Pending and overdue fee tracking", "Basic dashboard and monthly collection summary",
      "Digital receipts", "Member search"
    ]
  },
  pro: {
    id: "pro", code: "pro", name: "Pro", interval: "year",
    amountMinor: 129900, currency: "INR", formattedPrice: "₹1,299",
    billingLabel: "Per Year", description: "Advanced operations for growing gyms.",
    memberLimit: null, buttonText: "Choose Pro", isPopular: true,
    badge: "Best Value",
    features: [
      "Everything in Basic", "Unlimited active members",
      "Gym Shop and product inventory", "Quick billing and sales receipts",
      "Expense management", "Trainer management and workout assignments",
      "Member progress tracking", "Trial customer management",
      "Membership freeze management", "Absent member tracking",
      "Advanced collection reports and PDF exports",
      "Up to 3 staff/receptionist accounts", "Priority email support"
    ]
  },
  premium_plus: {
    id: "premium_plus", code: "premium_plus", name: "Premium Plus", interval: "month",
    amountMinor: 299900, currency: "INR", formattedPrice: "₹2,999",
    billingLabel: "Per Month", description: "Complete gym operations and WhatsApp automation.",
    memberLimit: null, buttonText: "Choose Premium Plus", isPopular: false,
    badge: "Full Access",
    features: [
      "Everything in Pro", "Unlimited active members",
      "WhatsApp OTP verification (usage allowance applies)",
      "2-day-before and expiry-day WhatsApp reminders",
      "Automatic successful fee-renewal confirmation",
      "WhatsApp delivery logs and retry tracking",
      "Multiple gym branches", "Public gym website and gym profile",
      "Advanced business analytics", "API access and webhooks",
      "Advanced data exports and backup controls",
      "Extended staff access and activity logs", "Priority support"
    ]
  }
};

const INTERNATIONAL_PLANS = {
  basic: {
    id: "basic", code: "basic", name: "Basic", interval: "month",
    amountMinor: 900, currency: "USD", formattedPrice: "$9",
    billingLabel: "Per Month", description: "Essential gym management.",
    memberLimit: null, buttonText: "Choose Basic", isPopular: false,
    features: ["Unlimited active members", "Member management", "Attendance",
      "Membership expiry tracking", "Payment records", "Basic dashboard"]
  },
  pro: {
    id: "pro", code: "pro", name: "Pro", interval: "year",
    amountMinor: 8000, currency: "USD", formattedPrice: "$80",
    billingLabel: "Per Year", description: "Advanced gym operations.",
    memberLimit: null, buttonText: "Choose Pro", isPopular: true,
    features: ["Everything in Basic", "Unlimited active members",
      "Gym Shop", "Expenses", "Trainer management", "Advanced reports"]
  },
  premium_plus: {
    id: "premium_plus", code: "premium_plus", name: "Premium Plus", interval: "month",
    amountMinor: 2900, currency: "USD", formattedPrice: "$29",
    billingLabel: "Per Month", description: "Advanced automation and business tools.",
    memberLimit: null, buttonText: "Choose Premium Plus", isPopular: false,
    features: ["Everything in Pro", "Unlimited active members",
      "WhatsApp automation where available", "Multiple branches",
      "Public gym website", "API and webhooks"]
  }
};

export const BASE_PRICING = {
  IN: {
    country: "IN", countryName: "India", countryCode: "IN",
    currency: "INR", symbol: "₹", locale: "en-IN", plans: INDIA_PLANS
  },
  DEFAULT: {
    country: "US", countryName: "United States & International",
    currency: "USD", symbol: "$", locale: "en-US", plans: INTERNATIONAL_PLANS
  }
};

export function formatMinorUnits(minorUnits, currency = "INR", locale = null) {
  const divisor = currency === "JPY" || currency === "KRW" ? 1 : 100;
  const targetLocale = locale || (currency === "INR" ? "en-IN" : "en-US");
  return new Intl.NumberFormat(targetLocale, {
    style: "currency", currency,
    minimumFractionDigits: Number(minorUnits || 0) % divisor ? 2 : 0,
    maximumFractionDigits: 2
  }).format(Number(minorUnits || 0) / divisor);
}

export function getPricingForCountry(countryCode) {
  const base = countryCode && String(countryCode).trim().toUpperCase() === "IN"
    ? BASE_PRICING.IN : BASE_PRICING.DEFAULT;
  const plans = Object.fromEntries(
    Object.entries(base.plans).map(([key, plan]) => [key, { ...plan }])
  );
  // Aliases for backward compatibility
  plans.monthly = plans.basic;
  plans.yearly = plans.pro;
  return {
    country: base.country, countryName: base.countryName,
    currency: base.currency, symbol: base.symbol, locale: base.locale,
    monthlyMinorUnit: plans.basic.amountMinor,
    yearlyMinorUnit: plans.pro.amountMinor,
    plans
  };
}

export function getFormattedPricing(countryCode) {
  const config = getPricingForCountry(countryCode);
  const canonicalKeys = ["basic", "pro", "premium_plus"];
  const plans = canonicalKeys.map(k => config.plans[k]).filter(Boolean).map(plan => ({
    ...plan,
    formattedPrice: formatMinorUnits(plan.amountMinor, config.currency, config.locale),
    priceSuffix: plan.interval === "year" ? "/year" : "/month",
    savingsText: null
  }));
  return {
    country: config.country, countryName: config.countryName,
    currency: config.currency, symbol: config.symbol,
    monthlyMinorUnit: config.monthlyMinorUnit,
    yearlyMinorUnit: config.yearlyMinorUnit,
    monthlyFormatted: `${formatMinorUnits(config.monthlyMinorUnit, config.currency, config.locale)}/month`,
    yearlyFormatted: `${formatMinorUnits(config.yearlyMinorUnit, config.currency, config.locale)}/year`,
    rawMonthlyFormatted: formatMinorUnits(config.monthlyMinorUnit, config.currency, config.locale),
    rawYearlyFormatted: formatMinorUnits(config.yearlyMinorUnit, config.currency, config.locale),
    plans,
    regions: [
      { code: "IN", name: "India", currency: "INR", symbol: "₹" },
      { code: "US", name: "United States & International", currency: "USD", symbol: "$" }
    ]
  };
}
