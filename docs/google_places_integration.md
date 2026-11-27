# Google Maps Platform Places API (New) Integration Guide

This guide documents the integration of **Google Maps Platform Places API (New)** within GymLedger. The integration provides the **"Find Gyms Near Me"** feature on the public marketing homepage while enforcing strict server-side key security, cost control, tenant isolation, and full compliance with Google Maps Platform Terms of Service.

---

## 1. Architecture & Security Model

```
┌────────────────────────────────────────────────────────────────────────┐
│                        Browser / Public Visitor                        │
│   • On-demand GPS trigger ("Detect My Location")                       │
│   • Radius selection: 5 km, 10 km, 25 km                                │
│   • Manual locality/city fallback on GPS denial                        │
│   • "Powered by Google" attribution + Directions links                 │
└────────────────────────────────────┬───────────────────────────────────┘
                                     │ POST /api/public/gyms/nearby
                                     │ (lat/lon OR manual text query)
                                     ▼
┌────────────────────────────────────────────────────────────────────────┐
│                   Cloudflare Worker (Server-Side Proxy)                │
│                                                                        │
│   1. Rate Limiting: 30 requests/min per IP                             │
│   2. Validation: lat [-90, 90], lon [-180, 180], radiusKm <= 25 km    │
│   3. Ephemeral RAM Cache: 15-minute TTL (Zero permanent D1 writes)     │
│   4. Safe Secret Handling: Reads GOOGLE_PLACES_API_KEY from secrets    │
│      (Never exposed to browser JS or returned in HTTP responses)       │
└──────────────────┬─────────────────────────────────┬───────────────────┘
                   │                                 │
                   │ Search Nearby / By Text         │ Query Active Gyms
                   │ X-Goog-FieldMask (Basic SKU)    │ (name, code_prefix ONLY)
                   ▼                                 ▼
┌──────────────────────────────────────┐  ┌──────────────────────────────┐
│  Google Places API (New)             │  │  Cloudflare D1 Database      │
│  https://places.googleapis.com/v1/...│  │  (Zero Google Data Writes)   │
│  • places:searchNearby               │  │  • Read-only partner check   │
│  • places:searchByText               │  │  • Zero member record leaks  │
└──────────────────────────────────────┘  └──────────────────────────────┘
```

---

## 2. Cost Control & Field Masking (Places API New)

To prevent unexpected billing costs, GymLedger queries Google Places API (New) with an explicit **Field Mask** (`X-Goog-FieldMask`). This restricts the response strictly to **Places (Basic)** SKU fields:

```http
POST https://places.googleapis.com/v1/places:searchNearby
Content-Type: application/json
X-Goog-Api-Key: <WORKER_SECRET_KEY>
X-Goog-FieldMask: places.id,places.displayName,places.formattedAddress,places.location,places.rating,places.userRatingCount,places.currentOpeningHours.openNow,places.googleMapsUri,places.primaryType
```

### Excluded Costly Fields
- ❌ **No Photos** (`places.photos` - incurs expensive Places (Atmosphere) or Photo SKUs).
- ❌ **No Editorial Reviews** (`places.reviews` - incurs high SKU cost).
- ❌ **No Phone Numbers** (`places.nationalPhoneNumber` - unneeded for directory view).
- ❌ **Result Cap**: Capped at `maxResultCount: 15` per query.

---

## 3. Google Maps Platform Terms of Service Compliance

1. **Zero Permanent D1 Caching**:
   - Google Places data is **never** inserted or updated into Cloudflare D1 tables (`gyms`, `members`, etc.).
   - A short 15-minute in-memory cache (`placesNearbyCache` in Worker RAM) is utilized strictly to buffer repeated queries in the same neighborhood without persisting data to disk.
2. **Attribution Requirements**:
   - The UI displays explicit `"Powered by Google"` attribution styling compliant with Google Maps Platform brand guidelines.
