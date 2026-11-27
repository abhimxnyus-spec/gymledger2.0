/**
 * GymLedger Regional Configuration Data Engine
 * 
 * Central data registry for multi-region operations:
 * 1. Tax Rules & Formulas (India GST, US Sales Tax, UK/EU VAT, AU GST)
 * 2. Payment Gateway capabilities & supported rail registry
 * 3. Regional Public & Banking Holidays (used for grace periods & dispatch windows)
 * 
 * ALL regional behavior is data-driven; no hardcoded branch statements in application code.
 */

export const REGIONAL_CONFIG = {
  IN: {
    countryCode: "IN",
    countryName: "India",
    currency: "INR",
    currencySymbol: "₹",
    locale: "en-IN",
    timeZone: "Asia/Kolkata",
    taxRules: {
      system: "GST",
      serviceCode: "SAC 999723", // Physical fitness center & health club services
      standardRate: 0.18, // 18% GST
      isPriceInclusive: true, // In India, consumer retail prices are normally inclusive of GST
      taxIdLabel: "GSTIN",
      taxIdRegex: "^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$",
      components: {
        intraState: [
          { name: "CGST", rate: 0.09 },
          { name: "SGST", rate: 0.09 }
        ],
        interState: [
          { name: "IGST", rate: 0.18 }
        ]
      }
    },
    paymentGateways: [
      {
        id: "upi_direct",
        name: "UPI QR & Dynamic Intent",
        type: "instant",
        methods: ["upi_intent", "upi_qr", "phonepe", "gpay", "paytm"],
        zeroTransactionFee: true,
        settlementDays: 0, // Real-time settlement directly into gym bank account
        isActive: true
      },
      {
        id: "razorpay",
        name: "Razorpay Payments",
        type: "aggregator",
        methods: ["cards", "netbanking", "wallets"],
        settlementDays: 2,
        isActive: false
      }
    ],
    holidays: [
      // 2026 Gazetted & Banking Holidays (ISO YYYY-MM-DD)
      "2026-01-26", // Republic Day
      "2026-03-03", // Holi
      "2026-03-20", // Eid-ul-Fitr
      "2026-04-14", // Ambedkar Jayanti
      "2026-05-01", // May Day / Maharashtra Day
      "2026-08-15", // Independence Day
      "2026-09-04", // Janmashtami
      "2026-10-02", // Gandhi Jayanti
      "2026-10-20", // Dussehra
      "2026-11-08", // Diwali (Lakshmi Puja)
      "2026-11-24", // Guru Nanak Jayanti
      "2026-12-25"  // Christmas
    ]
  },

  US: {
    countryCode: "US",
    countryName: "United States",
    currency: "USD",
    currencySymbol: "$",
    locale: "en-US",
    timeZone: "America/New_York",
    taxRules: {
      system: "SALES_TAX",
      serviceCode: "NAICS 713940", // Fitness and Recreational Sports Centers
      standardRate: 0.00, // Varies by state/nexus; gym services exempt in several states
      isPriceInclusive: false, // US retail is quoted pre-tax
      taxIdLabel: "EIN / Tax ID",
      taxIdRegex: "^[0-9]{2}-[0-9]{7}$",
      components: {
        stateTax: true,
        localTax: true
      }
    },
    paymentGateways: [
      {
        id: "stripe_us",
        name: "Stripe US",
        type: "aggregator",
        methods: ["visa", "mastercard", "amex", "apple_pay", "google_pay", "ach_debit"],
        settlementDays: 2,
        isActive: false
      }
    ],
    holidays: [
      // 2026 US Federal Reserve & Banking Holidays
      "2026-01-01", // New Year's Day
      "2026-01-19", // Martin Luther King Jr. Day
      "2026-02-16", // Washington's Birthday (Presidents' Day)
      "2026-05-25", // Memorial Day
      "2026-06-19", // Juneteenth
      "2026-07-04", // Independence Day
      "2026-09-07", // Labor Day
      "2026-10-12", // Columbus Day
      "2026-11-11", // Veterans Day
      "2026-11-26", // Thanksgiving Day
      "2026-12-25"  // Christmas Day
    ]
  },

  GB: {
    countryCode: "GB",
    countryName: "United Kingdom",
    currency: "GBP",
    currencySymbol: "£",
    locale: "en-GB",
    timeZone: "Europe/London",
    taxRules: {
      system: "VAT",
      serviceCode: "SIC 93130",
      standardRate: 0.20, // 20% Standard VAT
      isPriceInclusive: true,
      taxIdLabel: "VAT Number",
      taxIdRegex: "^GB[0-9]{9}$",
      components: {
        standardVat: 0.20
      }
    },
    paymentGateways: [
      {
        id: "stripe_uk",
        name: "Stripe UK",
        type: "aggregator",
        methods: ["cards", "bacs_direct_debit", "apple_pay"],
        settlementDays: 3,
        isActive: false
      }
    ],
    holidays: [
      "2026-01-01", // New Year's Day
      "2026-04-03", // Good Friday
      "2026-04-06", // Easter Monday
      "2026-05-04", // Early May Bank Holiday
      "2026-05-25", // Spring Bank Holiday
      "2026-08-31", // Summer Bank Holiday
      "2026-12-25", // Christmas Day
      "2026-12-28"  // Boxing Day (substitute)
    ]
  },

  AU: {
    countryCode: "AU",
    countryName: "Australia",
    currency: "AUD",
    currencySymbol: "A$",
    locale: "en-AU",
    timeZone: "Australia/Sydney",
    taxRules: {
      system: "GST",
      serviceCode: "ANZSIC 9111",
      standardRate: 0.10, // 10% Australian GST
      isPriceInclusive: true,
      taxIdLabel: "ABN",
      taxIdRegex: "^[0-9]{11}$",
      components: {
        gst: 0.10
      }
    },
    paymentGateways: [
      {
        id: "stripe_au",
        name: "Stripe AU",
        type: "aggregator",
        methods: ["cards", "becs_direct_debit", "apple_pay"],
        settlementDays: 2,
        isActive: false
      }
    ],
    holidays: [
      "2026-01-01",
      "2026-01-26", // Australia Day
      "2026-04-03",
      "2026-04-06",
      "2026-04-25", // Anzac Day
      "2026-06-08", // King's Birthday
      "2026-12-25",
      "2026-12-26"
    ]
  }
};

