# GPS-Based Automatic Address Detection in GymLedger

## 1. Overview
GymLedger features **on-demand, GPS-based automatic address detection** across both its progressive web application (`https://gymledger.abhimxnyus.workers.dev`) and native Android wrapper application (`com.gymledger.app`).

This feature enables gym staff and walk-in members to autofill standard geographic address fields (`Street / Locality`, `City / Town`, `State`, `PIN Code`, and `Country`) with a single click, while keeping building and apartment numbers editable and strictly preserving member location privacy.

---

## 2. Architectural Design & Flow

```mermaid
sequenceDiagram
    autonumber
    actor User as Gym Staff / Member
    participant UI as GymLedger Frontend (Web / Android)
    participant Bridge as Android Bridge / Browser Geolocation
    participant Worker as Cloudflare Worker (/api/geo/reverse)
    participant Cache as In-Memory Coordinate Cache (~110m)
    participant Provider as OSM Nominatim / BigDataCloud
    participant D1 as Cloudflare D1 Database

    User->>UI: Clicks "Detect My Location"
    Note over UI: Check if address fields are already filled.<br/>If yes, prompts user confirmation before replacing.
    UI->>Bridge: Request location (on-demand ONLY)
    alt Android App Wrapper
        Bridge->>Bridge: Check ACCESS_FINE_LOCATION / ACCESS_COARSE_LOCATION
        Bridge->>Bridge: Query LocationManager (GPS / Network Provider)
        Bridge-->>UI: window.onGymLedgerLocationDetected(lat, lon)
    else Web Browser (HTTPS)
        Bridge->>Bridge: navigator.geolocation.getCurrentPosition()
        Bridge-->>UI: Position coordinates (lat, lon)
    end
    UI->>Worker: POST /api/geo/reverse { latitude, longitude }
    Note over Worker: Authenticate user session & verify rate limit (30 req/min/IP)
    Worker->>Cache: Lookup coordinate key (lat.toFixed(3), lon.toFixed(3))
    alt Cache Hit
        Cache-->>Worker: Return cached address
    else Cache Miss
        Worker->>Provider: Fetch reverse geocode (Nominatim / BigDataCloud fallback)
        Provider-->>Worker: JSON address components
        Worker->>Cache: Store for 24h
    end
    Worker-->>UI: Return normalized address (street, city, state, pincode, country)
    UI->>UI: Populate street, city, state, pincode, country
    UI->>UI: Focus House / Flat / Building input for manual completion
    User->>UI: Enters building number and clicks "Save member"
    UI->>Worker: POST /api/members (or PUT /api/members/:id)
    Worker->>D1: Save text address into members table (Zero raw GPS coords stored)
```

---

## 3. Platform Implementations

### A. Web Application (`public/app.js` & `src/index.js`)
- **HTTP Security Header**: `Permissions-Policy: camera=(), microphone=(), geolocation=(self)` allows the GymLedger origin to query `navigator.geolocation` over HTTPS while restricting camera and microphone access.
- **On-Demand Permission**: `navigator.geolocation.getCurrentPosition()` is triggered **only** after the user explicitly clicks the "Detect My Location" button.
- **High-Accuracy & Timeout**: Configured with `{ enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 }`.
- **Server-Side API Proxying**: External reverse-geocoding API requests and potential API tokens are managed solely on the server in `src/index.js` (`POST /api/geo/reverse`), preventing any secret exposure to frontend JavaScript.

### B. Android Native Application (`android/`)
- **Package**: `com.gymledger.app`
- **Permissions Declared**:
  ```xml
  <uses-permission android:name="android.permission.INTERNET" />
  <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
  <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
  <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
  ```
- **Bridge Architecture** (`GymLedgerLocationBridge.java` & `MainActivity.java`):
  - Injected as `window.GymLedgerAndroid`.
  - Exposes `requestCurrentLocation()` to JavaScript.
  - Verifies runtime permission via `ContextCompat.checkSelfPermission`. If not granted, requests permission via `ActivityCompat.requestPermissions`.
  - Checks if device hardware location providers are enabled (`LocationManager.isProviderEnabled`). If disabled, returns error code `2` with a friendly instruction to enable Location in device settings.
  - Subscribes to a single location update with a strict 12-second timeout handler.
  - Dispatches results via `window.onGymLedgerLocationDetected(lat, lon)` or `window.onGymLedgerLocationError(code, message)`.

