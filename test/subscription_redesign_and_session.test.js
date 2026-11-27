import test, { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");

describe("GymLedger — Subscription Page Redesign & Session Persistence Suite", () => {
  const appJsPath = path.join(rootDir, "public", "app.js");
  const stylesCssPath = path.join(rootDir, "public", "styles.css");
  const serverJsPath = path.join(rootDir, "src", "index.js");

  const appJs = fs.readFileSync(appJsPath, "utf8");
  const stylesCss = fs.readFileSync(stylesCssPath, "utf8");
  const serverJs = fs.readFileSync(serverJsPath, "utf8");

  describe("Subscription & Plan Page Layout", () => {
    it("1. Single compact status card with server-provided days left, subtext and progress bar", () => {
      assert.match(appJs, /class="gl-sub-status-card"/, "Must contain .gl-sub-status-card");
      assert.match(appJs, /class="gl-sub-status-line"/, "Must contain .gl-sub-status-line");
      assert.match(appJs, /class="[^"]*gl-sub-choose-btn[^"]*"/, "Must have 'Choose a plan' button");
      assert.match(appJs, /data-action="scroll-to-plans"/, "Button must scroll to plans");
      assert.match(appJs, /class="gl-sub-progress-track"/, "Must contain progress track");
      assert.match(appJs, /class="gl-sub-progress-fill/, "Must contain progress fill");
      // Check color rules: orange at <= 7, red at <= 3
      assert.match(appJs, /daysLeft\s*<=\s*3[\s\S]*?gl-progress-red[\s\S]*?daysLeft\s*<=\s*7[\s\S]*?gl-progress-orange/, "Progress bar must turn orange at <=7 and red at <=3");
    });

    it("2. Clutter boxes removed: no 'Validity status', 'Members in gym', or 'Billing partner' stat boxes", () => {
      // Look inside subscriptionPage function
      const subFnStart = appJs.indexOf("function subscriptionPage()");
      const subFnEnd = appJs.indexOf("function ownerControlsPage()", subFnStart);
      const subFnCode = appJs.slice(subFnStart, subFnEnd);

      assert.doesNotMatch(subFnCode, />Current Plan<\/div>/i, "Must remove Current Plan stat box");
      assert.doesNotMatch(subFnCode, />Validity Status<\/div>/i, "Must remove Validity Status stat box");
      assert.doesNotMatch(subFnCode, />Members in Gym<\/div>/i, "Must remove Members in Gym stat box");
      assert.doesNotMatch(subFnCode, />Billing Partner<\/div>/i, "Must remove Billing Partner stat box");
    });

    it("3. Centered heading, subline, and segmented Monthly | Yearly toggle (Yearly default)", () => {
      assert.match(appJs, /id="gl-plans-section"/, "Must contain #gl-plans-section anchor");
      assert.match(appJs, /class="gl-sub-heading"/, "Must contain .gl-sub-heading");
      assert.match(appJs, /class="gl-sub-toggle-pill"/, "Must contain .gl-sub-toggle-pill segmented toggle");
      assert.match(appJs, /data-action="select-sub-plan"/, "Must have plan selection action");
      assert.match(appJs, /state\.selectedSubPlan\s*=\s*["']yearly["']/, "Yearly must be selected by default");
    });

    it("4. Three-tier plan cards with selective green pricing, member caps, and styling", () => {
      assert.match(appJs, /class="gl-sub-cards-grid"/, "Must contain .gl-sub-cards-grid");
      assert.match(appJs, /class="gl-sub-card-badge">.*?Best Value/, "Must display 'Best Value' badge on Pro card");
      assert.match(appJs, /₹1,299\s*<span class="gl-sub-card-term">\/ year<\/span>/, "Must display Pro price ₹1,299 / year");
      assert.match(appJs, /₹149\s*<span class="gl-sub-card-term">\/ month<\/span>/, "Must display Basic price ₹149 / month");
      assert.match(appJs, /₹2,999\s*<span class="gl-sub-card-term">\/ month<\/span>/, "Must display Premium Plus price ₹2,999 / month");
      assert.match(appJs, /data-action="subscribe-plan"\s+data-gl-plan="pro"/, "Pro button must trigger subscribe-plan");
      assert.match(appJs, /data-action="subscribe-plan"\s+data-gl-plan="basic"/, "Basic button must trigger subscribe-plan");
      assert.match(appJs, /data-action="subscribe-plan"\s+data-gl-plan="premium_plus"/, "Premium Plus button must trigger subscribe-plan");
      assert.match(appJs, /highlight-price/, "Price must conditionally highlight green on selected card only");
    });

    it("5. Single tick per feature (double tick bug fixed) and expandable 2-column feature card", () => {
      // CSS pseudo-element ::before double tick must be removed
      assert.doesNotMatch(stylesCss, /\.gl-sub-list\s+li::before\s*\{\s*content:\s*"✓"/, "Must not have CSS pseudo-element tick on li");
      assert.match(appJs, /class="gl-sub-features-card"/, "Must contain shared features card");
      assert.match(appJs, /class="gl-sub-features-grid"/, "Must contain 2-column features grid");
      assert.match(appJs, /data-action="toggle-sub-features"/, "Must contain 'Show more' button for 6th feature");
      assert.match(appJs, /Included in both plans/, "Must contain 'Included in both plans' heading");
      assert.match(appJs, /Yearly only/, "Must contain 'Yearly only' heading");
    });

    it("6. Cashfree security line, 3-question FAQ accordion (closed), and WhatsApp help link", () => {
      assert.match(appJs, /class="gl-sub-security-line"/, "Must contain Cashfree security line");
      assert.match(appJs, /Payments are secured by Cashfree/, "Must mention Cashfree payment security");
      assert.match(appJs, /class="gl-sub-faq-section"/, "Must contain FAQ section");
      assert.match(appJs, /What happens when my trial ends\?/, "Must include trial expiration FAQ");
      assert.match(appJs, /Can I change my plan later\?/, "Must include plan change FAQ");
      assert.match(appJs, /Do you offer refunds\?/, "Must include refunds FAQ");
      assert.match(appJs, /class="gl-sub-whatsapp-link"/, "Must include WhatsApp support link");
    });

    it("7. Bilingual dictionary support for English and Hindi", () => {
      assert.match(appJs, /"subscription\.page_title":\s*"Subscription & Plan"/, "Must have English page title");
      assert.match(appJs, /"subscription\.page_title":\s*"सब्सक्रिप्शन और प्लान"/, "Must have Hindi page title");
      assert.match(appJs, /"subscription\.save_badge":\s*"Save ₹489"/, "Must have English save badge");
      assert.match(appJs, /"subscription\.save_badge":\s*"₹489 बचाएं"/, "Must have Hindi save badge");
    });
  });

  describe("Session Persistence on Reload (F5)", () => {
    it("8. sessionCookie sets Domain=.gymledger.online for cross-domain apex/subdomain persistence", () => {
      assert.match(serverJs, /Domain=\.gymledger\.online/, "sessionCookie must set Domain=.gymledger.online");
      assert.match(serverJs, /HttpOnly/, "Cookie must be HttpOnly");
      assert.match(serverJs, /Secure/, "Cookie must be Secure");
      assert.match(serverJs, /Path=\//, "Cookie must have Path=/");
    });

    it("9. /api/auth/me slides session cookie renewal", () => {
      const meIdx = serverJs.indexOf('path === "/api/auth/me"');
      const meEnd = serverJs.indexOf('// -------------------------------------------------------------', meIdx);
      const meCode = serverJs.slice(meIdx, meEnd);
      assert.match(meCode, /"set-cookie":\s*sessionCookie\(token,\s*SESSION_SECONDS,\s*"Lax",\s*request\)/, "/api/auth/me must return sliding renewal cookie");
    });

    it("10. Frontend api() sends credentials: 'include'", () => {
      assert.match(appJs, /fetch\(path,\s*\{\s*credentials:\s*"include"/, "Frontend api() must use credentials: 'include'");
    });

    it("11. checkAuth only clears user session on explicit HTTP 401, preserving active session on network errors", () => {
      assert.match(appJs, /if\s*\(err\s*&&\s*err\.status\s*===\s*401\)/, "Must only treat user as logged out on 401");
      assert.match(appJs, /sessionStorage\.getItem\("gl_active_page"\)/, "Must check and restore gl_active_page on reload");
      assert.match(appJs, /sessionStorage\.setItem\("gl_active_page"/, "Must store gl_active_page on navigation");
    });
  });
});