export const DEFAULT_REGION = REGIONAL_CONFIG.IN;

/**
 * Get full regional configuration data for a country code
 * @param {string} countryCode
 */
export function getRegionConfig(countryCode = "IN") {
  const code = (countryCode || "").toUpperCase();
  return REGIONAL_CONFIG[code] || REGIONAL_CONFIG.US || DEFAULT_REGION;
}

/**
 * Check if a given date is a banking/public holiday in the specified region
 * @param {Date | string} date 
 * @param {string} countryCode 
 * @returns {boolean}
 */
export function isRegionalHoliday(date, countryCode = "IN") {
  const config = getRegionConfig(countryCode);
  const dateObj = typeof date === "string" ? new Date(date) : date;
  if (isNaN(dateObj.getTime())) return false;
  
  const isoDate = dateObj.toISOString().split("T")[0];
  return config.holidays.includes(isoDate);
}

/**
 * Determine the next business day (skips weekends and regional holidays)
 * @param {Date | string} date 
 * @param {string} countryCode 
 * @returns {string} ISO Date string YYYY-MM-DD
 */
export function getNextBusinessDay(date, countryCode = "IN") {
  const config = getRegionConfig(countryCode);
  const cur = new Date(typeof date === "string" ? date : date.toISOString());
  
  // Advance by 1 day initially
  cur.setUTCDate(cur.getUTCDate() + 1);

  while (true) {
    const dayOfWeek = cur.getUTCDay(); // 0 is Sunday, 6 is Saturday
    const isWeekend = (dayOfWeek === 0 || dayOfWeek === 6);
    const isoDate = cur.toISOString().split("T")[0];
    const isHoliday = config.holidays.includes(isoDate);

    if (!isWeekend && !isHoliday) {
      return isoDate;
    }
    cur.setUTCDate(cur.getUTCDate() + 1);
  }
}

/**
 * Calculate regional tax breakdown on a monetary amount in minor units
 * @param {number} amountMinorUnits - Amount in cents or paise
 * @param {string} countryCode - ISO country code
 * @param {boolean} [isInterstate=false] - Applicable for India GST (CGST+SGST vs IGST)
 */
export function calculateRegionalTax(amountMinorUnits, countryCode = "IN", isInterstate = false) {
  const config = getRegionConfig(countryCode);
  const tax = config.taxRules;

  if (tax.system === "GST" && config.countryCode === "IN") {
    const rate = tax.standardRate; // 0.18
    let taxableAmount, taxAmount;
    
    if (tax.isPriceInclusive) {
      // Amount includes 18% GST -> taxable = amount / 1.18
      taxableAmount = Math.round(amountMinorUnits / (1 + rate));
      taxAmount = amountMinorUnits - taxableAmount;
    } else {
      taxableAmount = amountMinorUnits;
      taxAmount = Math.round(amountMinorUnits * rate);
    }

    if (isInterstate) {
      return {
        system: "GST",
        isInclusive: tax.isPriceInclusive,
        taxableAmount,
        totalTax: taxAmount,
        totalWithTax: taxableAmount + taxAmount,
        breakdown: [
          { component: "IGST", rate: "18%", amount: taxAmount }
        ]
      };
    } else {
      const halfTax = Math.round(taxAmount / 2);
      const otherHalf = taxAmount - halfTax;
      return {
        system: "GST",
        isInclusive: tax.isPriceInclusive,
        taxableAmount,
        totalTax: taxAmount,
        totalWithTax: taxableAmount + taxAmount,
        breakdown: [
          { component: "CGST", rate: "9%", amount: halfTax },
          { component: "SGST", rate: "9%", amount: otherHalf }
        ]
      };
    }
  }

  // Fallback for standard VAT / general tax
  const rate = tax.standardRate;
  const taxAmount = Math.round(amountMinorUnits * rate);
  return {
    system: tax.system,
    isInclusive: tax.isPriceInclusive,
    taxableAmount: amountMinorUnits,
    totalTax: taxAmount,
    totalWithTax: amountMinorUnits + taxAmount,
    breakdown: [
      { component: tax.system, rate: `${(rate * 100).toFixed(0)}%`, amount: taxAmount }
    ]
  };
}
