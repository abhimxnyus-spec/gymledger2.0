import test, { describe, it } from "node:test";
import assert from "node:assert/strict";

const BASE_URL = (process.env.TEST_URL || "http://127.0.0.1:8787").trim();
const DEVELOPER_EMAIL = "abhimxnyus@zohomail.in";

class TestClient {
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
}

describe("GymLedger — Public Marketing Homepage Verification Suite", () => {
  const client = new TestClient();

  it("1. Root URL (/) returns HTTP 200 with valid HTML, SEO tags, and branding", async () => {
    const res = await client.request("/");
    assert.equal(res.status, 200, "Root URL must return HTTP 200 OK");
    assert.match(res.data, /<!doctype html>/i, "Root URL must serve HTML document");
    assert.match(res.data, /<title>GymLedger/i, "Title must contain 'GymLedger'");
    assert.match(res.data, /href="\/contact(\.html)?"/, "HTML must link to Contact page");
    assert.match(res.data, /href="\/styles\.css"/, "Must link to styles.css");
    assert.match(res.data, /src="\/app\.js"/, "Must link to app.js");
    assert.match(res.data, /href="\/logo\.png"/, "Must link to logo.png");

    const contactRes = await client.request("/contact");
    assert.equal(contactRes.status, 200, "Contact page must return HTTP 200 OK");
    assert.match(contactRes.data, new RegExp(DEVELOPER_EMAIL), "Contact page must include developer support email");
  });

  it("2. App script contains Hero headline, taglines, and CTAs", async () => {
    const res = await client.request("/app.js");
    assert.equal(res.status, 200, "app.js must be accessible");
    assert.match(res.data, /Run Your Gym\.\s*(<br>)?\s*<em>Not Your Paperwork\.<\/em>/i, "Hero headline must be 'Run Your Gym. Not Your Paperwork.'");
    assert.match(res.data, /Start Free Trial/i, "Primary CTA must be present");
    assert.match(res.data, /Explore Features|Watch Demo/i, "Secondary CTA must be present");
    assert.match(res.data, /See GymLedger in 55 seconds/i, "Must include promo video section heading");
    assert.match(res.data, /poster="\/assets\/promo-poster\.jpg"/, "Must reference promo-poster.jpg");
    assert.match(res.data, /src="\/assets\/promo\.mp4"/, "Must reference promo.mp4");
    assert.match(res.data, /GymLedger is a web app\. It runs in any browser on phone or PC\./, "Must include promo video caption");
  });

  it("3. App script contains all 6 implemented Feature cards", async () => {
    const res = await client.request("/app.js");
    assert.equal(res.status, 200);

    // 1. Member management
    assert.match(res.data, /Member Management/i, "Must advertise Member Management");
    // 2. Gym Member IDs (ABC-123456)
    assert.match(res.data, /Gym Member IDs/i, "Must advertise Gym Member IDs");
    assert.match(res.data, /ABC-1234/i, "Must advertise ABC-123456 format");
    // 3. Attendance check-ins
    assert.match(res.data, /Attendance Check-Ins/i, "Must advertise Attendance Check-Ins");
    // 4. Membership expiry tracking
    assert.match(res.data, /Membership Expiry Tracking/i, "Must advertise Membership Expiry Tracking");
    // 5. Payment records
    assert.match(res.data, /Payment Records/i, "Must advertise Payment Records");
    // 6. Receipts
    assert.match(res.data, /Paperless Digital Receipts|Payment Receipts|Paperless QR Receipts/i, "Must advertise Receipts");
  });

  it("4. App script contains 3-Step 'How It Works' onboarding breakdown", async () => {
    const res = await client.request("/app.js");
    assert.equal(res.status, 200);
    assert.match(res.data, /How It Works/i, "Must include 'How It Works' section");
    assert.match(res.data, /Register Your Gym Workspace/i, "Step 1 must be registering gym workspace");
    assert.match(res.data, /Set Up Plans &amp; Add Members|Set Up Plans & Add Members/i, "Step 2 must be plans and adding members");
    assert.match(res.data, /Rapid Front-Desk Check-Ins/i, "Step 3 must be rapid front-desk check-ins");
  });

  it("5. App script contains comprehensive, honest FAQ section", async () => {
    const res = await client.request("/app.js");
    assert.equal(res.status, 200);
    assert.match(res.data, /Everything you need to know|Frequently Asked Questions/i, "Must include FAQ section heading");
    assert.match(res.data, /How does GymLedger assign Gym Member IDs\?/i, "FAQ must answer Member ID generation");
    assert.match(res.data, /Can receptionists use barcode or QR scanners\?/i, "FAQ must answer barcode/QR scanning");
    assert.match(res.data, /What happens if a member checks in twice in one day\?/i, "FAQ must answer duplicate check-in handling");
    assert.match(res.data, /How are expired memberships handled at reception\?/i, "FAQ must answer expired memberships");
    assert.match(res.data, /How is our gym and member data kept private\?/i, "FAQ must answer data privacy and tenant isolation");
    assert.match(res.data, /Can members access digital payment receipts\?/i, "FAQ must answer digital payment receipts");
  });

  it("6. Footer provides working links to Privacy Policy, Terms, Contact, and Owner Login without public registration links", async () => {
    const res = await client.request("/app.js");
    assert.equal(res.status, 200);
    assert.match(res.data, /href="\/privacy"/, "Footer must link to /privacy");
    assert.match(res.data, /href="\/terms"/, "Footer must link to /terms");
    assert.match(res.data, /href="\/contact"/, "Footer must link to /contact");
    assert.match(res.data, /href="\/data-deletion"/, "Footer must link to /data-deletion");
    assert.match(res.data, /href="\/cookies"/, "Footer must link to /cookies");
    assert.match(res.data, /href="\/login"/, "Footer must link to /login");
    assert.doesNotMatch(res.data, /<a[^>]*href="\/signup"/, "Footer must not link to public signup");
    assert.match(res.data, new RegExp(DEVELOPER_EMAIL), "Footer must include developer email");
  });

  it("7. Public and private route separation is strictly preserved", async () => {
    // Unauthenticated access to private APIs is strictly denied with 401
    const privateEndpoints = [
      "/api/members",
      "/api/payments",
      "/api/attendance",
      "/api/dashboard",
      "/api/super-admin/gyms",
      "/api/owner/export"
    ];

    for (const ep of privateEndpoints) {
      const pRes = await client.request(ep);
      assert.equal(pRes.status, 401, `Unauthenticated request to ${ep} must return 401 Unauthorized`);
    }

    // Public marketing and legal pages are accessible to anyone
    const publicPages = [
      "/",
      "/features",
      "/pricing",
      "/about",
      "/contact",
      "/privacy",
      "/terms",
      "/data-deletion",
      "/cookies"
    ];

    for (const page of publicPages) {
      const pubRes = await client.request(page);
      assert.equal(pubRes.status, 200, `${page} must return 200 OK for visitors`);
      assert.match(pubRes.data, /<!doctype html>/i);
    }
  });

  it("8. Static assets and security headers are enforced", async () => {
    const logoRes = await client.request("/logo.png");
    assert.equal(logoRes.status, 200, "/logo.png must return 200 OK");
    assert.equal(logoRes.headers.get("content-type"), "image/png", "/logo.png must have image/png content-type");

    const cssRes = await client.request("/styles.css");
    assert.equal(cssRes.status, 200);
    assert.match(cssRes.data, /\.feature-card-v2/, "styles.css must include feature card styles");
    assert.match(cssRes.data, /\.site-footer-v2/, "styles.css must include site footer styles");

    const robotsRes = await client.request("/robots.txt");
    assert.equal(robotsRes.status, 200);
    assert.match(robotsRes.data, /Allow: \//);
    assert.match(robotsRes.data, /Disallow: \/api\//);
    assert.match(robotsRes.data, /Disallow: \/c\//);
    assert.match(robotsRes.data, /Disallow: \/m\//);
    assert.match(robotsRes.data, /Disallow: \/r\//);
    assert.match(robotsRes.data, /Sitemap: https:\/\/gymledger\.online\/sitemap\.xml/);

    const sitemapRes = await client.request("/sitemap.xml");
    assert.equal(sitemapRes.status, 200);
    assert.match(sitemapRes.data, /<urlset/);
    assert.match(sitemapRes.data, /pricing\.html/);

    const promoRes = await client.request("/assets/promo.mp4");
    assert.equal(promoRes.status, 200, "/assets/promo.mp4 must return 200 OK");
    assert.equal(promoRes.headers.get("content-type"), "video/mp4", "/assets/promo.mp4 must have video/mp4 content-type");
    assert.equal(promoRes.headers.get("accept-ranges"), "bytes", "/assets/promo.mp4 must accept byte ranges");

    const rangeRes = await client.request("/assets/promo.mp4", {
      headers: { Range: "bytes=0-1023" }
    });
    assert.equal(rangeRes.status, 206, "/assets/promo.mp4 Range request must return 206 Partial Content");
    assert.equal(rangeRes.headers.get("content-type"), "video/mp4");
    assert.match(rangeRes.headers.get("content-range") || "", /^bytes 0-1023\//);

    const posterRes = await client.request("/assets/promo-poster.jpg");
    assert.equal(posterRes.status, 200, "/assets/promo-poster.jpg must return 200 OK");
  });

  it("9. Unauthenticated /api/auth/me returns consistent JSON 401 with expected error and null user", async () => {
    const unauthClient = new TestClient();
    const res = await unauthClient.request("/api/auth/me");
    assert.equal(res.status, 401, "Expected 401 for visitor without session cookie");
    assert.equal(res.data.authenticated, false, "Must indicate authenticated: false");
    assert.equal(res.data.user, null, "Must return user: null");
    assert.match(res.data.error, /Please log in/i, "Must return informative message");
  });

  it("10. Valid authenticated user receives HTTP 200 with session details and can access protected dashboard", async () => {
    const authClient = new TestClient();
    const uniqueEmail = `test_owner_${Date.now()}@example.com`;
    const signupRes = await authClient.request("/api/auth/signup", {
      method: "POST",
      headers: { "x-test-harness": "fixture" },
      body: JSON.stringify({
        gymName: "Diagnostics Fitness",
        ownerName: "Diag Owner",
        email: uniqueEmail,
        password: "ValidPassword123!"
      })
    });
    assert.equal(signupRes.status, 201, "Signup must succeed (201 Created)");
    assert.ok(authClient.cookie, "Session cookie must be issued upon signup");

    // Probe /api/auth/me with active session
    const meRes = await authClient.request("/api/auth/me");
    assert.equal(meRes.status, 200, "Authenticated user must receive HTTP 200 OK");
    assert.equal(meRes.data.authenticated, true, "Must indicate authenticated: true");
    assert.ok(meRes.data.user, "Must return user payload");
    assert.equal(meRes.data.user.email, uniqueEmail);
    assert.equal(meRes.data.user.gymName, "Diagnostics Fitness");

    // Verify protected dashboard access
    const dashRes = await authClient.request("/api/dashboard");
    assert.equal(dashRes.status, 200, "Authenticated user must be able to load dashboard");
  });

  it("11. Login failure handling returns HTTP 401 and does not set a valid session", async () => {
    const failClient = new TestClient();
    const badLoginRes = await failClient.request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({
        loginIdentifier: "nonexistent@example.com",
        password: "WrongPassword999!"
      })
    });
    assert.equal(badLoginRes.status, 401, "Invalid login credentials must return 401");
    assert.match(badLoginRes.data.error, /Login ID or password is incorrect|Invalid credentials/i);

    // /api/auth/me remains 401
    const meRes = await failClient.request("/api/auth/me");
    assert.equal(meRes.status, 401, "Unauthenticated client must remain 401");
  });

  it("12. Expired/logged-out session terminates access and returns HTTP 401 on /api/auth/me", async () => {
    const sessionClient = new TestClient();
    const email = `logout_test_${Date.now()}@example.com`;
    await sessionClient.request("/api/auth/signup", {
      method: "POST",
      headers: { "x-test-harness": "fixture" },
      body: JSON.stringify({
        gymName: "Logout Test Gym",
        ownerName: "Logout Owner",
        email,
        password: "ValidPassword123!"
      })
    });
    assert.ok(sessionClient.cookie);

    // Logout
    const logoutRes = await sessionClient.request("/api/auth/logout", {
      method: "POST",
      body: "{}"
    });
    assert.equal(logoutRes.status, 200);

    // Subsequent /api/auth/me returns 401
    const meAfterLogout = await sessionClient.request("/api/auth/me");
    assert.equal(meAfterLogout.status, 401, "Logged-out session must return 401 on /api/auth/me");
    assert.equal(meAfterLogout.data.authenticated, false);
  });

  it("13. Hamburger menu icon (☰) is responsive and site-hamburger is present", async () => {
    const appRes = await client.request("/app.js");
    assert.equal(appRes.status, 200);
    assert.match(
      appRes.data,
      /site-hamburger/,
      "site-hamburger must be present in app.js"
    );
  });
});
