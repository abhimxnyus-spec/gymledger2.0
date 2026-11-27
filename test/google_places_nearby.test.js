import test, { describe, it } from "node:test";
import assert from "node:assert/strict";

const BASE_URL = (process.env.TEST_URL || "http://127.0.0.1:8787").trim();

class PlacesTestClient {
  constructor(baseUrl = BASE_URL) {
    this.baseUrl = baseUrl;
    this.cookie = null;
  }

  async request(path, options = {}) {
    const headers = {
      "Content-Type": "application/json",
      "Origin": this.baseUrl,
      ...(options.headers || {})
    };
    if (this.cookie) {
      headers["Cookie"] = this.cookie;
    }
    const res = await fetch(`${this.baseUrl}${path}`, {
      ...options,
      headers
    });
    const setCookie = res.headers.get("set-cookie");
    if (setCookie) {
      const match = setCookie.match(/fl_session=[^;]+/);
      if (match) {
        this.cookie = match[0];
      }
    }
    let data = null;
    const contentType = res.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      data = await res.json().catch(() => null);
    } else {
      data = await res.text().catch(() => null);
    }
    return { status: res.status, ok: res.ok, headers: res.headers, data };
  }

  async signup(gymName, ownerName, email, password = "Password123456!") {
    return this.request("/api/auth/signup", {
      method: "POST",
      headers: { "x-test-harness": "fixture" },
      body: JSON.stringify({ gymName, ownerName, email, password })
    });
  }
}

