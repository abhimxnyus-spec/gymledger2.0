/**
 * GymLedger Multi-Region & Data Residency Strategy Engine
 * 
 * Enforces strict compliance with data sovereignty regulations:
 * - India DPDP Act 2023 (Digital Personal Data Protection)
 * - EU GDPR (Regulation EU 2016/679 - Chapter V data transfers)
 * - US State Privacy Acts (CCPA/CPRA)
 * 
 * Tenant data residency partitions:
 * - `IN_MUMBAI`: Data stored strictly within India (D1 / Postgres Mumbai)
 * - `EU_FRANKFURT`: Data stored strictly within EU (D1 / Postgres Frankfurt)
 * - `US_EAST`: Data stored within North America (D1 / Postgres N. Virginia)
 * - `GLOBAL`: Default distributed Cloudflare global read replication
 */

export const DATA_RESIDENCY_REGIONS = {
  IN_MUMBAI: {
    id: "IN_MUMBAI",
    name: "India (Mumbai)",
    primaryJurisdiction: "IN",
    applicableLaws: ["DPDP Act 2023", "IT Act 2000"],
    d1LocationHint: "apac",
    storageBucket: "gymledger-photos-in",
    allowedCrossBorderExport: false
  },
  EU_FRANKFURT: {
    id: "EU_FRANKFURT",
    name: "European Union (Frankfurt)",
    primaryJurisdiction: "EU",
    applicableLaws: ["GDPR", "ePrivacy Directive"],
    d1LocationHint: "weur",
    storageBucket: "gymledger-photos-eu",
    allowedCrossBorderExport: false
  },
  US_EAST: {
    id: "US_EAST",
    name: "United States (N. Virginia)",
    primaryJurisdiction: "US",
    applicableLaws: ["CCPA/CPRA", "VCDPA"],
    d1LocationHint: "enam",
    storageBucket: "gymledger-photos-us",
    allowedCrossBorderExport: true
  },
  GLOBAL: {
    id: "GLOBAL",
    name: "Global Edge Network",
    primaryJurisdiction: "GLOBAL",
    applicableLaws: [],
    d1LocationHint: "auto",
    storageBucket: "gymledger-photos-global",
    allowedCrossBorderExport: true
  }
};

/**
 * Determine the appropriate data residency region for a new or existing gym workspace
 * @param {string} countryCode - ISO 2-letter country code
 * @param {string} [explicitPreference] - Explicit user choice during onboarding
 * @returns {typeof DATA_RESIDENCY_REGIONS[keyof typeof DATA_RESIDENCY_REGIONS]}
 */
export function resolveDataResidencyRegion(countryCode = "IN", explicitPreference = null) {
  if (explicitPreference && DATA_RESIDENCY_REGIONS[explicitPreference]) {
    return DATA_RESIDENCY_REGIONS[explicitPreference];
  }

  const code = (countryCode || "").toUpperCase();
  if (code === "IN") {
    return DATA_RESIDENCY_REGIONS.IN_MUMBAI;
  }
  if (["DE", "FR", "IT", "ES", "NL", "BE", "SE", "PL", "AT", "IE"].includes(code)) {
    return DATA_RESIDENCY_REGIONS.EU_FRANKFURT;
  }
  if (["US", "CA", "MX"].includes(code)) {
    return DATA_RESIDENCY_REGIONS.US_EAST;
  }

  return DATA_RESIDENCY_REGIONS.GLOBAL;
}

/**
 * Validates whether an export or external sync action complies with the gym's data residency policy
 * @param {string} gymResidencyRegion - e.g. "IN_MUMBAI"
 * @param {string} targetCountry - Destination country code
 * @returns {{ allowed: boolean, reason?: string }}
 */
export function validateCrossBorderTransfer(gymResidencyRegion, targetCountry) {
  const config = DATA_RESIDENCY_REGIONS[gymResidencyRegion] || DATA_RESIDENCY_REGIONS.GLOBAL;

  if (config.id === "IN_MUMBAI" && targetCountry.toUpperCase() !== "IN") {
    return {
      allowed: false,
      reason: "Gym data residency is locked to India under DPDP compliance. Cross-border transfer restricted."
    };
  }

  if (config.id === "EU_FRANKFURT" && !["DE", "FR", "IT", "ES", "NL", "BE", "SE", "PL", "AT", "IE", "EU"].includes(targetCountry.toUpperCase())) {
    return {
      allowed: false,
      reason: "Gym data residency is locked to European Union under GDPR Chapter V. Cross-border transfer requires adequacy decision or standard contractual clauses."
    };
  }

  return { allowed: true };
}