3. **Directions Linking**:
   - Every result card includes a direct link (`place.googleMapsUri` or Google Maps query link) allowing users to open Google Maps navigation directly.

---

## 4. Google Cloud Console Setup

### Step 1: Create or Select a Google Cloud Project
1. Visit the [Google Cloud Console](https://console.cloud.google.com/).
2. Create a new project (e.g., `gymledger-places`) or select your existing project.
3. Link a valid billing account (Google offers a monthly recurring credit of $200 for Google Maps Platform APIs).

### Step 2: Enable Places API (New)
1. Navigate to **APIs & Services > Library**.
2. Search for **Places API (New)**.
3. Click **Enable**.

### Step 3: Create & Restrict an API Key
1. Navigate to **APIs & Services > Credentials**.
2. Click **Create Credentials > API Key**.
3. Click **Edit API Key**:
   - **Name**: `GymLedger-Worker-Places-Key`
   - **API restrictions**: Select **Restrict key** and choose ONLY **Places API (New)**.
   - **Application restrictions**: Set to **IP addresses** (for Cloudflare Workers with static outbound egress) or **None** (since the key resides purely in server-side worker secrets and is never exposed to browser clients).

### Step 4: Configure Daily Quota Limits & Billing Alerts
1. Navigate to **APIs & Services > Places API (New) > Quotas & System Limits**.
2. Set **Requests per day** cap (e.g., `1,000 requests/day`) to guarantee that accidental spikes or abuse cannot exceed your budget.
3. Navigate to **Billing > Budgets & alerts**:
   - Create a budget with alert thresholds at **50%**, **90%**, and **100%**.
   - Enable email notifications to administrators when thresholds are met.

---

## 5. Environment Secrets Configuration

### Local Development
In the root of the project, create or update `.dev.vars` (this file is ignored by git):

```env
GOOGLE_PLACES_API_KEY=AIzaSyYourActualGooglePlacesApiKeyHere123
```

Wrangler automatically loads `.dev.vars` during `npx wrangler dev`.

### Production Deployment
Set the production secret in Cloudflare Worker via Wrangler:

```bash
npx wrangler secret put GOOGLE_PLACES_API_KEY
# Enter your Google API key when prompted
```

### Unconfigured Behavior
If `GOOGLE_PLACES_API_KEY` is not set:
- The endpoint returns HTTP `503 Service Unavailable` with `configured: false` and `code: "PLACES_API_KEY_MISSING"`.
- The frontend displays a friendly administrator guidance card instead of pretending the search worked or throwing unhandled errors.

---

## 6. Tenant Isolation & Partner Verification

- **Partner Badge**: When an active gym in GymLedger (`gyms.status = 'active'`) matches the name of a place returned by Google Places, the listing displays a verified badge:
  `✓ Verified GymLedger Partner`
  and provides a quick link to check membership validity directly on the homepage.
- **External Listing**: All other gyms display:
  `External Listing via Google Maps`
- **Zero Leakage**: The database query selects only `name` and `code_prefix` from `gyms`. Zero member records, phone numbers, payment data, or tenant-specific statistics are ever accessible or exposed to the public search endpoint.

---

## 7. Automated Verification & Testing

GymLedger includes a test suite in `test/google_places_nearby.test.js`:

```bash
# Run the Google Places test suite
node --test test/google_places_nearby.test.js

# Run all GymLedger test suites
npm test
```

### Verified Scenarios:
1. Coordinate and radius validation (rejects lat < -90 / > 90, lon < -180 / > 180, radius > 25 km).
2. Clean HTTP 503 response when API credentials are unconfigured.
3. Structured Google Places payload formatting with Haversine distance calculation and ascending sort.
4. Partner gym recognition vs external listing separation.
5. Manual locality/city fallback on GPS denial.
6. Absolute absence of API keys in frontend bundles, HTML, or API responses.
7. IP rate limiting (30 requests/minute).
8. Strict tenant isolation and zero permanent D1 database writes.