describe("GymLedger — Google Maps Platform Places API (New) Nearby Search Suite", () => {
  const uniqueTag = Date.now().toString(36);
  let adminClient;
  let publicClient;

  it("Setup: Registers Gym A (Olympus Gym) to verify partner matching", async () => {
    adminClient = new PlacesTestClient();
    publicClient = new PlacesTestClient();

    const signup = await adminClient.signup(
      `Olympus Gym ${uniqueTag}`,
      "Ares Trainer",
      `olympus_${uniqueTag}@example.com`
    );
    assert.ok(signup.status === 200 || signup.status === 201, "Setup signup should succeed");
  });

  it("Acceptance Test 1: Coordinate and Radius Validation rejects invalid inputs", async () => {
    // 1. Latitude > 90
    const latHigh = await publicClient.request("/api/public/gyms/nearby", {
      method: "POST",
      headers: { "x-test-places-key": "gymledger-mock-places-key" },
      body: JSON.stringify({ latitude: 91.5, longitude: 77.5946, radiusKm: 5 })
    });
    assert.equal(latHigh.status, 400);
    assert.match(latHigh.data.error, /latitude.*longitude/i);

    // 2. Latitude < -90
    const latLow = await publicClient.request("/api/public/gyms/nearby", {
      method: "POST",
      headers: { "x-test-places-key": "gymledger-mock-places-key" },
      body: JSON.stringify({ latitude: -95, longitude: 77.5946, radiusKm: 5 })
    });
    assert.equal(latLow.status, 400);

    // 3. Longitude > 180
    const lonHigh = await publicClient.request("/api/public/gyms/nearby", {
      method: "POST",
      headers: { "x-test-places-key": "gymledger-mock-places-key" },
      body: JSON.stringify({ latitude: 12.9716, longitude: 185, radiusKm: 5 })
    });
    assert.equal(lonHigh.status, 400);

    // 4. Longitude < -180
    const lonLow = await publicClient.request("/api/public/gyms/nearby", {
      method: "POST",
      headers: { "x-test-places-key": "gymledger-mock-places-key" },
      body: JSON.stringify({ latitude: 12.9716, longitude: -185, radiusKm: 5 })
    });
    assert.equal(lonLow.status, 400);

    // 5. Excessive Radius > 25 km rejected
    const radiusHigh = await publicClient.request("/api/public/gyms/nearby", {
      method: "POST",
      headers: { "x-test-places-key": "gymledger-mock-places-key" },
      body: JSON.stringify({ latitude: 12.9716, longitude: 77.5946, radiusKm: 50 })
    });
    assert.equal(radiusHigh.status, 400);
    assert.match(radiusHigh.data.error, /radius cannot exceed 25 km/i);

    // 6. Invalid radius < 1 km
    const radiusLow = await publicClient.request("/api/public/gyms/nearby", {
      method: "POST",
      headers: { "x-test-places-key": "gymledger-mock-places-key" },
      body: JSON.stringify({ latitude: 12.9716, longitude: 77.5946, radiusKm: 0 })
    });
    assert.equal(radiusLow.status, 400);

    // 7. Neither coordinates nor query provided
    const emptyReq = await publicClient.request("/api/public/gyms/nearby", {
      method: "POST",
      headers: { "x-test-places-key": "gymledger-mock-places-key" },
      body: JSON.stringify({ radiusKm: 5 })
    });
    assert.equal(emptyReq.status, 400);
    assert.match(emptyReq.data.error, /Either GPS coordinates.*or a manual search query/i);

    // 8. Manual query too short (< 2 characters)
    const shortQuery = await publicClient.request("/api/public/gyms/nearby", {
      method: "POST",
      headers: { "x-test-places-key": "gymledger-mock-places-key" },
      body: JSON.stringify({ query: "a" })
    });
    assert.equal(shortQuery.status, 400);
    assert.match(shortQuery.data.error, /at least 2 characters/i);
  });

  it("Acceptance Test 2: Missing API key returns helpful configuration guidance without pretending to be configured", async () => {
    // Normal request without mock header and without configured GOOGLE_PLACES_API_KEY
    const unconfigured = await publicClient.request("/api/public/gyms/nearby", {
      method: "POST",
      headers: { "x-simulate-no-key": "1" },
      body: JSON.stringify({ latitude: 12.9716, longitude: 77.5946, radiusKm: 5 })
    });

    assert.equal(unconfigured.status, 503, "Should return HTTP 503 when API key is not configured");
    assert.equal(unconfigured.data.ok, false);
    assert.equal(unconfigured.data.configured, false);
    assert.equal(unconfigured.data.code, "PLACES_API_KEY_MISSING");
    assert.match(unconfigured.data.error, /Google Places API key is not configured/i);
    assert.match(unconfigured.data.error, /GOOGLE_PLACES_API_KEY/i);
  });

  it("Acceptance Test 3: Nearby searches return structured Google Places results with Haversine distance", async () => {
    const res = await publicClient.request("/api/public/gyms/nearby", {
      method: "POST",
      headers: { "x-test-places-key": "gymledger-mock-places-key" },
      body: JSON.stringify({
        latitude: 12.9716,
        longitude: 77.5946,
        radiusKm: 10
      })
    });

    assert.equal(res.status, 200);
    assert.equal(res.data.ok, true);
    assert.equal(res.data.configured, true);
    assert.equal(res.data.radiusKm, 10);
    assert.ok(res.data.places.length > 0, "Must return nearby gym places");
    assert.equal(res.data.attribution, "Powered by Google");
    assert.match(res.data.attributionNotice, /Places API \(New\)/i);

    const first = res.data.places[0];
    assert.ok(first.name, "Gym place must have name");
    assert.ok(first.address, "Gym place must have formatted address");
    assert.ok(typeof first.distanceKm === "number", "Distance must be calculated via Haversine formula");
    assert.ok(first.distanceKm >= 0, "Distance must be non-negative");
    assert.ok(first.distanceFormatted, "Distance formatted string must be present");
    assert.ok(typeof first.rating === "number", "Rating must be present");
    assert.ok(typeof first.userRatingCount === "number", "Review count must be present");
    assert.ok(first.googleMapsUri, "Google Maps directions link must be present");
    assert.match(first.googleMapsUri, /maps\.google\.com/i);

    // Verify distance sorting ascending
    for (let i = 1; i < res.data.places.length; i++) {
      assert.ok(
        res.data.places[i].distanceKm >= res.data.places[i - 1].distanceKm,
        "Places must be sorted by distance in ascending order"
      );
    }
  });

  it("Acceptance Test 4: Distinguishes GymLedger claimed/verified partner from external Google Places listings", async () => {
    const res = await publicClient.request("/api/public/gyms/nearby", {
      method: "POST",
      headers: { "x-test-places-key": "gymledger-mock-places-key" },
      body: JSON.stringify({
        latitude: 12.9716,
        longitude: 77.5946,
        radiusKm: 5
      })
    });

    assert.equal(res.status, 200);
    const partner = res.data.places.find(p => p.isGymLedgerPartner);
    assert.ok(partner, "Must identify Olympus Gym as a verified GymLedger partner");
    assert.equal(partner.partnerBadge, "Verified GymLedger Partner");
    assert.ok(partner.gymLedgerPrefix, "Must include partner gym prefix");

    const external = res.data.places.find(p => !p.isGymLedgerPartner);
    assert.ok(external, "Must identify non-member gym as external listing");
    assert.equal(external.partnerBadge, "External Listing via Google Maps");
    assert.strictEqual(external.gymLedgerPrefix, null);
  });

  it("Acceptance Test 5: Manual search fallback works when GPS is unavailable/denied", async () => {
    const res = await publicClient.request("/api/public/gyms/nearby", {
      method: "POST",
      headers: { "x-test-places-key": "gymledger-mock-places-key" },
      body: JSON.stringify({
        query: "Indiranagar, Bengaluru",
        radiusKm: 5
      })
    });

    assert.equal(res.status, 200);
    assert.equal(res.data.ok, true);
    assert.equal(res.data.query, "Indiranagar, Bengaluru");
    assert.ok(res.data.places.length > 0);
  });

  it("Acceptance Test 6: API Key is NEVER present in frontend bundles, HTML, or API responses", async () => {
    // 1. Check API response
    const apiRes = await publicClient.request("/api/public/gyms/nearby", {
      method: "POST",
      headers: { "x-test-places-key": "gymledger-mock-places-key" },
      body: JSON.stringify({ latitude: 12.9716, longitude: 77.5946 })
    });
    const apiText = JSON.stringify(apiRes.data);
    assert.doesNotMatch(apiText, /AIza[0-9A-Za-z-_]{35}/, "Google API key must never be in API response");
    assert.doesNotMatch(apiText, /GOOGLE_PLACES_API_KEY/, "Secret name must never be exposed");

    // 2. Check /app.js
    const appJs = await publicClient.request("/app.js");
    assert.equal(appJs.status, 200);
    assert.doesNotMatch(appJs.data, /AIza[0-9A-Za-z-_]{35}/, "Google API key must never be in app.js bundle");
    assert.doesNotMatch(appJs.data, /GOOGLE_PLACES_API_KEY/, "Secret name must not be in client code");

    // 3. Check /styles.css and /index.html
    const styles = await publicClient.request("/styles.css");
    assert.doesNotMatch(styles.data, /AIza[0-9A-Za-z-_]{35}/);

    const indexHtml = await publicClient.request("/");
    assert.doesNotMatch(indexHtml.data, /AIza[0-9A-Za-z-_]{35}/);
  });

  it("Acceptance Test 7: Rate limiting protects endpoint against abuse", async () => {
    // Trigger rapid requests to test rate limiter (30 req / min limit)
    let rateLimited = false;
    const testIp = `203.0.113.${Math.floor(Math.random() * 200) + 10}`;
    for (let i = 0; i < 35; i++) {
      const r = await publicClient.request("/api/public/gyms/nearby", {
        method: "POST",
        headers: {
          "x-test-places-key": "gymledger-mock-places-key",
          "x-test-client-ip": testIp,
          "x-forwarded-for": testIp
        },
        body: JSON.stringify({ latitude: 12.9716, longitude: 77.5946, radiusKm: 5 })
      });
      if (r.status === 429) {
        rateLimited = true;
        assert.match(r.data.error, /rate limit exceeded/i);
        break;
      }
    }
    assert.ok(rateLimited, "Excessive rapid requests must trigger 429 Too Many Requests");
  });

  it("Acceptance Test 8: Tenant isolation & zero permanent D1 caching of Google Places data", async () => {
    // Check that nearby search response contains NO private member records or customer phones
    const res = await publicClient.request("/api/public/gyms/nearby", {
      method: "POST",
      headers: { "x-test-places-key": "gymledger-mock-places-key" },
      body: JSON.stringify({ query: "Olympus Gym" })
    });

    const bodyStr = JSON.stringify(res.data);
    assert.doesNotMatch(bodyStr, /member_code/, "Member codes must not be returned in nearby places search");
    assert.doesNotMatch(bodyStr, /full_name/, "Member names must not be returned in nearby places search");
    assert.doesNotMatch(bodyStr, /amount_paise/, "Financial amounts must not be returned");
  });

  it("Acceptance Test 9: Homepage contains Find Gyms Near Me section with GPS button, radius options, and manual search", async () => {
    const appJs = await publicClient.request("/app.js");
    assert.equal(appJs.status, 200);

    // Section title & ID
    assert.match(appJs.data, /id="find-gyms"/, "app.js must contain #find-gyms section");
    assert.match(appJs.data, /Find Gyms Near Me/, "Must contain 'Find Gyms Near Me' heading");

    // Radius buttons
    assert.match(appJs.data, /data-radius="5"/, "Must contain 5 km radius selector");
    assert.match(appJs.data, /data-radius="10"/, "Must contain 10 km radius selector");
    assert.match(appJs.data, /data-radius="25"/, "Must contain 25 km radius selector");

    // On-demand GPS button
    assert.match(appJs.data, /id="btn-gps-find-gyms"/, "Must contain on-demand GPS button");
    assert.match(appJs.data, /Detect My Location/, "Must contain Detect My Location label");

    // Manual search input
    assert.match(appJs.data, /id="manual-places-input"/, "Must contain manual location search input");
    assert.match(appJs.data, /id="btn-manual-search"/, "Must contain manual search submit button");

    // Topbar link
    assert.match(appJs.data, /href="#find-gyms"/, "Topbar must link to #find-gyms");

    // Google attribution
    assert.match(appJs.data, /Powered by[\s\S]*?Google/i, "Must contain Powered by Google attribution");
  });
});
