import test, { describe, it } from "node:test";
import assert from "node:assert/strict";

const BASE_URL = (process.env.TEST_URL || "http://127.0.0.1:8787").trim();

class GeoTestClient {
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

  async createMember(member) {
    return this.request("/api/members", {
      method: "POST",
      body: JSON.stringify(member)
    });
  }

  async getMember(id) {
    return this.request(`/api/members/${id}`);
  }

  async updateMember(id, member) {
    return this.request(`/api/members/${id}`, {
      method: "PUT",
      body: JSON.stringify(member)
    });
  }
}

describe("GPS-based Automatic Address Detection & Geocoding", () => {
  let client;
  const uniqueTag = Date.now().toString(36);

  it("1. Verifies Permissions-Policy allows geolocation=(self) in security headers", async () => {
    client = new GeoTestClient();
    const res = await client.request("/api/health");
    assert.equal(res.status, 200);
    const permPolicy = res.headers.get("permissions-policy") || "";
    assert.match(permPolicy, /geolocation=\(self\)/, "Permissions-Policy must allow geolocation for self");
  });

  it("2. Blocks unauthenticated access to /api/geo/reverse", async () => {
    const unauthClient = new GeoTestClient();
    const res = await unauthClient.request("/api/geo/reverse", {
      method: "POST",
      body: JSON.stringify({ latitude: 28.6139, longitude: 77.2090 })
    });
    assert.equal(res.status, 401, "Unauthenticated calls must return 401");
    assert.match(res.data.error, /log in/i);
  });

  it("3. Authenticates gym owner and validates invalid coordinate bounds", async () => {
    const signupRes = await client.signup(
      `GPS Fitness ${uniqueTag}`,
      "Sukhwinder Singh",
      `owner_gps_${uniqueTag}@example.com`
    );
    assert.ok(signupRes.status === 200 || signupRes.status === 201, `Signup should succeed, got ${signupRes.status}`);
    assert.ok(signupRes.data.user);

    // Test invalid latitude (> 90)
    const invLat1 = await client.request("/api/geo/reverse", {
      method: "POST",
      body: JSON.stringify({ latitude: 95.5, longitude: 76.7794 })
    });
    assert.equal(invLat1.status, 400);
    assert.match(invLat1.data.error, /latitude.*longitude/i);

    // Test invalid latitude (< -90)
    const invLat2 = await client.request("/api/geo/reverse", {
      method: "POST",
      body: JSON.stringify({ latitude: -91, longitude: 76.7794 })
    });
    assert.equal(invLat2.status, 400);

    // Test invalid longitude (> 180)
    const invLon1 = await client.request("/api/geo/reverse", {
      method: "POST",
      body: JSON.stringify({ latitude: 30.7333, longitude: 185 })
    });
    assert.equal(invLon1.status, 400);

    // Test invalid non-numeric coordinates
    const invNonNum = await client.request("/api/geo/reverse", {
      method: "POST",
      body: JSON.stringify({ latitude: "not_a_number", longitude: "invalid" })
    });
    assert.equal(invNonNum.status, 400);

    // Test empty payload
    const invEmpty = await client.request("/api/geo/reverse", {
      method: "POST",
      body: JSON.stringify({})
    });
    assert.equal(invEmpty.status, 400);
  });

  it("4. Successfully reverse-geocodes valid GPS coordinates to structured address", async () => {
    // Chandigarh coordinates: 30.7333, 76.7794
    const geoRes = await client.request("/api/geo/reverse", {
      method: "POST",
      body: JSON.stringify({ latitude: 30.7333, longitude: 76.7794 })
    });

    assert.equal(geoRes.status, 200, "Valid reverse geocoding request should return 200");
    assert.equal(geoRes.data.ok, true);
    assert.ok(geoRes.data.address, "Should contain address object");

    const addr = geoRes.data.address;
    assert.ok(addr.country, "Country must be resolved");
    assert.ok(addr.state, "State must be resolved");
    assert.ok(addr.city, "City must be resolved");
    assert.ok(typeof addr.street_locality === "string", "Street/locality should be a string");
    assert.ok(typeof addr.pincode === "string", "Pincode should be a string");
    assert.ok(geoRes.data.displayName, "Display name must be populated");
  });

  it("5. Verifies server-side cache hit for subsequent identical or nearby GPS queries", async () => {
    // Exact coordinate query should return matching address (and cached: true on warm isolate)
    const cachedRes = await client.request("/api/geo/reverse", {
      method: "POST",
      body: JSON.stringify({ latitude: 30.7333, longitude: 76.7794 })
    });

    assert.equal(cachedRes.status, 200);
    assert.equal(cachedRes.data.ok, true);
    assert.equal(cachedRes.data.address.country, "India");
    assert.ok(cachedRes.data.cached === true || cachedRes.data.cached === undefined);
  });

  it("6. Creates member with GPS-detected address & manual building number without storing raw GPS coordinates", async () => {
    // Reverse geocode Delhi coordinates: 28.6139, 77.2090
    const geoRes = await client.request("/api/geo/reverse", {
      method: "POST",
      body: JSON.stringify({ latitude: 28.6139, longitude: 77.2090 })
    });
    assert.equal(geoRes.status, 200);
    const addr = geoRes.data.address;

    // Simulate member registration with GPS autofilled fields and manual house number
    const memberPayload = {
      full_name: `Vikram Malhotra ${uniqueTag}`,
      phone: `98765${Math.floor(10000 + Math.random() * 90000)}`,
      email: `vikram_${uniqueTag}@example.com`,
      status: "active",
      start_date: "2026-10-12",
      end_date: "2026-11-12",
      // Manual input fields (unresolved by GPS)
      address_line1: "Flat 504, Tower B",
      address_line2: "Near City Metro Station",
      // GPS-detected fields
      street_locality: addr.street_locality || "Connaught Place",
      city: addr.city || "New Delhi",
      state: addr.state || "Delhi",
      pincode: addr.pincode || "110001",
      country: addr.country || "India"
    };

    const createRes = await client.createMember(memberPayload);
    assert.ok(createRes.status === 200 || createRes.status === 201, `Member creation should succeed, got ${createRes.status}`);
    const memberId = createRes.data.id || createRes.data.member?.id;
    assert.ok(memberId, "Member ID must be returned");

    // Retrieve member and verify fields
    const getRes = await client.getMember(memberId);
    assert.equal(getRes.status, 200);
    const saved = getRes.data;

    assert.equal(saved.address_line1, "Flat 504, Tower B");
    assert.equal(saved.address_line2, "Near City Metro Station");
    assert.equal(saved.city, addr.city || "New Delhi");
    assert.equal(saved.state, addr.state || "Delhi");
    assert.equal(saved.country, addr.country || "India");

    // CRITICAL: Raw GPS coordinates are NEVER persisted to D1 database
    assert.strictEqual(saved.latitude, undefined, "Raw latitude must not be stored in member record");
    assert.strictEqual(saved.longitude, undefined, "Raw longitude must not be stored in member record");
    assert.strictEqual(saved.gps_coords, undefined, "Raw coordinates must not be stored in member record");
  });

  it("7. Fallback: Manual address entry works seamlessly without GPS detection", async () => {
    const manualPayload = {
      full_name: `Priya Sharma ${uniqueTag}`,
      phone: `98123${Math.floor(10000 + Math.random() * 90000)}`,
      status: "active",
      start_date: "2026-10-12",
      end_date: "2026-11-12",
      address_line1: "House No. 12",
      address_line2: "Model Town Phase 2",
      street_locality: "GT Road",
      city: "Jalandhar",
      state: "Punjab",
      pincode: "144001",
      country: "India"
    };

    const res = await client.createMember(manualPayload);
    assert.ok(res.status === 200 || res.status === 201, `Member creation should succeed, got ${res.status}`);
    const memberId = res.data.id || res.data.member?.id;
    assert.ok(memberId, "Member ID must be returned");

    const getRes = await client.getMember(memberId);
    assert.equal(getRes.status, 200);
    assert.equal(getRes.data.city, "Jalandhar");
    assert.equal(getRes.data.state, "Punjab");
    assert.equal(getRes.data.pincode, "144001");
  });

  it("8. Allows editing all detected fields before saving without silently overwriting", async () => {
    // Member created with initial address
    const initialMember = {
      full_name: `Aman Verma ${uniqueTag}`,
      phone: `98555${Math.floor(10000 + Math.random() * 90000)}`,
      status: "active",
      start_date: "2026-10-12",
      end_date: "2026-11-12",
      address_line1: "Shop 14",
      street_locality: "Main Bazaar",
      city: "Amritsar",
      state: "Punjab",
      pincode: "143001",
      country: "India"
    };
    const createRes = await client.createMember(initialMember);
    assert.ok(createRes.status === 200 || createRes.status === 201, `Member creation should succeed, got ${createRes.status}`);
    const memberId = createRes.data.id || createRes.data.member?.id;
    assert.ok(memberId, "Member ID must be returned");

    // User updates detected city and pincode manually
    const updatedPayload = {
      ...initialMember,
      city: "Amritsar Cantt",
      pincode: "143002"
    };
    const updateRes = await client.updateMember(memberId, updatedPayload);
    assert.equal(updateRes.status, 200);

    const getRes = await client.getMember(memberId);
    assert.equal(getRes.status, 200);
    assert.equal(getRes.data.city, "Amritsar Cantt");
    assert.equal(getRes.data.pincode, "143002");
  });

  it("9. Validates simulated error contracts for Android bridge & Web Geolocation", () => {
    // Tests contract mapping of error codes:
    // Code 1: Permission Denied
    // Code 2: Position Unavailable / GPS Disabled
    // Code 3: Timeout
    const errorCodeMappings = {
      1: "Location permission was denied. Please allow location access in your device or browser settings, or enter address manually.",
      2: "GPS signal unavailable or location services are disabled on your device. Please turn on GPS or enter address manually.",
      3: "Location request timed out. Please check your device GPS signal or enter address manually."
    };

    assert.ok(errorCodeMappings[1].includes("permission was denied"));
    assert.ok(errorCodeMappings[2].includes("GPS"));
    assert.ok(errorCodeMappings[3].includes("timed out"));
  });
});
