/**
 * GymLedger Regional Monitoring & Error Telemetry Engine
 * 
 * Tracks errors, latency, and gateway health tagged by country and edge location.
 * Allows instant detection of region-specific issues (e.g. UPI timeouts in India,
 * webhook latency in the US, or localized CDN routing faults).
 */

// In-memory sliding window stats per region (Worker lifecycle)
const regionalMetrics = new Map();

/**
 * Extract regional context from Cloudflare request headers
 * @param {Request} request 
 * @returns {object}
 */
export function extractRegionalContext(request) {
  const headers = request.headers;
  return {
    country: (headers.get("CF-IPCountry") || headers.get("x-vercel-ip-country") || "UNKNOWN").toUpperCase(),
    colo: headers.get("cf-ray") ? headers.get("cf-ray").split("-")[1] || "UNKNOWN" : "UNKNOWN",
    rayId: headers.get("cf-ray") || `local-${crypto.randomUUID()}`,
    ip: headers.get("CF-Connecting-IP") || headers.get("x-forwarded-for") || "127.0.0.1",
    asn: headers.get("CF-Connecting-ASN") || "UNKNOWN",
    userAgent: headers.get("user-agent") || ""
  };
}

/**
 * Record a regional event / metric
 * @param {object} params
 * @param {string} params.country - ISO country code
 * @param {string} params.eventType - e.g. "api_request", "payment_attempt", "payment_failure", "error"
 * @param {number} [params.durationMs] - latency
 * @param {string} [params.gatewayId] - optional gateway tag
 * @param {number} [params.statusCode] - HTTP status
 */
export function recordRegionalMetric({ country = "UNKNOWN", eventType, durationMs = 0, gatewayId = null, statusCode = 200 }) {
  const normalizedCountry = country.toUpperCase();
  if (!regionalMetrics.has(normalizedCountry)) {
    regionalMetrics.set(normalizedCountry, {
      totalRequests: 0,
      errors: 0,
      paymentAttempts: 0,
      paymentFailures: 0,
      durations: [],
      lastUpdated: Date.now()
    });
  }

  const stats = regionalMetrics.get(normalizedCountry);
  stats.totalRequests++;
  stats.lastUpdated = Date.now();

  if (statusCode >= 500 || eventType === "error") {
    stats.errors++;
  }

  if (eventType === "payment_attempt") {
    stats.paymentAttempts++;
  } else if (eventType === "payment_failure") {
    stats.paymentFailures++;
  }

  if (durationMs > 0) {
    stats.durations.push(durationMs);
    if (stats.durations.length > 100) stats.durations.shift();
  }
}

/**
 * Capture an exception with full regional metadata
 * Formatted for Cloudflare Logpush, OpenTelemetry, Sentry, or Loki
 * @param {Error | any} error 
 * @param {Request} request 
 * @param {object} [extraTags] 
 */
export function captureRegionalException(error, request, extraTags = {}) {
  const geo = request ? extractRegionalContext(request) : { country: "UNKNOWN", colo: "UNKNOWN", rayId: "N/A" };
  
  const payload = {
    level: "error",
    timestamp: new Date().toISOString(),
    message: error?.message || String(error),
    stack: error?.stack,
    geo: {
      country: geo.country,
      colo: geo.colo,
      rayId: geo.rayId,
      asn: geo.asn
    },
    tags: {
      service: "gymledger-api",
      environment: extraTags.env || "production",
      gymId: extraTags.gymId || null,
      subsystem: extraTags.subsystem || "core",
      gatewayId: extraTags.gatewayId || null,
      ...extraTags
    }
  };

  // Record metric
  recordRegionalMetric({
    country: geo.country,
    eventType: "error",
    statusCode: 500,
    gatewayId: extraTags.gatewayId
  });

  // Emits structured JSON log for log aggregators (Datadog, Loki, Axiom, Cloudflare Logpush)
  console.error(`[REGIONAL_ALERT][${geo.country}][${geo.colo}]`, JSON.stringify(payload));
  return payload;
}

/**
 * Check if a country is currently experiencing an abnormal outage / degradation
 * @param {string} country 
 * @returns {{ degraded: boolean, reason?: string, errorRate?: number }}
 */
export function checkRegionalHealth(country = "UNKNOWN") {
  const stats = regionalMetrics.get(country.toUpperCase());
  if (!stats || stats.totalRequests < 10) {
    return { degraded: false };
  }

  const errorRate = stats.errors / stats.totalRequests;
  if (errorRate > 0.20) { // Over 20% errors in sliding window
    return {
      degraded: true,
      reason: `High error rate (${(errorRate * 100).toFixed(1)}%) in region ${country}`,
      errorRate
    };
  }

  if (stats.paymentAttempts >= 5) {
    const paymentFailureRate = stats.paymentFailures / stats.paymentAttempts;
    if (paymentFailureRate > 0.50) {
      return {
        degraded: true,
        reason: `Elevated payment failure rate (${(paymentFailureRate * 100).toFixed(1)}%) in region ${country}`,
        paymentFailureRate
      };
    }
  }

  return { degraded: false, errorRate };
}

/**
 * Read current regional metrics snapshot
 */
export function getRegionalMetricsSnapshot() {
  const result = {};
  for (const [country, stats] of regionalMetrics.entries()) {
    const avgLatency = stats.durations.length 
      ? Math.round(stats.durations.reduce((a, b) => a + b, 0) / stats.durations.length)
      : 0;

    result[country] = {
      totalRequests: stats.totalRequests,
      errors: stats.errors,
      errorRate: stats.totalRequests > 0 ? (stats.errors / stats.totalRequests) : 0,
      paymentAttempts: stats.paymentAttempts,
      paymentFailures: stats.paymentFailures,
      avgLatencyMs: avgLatency,
      lastUpdated: new Date(stats.lastUpdated).toISOString()
    };
  }
  return result;
}