---

## 4. Reverse Geocoding & Rate-Limit Strategy

1. **Precision Rounding & In-Memory Caching**:
   - Coordinates are rounded to 3 decimal places (~110-meter grid resolution) to form cache keys (`lat.toFixed(3),lon.toFixed(3)`).
   - Results are cached in `geoReverseCache` for 24 hours.
   - Cache size is bounded (cleans expired entries when exceeding 1,500 keys).
2. **Rate Limit Throttling**:
   - `checkRateLimit("geo_ip:" + ip, 30, 60)` limits each client IP to 30 location reverse-geocoding lookups per minute.
   - OpenStreetMap Nominatim 1-request/second usage policy is strictly respected via server-side throttle delays (`lastNominatimRequestTime`).
3. **Multi-Provider Fallback**:
   - **Primary**: OpenStreetMap Nominatim reverse geocoding API with custom User-Agent identifying the application maintainer.
   - **Fallback**: BigDataCloud Client Reverse Geocode API invoked automatically if Nominatim returns an error or fails to resolve city and state within 4.5 seconds.
4. **Normalized Component Output**:
   - Street / Locality: `suburb`, `neighbourhood`, `road`, `residential`
   - City / Town: `city`, `town`, `village`, `municipality`, `city_district`
   - State / Region: `state`, `principalSubdivision`
   - PIN / Postal Code: `postcode`
   - Country: `country`, `countryName` (defaults to "India")

---

## 5. Privacy, GDPR Compliance & Data Minimization

- **Zero Continuous Tracking**: No background services, alarms, or continuous tracking listeners are registered.
- **Zero Raw GPS Coordinate Persistence**: Raw latitude and longitude coordinates are strictly processed in memory during the reverse geocoding call and are **never** persisted to the Cloudflare D1 database or stored in member logs.
- **Explicit User Consent**: Address detection occurs only upon a direct user tap.
- **Non-Destructive Overwrites**: If an address has already been manually typed into the form, clicking "Detect My Location" prompts a browser confirmation before replacing existing inputs.

---

## 6. Error Handling & Edge Cases

| Scenario | Code | User-Facing Behavior |
| :--- | :---: | :--- |
| **Permission Denied** | `1` | Displays emerald/red status banner: *"Location permission was denied. Please allow location access in your device or browser settings, or enter address manually."* |
| **GPS / Location Disabled** | `2` | Displays: *"GPS signal unavailable or location services are disabled on your device. Please turn on GPS or enter address manually."* |
| **Request Timeout** | `3` | Displays: *"Location request timed out. Please check your device GPS signal or enter address manually."* |
| **Geocoding Failure / Network Error** | `502` / `0` | Displays: *"Geocoding error: [Details]. You can enter your address details manually in the fields below."* |
| **Manual Entry Fallback** | N/A | All address fields (`address_line1`, `address_line2`, `street_locality`, `city`, `state`, `pincode`, `country`) remain standard editable text inputs that can be typed manually without location services. |

---

## 7. Verification & Automated Test Suite

Automated verification is implemented in `test/gps_address_detection.test.js`:

```bash
$env:TEST_URL="https://gymledger.abhimxnyus.workers.dev"
node --test test/gps_address_detection.test.js
```

### Verified Test Cases:
1. `Permissions-Policy` header includes `geolocation=(self)` allowing Web Geolocation API over HTTPS.
2. Unauthenticated access to `POST /api/geo/reverse` is rejected with `401 Unauthorized`.
3. Out-of-bounds coordinates (lat > 90, lat < -90, lon > 180, non-numeric) return `400 Bad Request`.
4. Valid GPS coordinates resolve into structured components (`street_locality`, `city`, `state`, `pincode`, `country`, `displayName`).
5. Server-side caching returns cached entries without redundant external API requests.
6. Member registration with detected address fields saves correctly to D1 while confirming raw latitude/longitude are omitted.
7. Manual address entry fallback works completely without GPS permissions.
8. User can edit all detected fields prior to saving.
9. Contract error mappings (permission denied, GPS disabled, timeout) match frontend specifications.
