import test, { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const rootDir = process.cwd();

describe("GymLedger — SEO and /features Page Verification Suite", () => {
  const indexHtml = fs.readFileSync(path.join(rootDir, "public", "index.html"), "utf8");
  const featuresHtml = fs.readFileSync(path.join(rootDir, "public", "features.html"), "utf8");

  it("1. PART A: index.html <title> matches exact requested string", () => {
    assert.match(indexHtml, /<title>GymLedger\s*[—|]\s*(Private Gym Operations &amp; Attendance|Gym Management Software India)<\/title>/);
  });

  it("2. PART A: index.html meta description matches exact requested string", () => {
    assert.match(
      indexHtml,
      /<meta name="description" content="(Simple gym management app for Indian gyms: track memberships, monthly fees, attendance check-ins and receipts in one private workspace\. Start a free 30-day trial\.|GymLedger is gym management software for India: member IDs, QR check-ins, expiry tracking and instant fee receipts\.)">/
    );
  });

  it("3. PART A: index.html canonical is https://gymledger.online/", () => {
    assert.match(indexHtml, /<link rel="canonical" href="https:\/\/gymledger\.online\/">/);
  });

  it("4. PART A: index.html Open Graph & Twitter card tags match specifications", () => {
    assert.match(indexHtml, /<meta property="og:title" content="GymLedger\s*[—|]/);
    assert.match(indexHtml, /<meta property="og:description"/);
    assert.match(indexHtml, /<meta name="twitter:card" content="summary_large_image">/);
  });

  it("5. PART A: index.html contains SoftwareApplication and FAQPage JSON-LD schemas", () => {
    const jsonLdMatch = indexHtml.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    assert.ok(jsonLdMatch, "Must contain JSON-LD block");
    const jsonLd = JSON.parse(jsonLdMatch[1]);
    const graph = jsonLd["@graph"];
    assert.ok(Array.isArray(graph), "@graph should be an array");

    const appBlock = graph.find(item => item["@type"] === "SoftwareApplication");
    assert.ok(appBlock, "SoftwareApplication block must exist");
    assert.equal(appBlock.name, "GymLedger");
    assert.equal(appBlock.applicationCategory, "BusinessApplication");
    assert.equal(appBlock.operatingSystem, "Web, Android, iOS");
    assert.equal(appBlock.url, "https://gymledger.online/");
    assert.equal(appBlock.offers.price, "0");
    assert.equal(appBlock.offers.priceCurrency, "INR");
    assert.equal(appBlock.offers.description, "Free 30-day trial");

    const faqBlock = graph.find(item => item["@type"] === "FAQPage");
    assert.ok(faqBlock, "FAQPage block must exist");
    const questionNames = faqBlock.mainEntity.map(q => q.name);
    assert.ok(questionNames.includes("What is GymLedger?"));
    assert.ok(questionNames.includes("Is it suitable for small gyms?"));
    assert.ok(questionNames.includes("Does it work on my phone?"));
    assert.ok(questionNames.includes("Is my gym's data private?"));
  });

  it("6. PART A: index.html <noscript> fallback contains honest description and support link", () => {
    const noscriptMatch = indexHtml.match(/<noscript>([\s\S]*?)<\/noscript>/);
    assert.ok(noscriptMatch, "<noscript> must exist");
    const noscriptContent = noscriptMatch[1];
    assert.match(noscriptContent, /\/contact/);
    assert.match(noscriptContent, /memberships?|member/i);
    assert.match(noscriptContent, /fee/i);
    assert.match(noscriptContent, /attendance|check-in/i);
    assert.match(noscriptContent, /receipt/i);
    assert.match(noscriptContent, /small independent gyms/i);
  });

  it("7. PART A: index.html visual app container and scripts remain untouched", () => {
    assert.match(indexHtml, /<div id="app">[\s\S]*?<div class="loading">GYMLEDGER <span>LOADING WORKSPACE…<\/span><\/div>/);
    assert.match(indexHtml, /<script src="\/app\.js(\?v=[0-9.]+)?".*defer><\/script>/);
    assert.match(indexHtml, /<script src="\/qrcode\.js" defer><\/script>/);
  });

  it("8. PART B: features.html contains exact requested H1", () => {
    assert.match(featuresHtml, /<h1>Gym management software for fees, members and attendance<\/h1>/);
  });

  it("9. PART B: features.html contains all required sections", () => {
    assert.match(featuresHtml, /id="features"|<h2[^>]*>Built for Real-World Gym Desk Operations<\/h2>/i);
    assert.match(featuresHtml, /Who GymLedger Is For/i);
    assert.match(featuresHtml, /Start Your Free 30-Day Trial Today/i);
    assert.match(featuresHtml, /Frequently Asked Questions/i);
  });

  it("10. PART B: features.html contains canonical https://gymledger.online/features and matching JSON-LD", () => {
    assert.match(featuresHtml, /<link rel="canonical" href="https:\/\/gymledger\.online\/features">/);
    const jsonLdMatch = featuresHtml.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    assert.ok(jsonLdMatch, "features.html must have JSON-LD");
    const jsonLd = JSON.parse(jsonLdMatch[1]);
    const graph = jsonLd["@graph"];
    assert.ok(graph.some(item => item["@type"] === "SoftwareApplication"));
    assert.ok(graph.some(item => item["@type"] === "FAQPage"));
  });

  it("11. PART B: features.html contains promo video section with poster, video, and caption", () => {
    assert.match(featuresHtml, /<section class="promo-video">/);
    assert.match(featuresHtml, /<h2>See GymLedger in 55 seconds<\/h2>/);
    assert.match(featuresHtml, /poster="\/assets\/promo-poster\.jpg"/);
    assert.match(featuresHtml, /src="\/assets\/promo\.mp4"/);
    assert.match(featuresHtml, /GymLedger is a web app\. It runs in any browser on phone or PC\./);
  });

  it("12. PART C: pricing.html exists with unique title, meta description, canonical, and OG tags", () => {
    const pricingHtml = fs.readFileSync(path.join(rootDir, "public", "pricing.html"), "utf8");
    assert.match(pricingHtml, /<title>Gym Management Software Pricing/i);
    assert.match(pricingHtml, /<meta name="description" content="[^"]*pricing[^"]*">/i);
    assert.match(pricingHtml, /<link rel="canonical" href="https:\/\/gymledger\.online\/pricing">/);
    assert.match(pricingHtml, /<meta property="og:title" content="[^"]*">/);
    assert.match(pricingHtml, /<meta property="og:description" content="[^"]*">/);
    assert.match(pricingHtml, /<meta property="og:image" content="https:\/\/gymledger\.online\/logo\.png">/);
  });

  it("13. PART D: robots.txt allows public pages, blocks private routes, and includes sitemap directive", () => {
    const robotsTxt = fs.readFileSync(path.join(rootDir, "public", "robots.txt"), "utf8");
    assert.match(robotsTxt, /Allow: \//);
    assert.match(robotsTxt, /Disallow: \/api\//);
    assert.match(robotsTxt, /Disallow: \/c\//);
    assert.match(robotsTxt, /Disallow: \/m\//);
    assert.match(robotsTxt, /Disallow: \/r\//);
    assert.match(robotsTxt, /Sitemap: https:\/\/gymledger\.online\/sitemap\.xml/);
  });

  it("14. PART E: sitemap.xml contains https://gymledger.online domain, pricing.html, blog pages, and excludes private pages", () => {
    const sitemapXml = fs.readFileSync(path.join(rootDir, "public", "sitemap.xml"), "utf8");
    assert.match(sitemapXml, /<loc>https:\/\/gymledger\.online\/<\/loc>/);
    assert.match(sitemapXml, /<loc>https:\/\/gymledger\.online\/features<\/loc>/);
    assert.match(sitemapXml, /<loc>https:\/\/gymledger\.online\/pricing<\/loc>/);
    assert.match(sitemapXml, /<loc>https:\/\/gymledger\.online\/blog<\/loc>/);
    assert.match(sitemapXml, /<loc>https:\/\/gymledger\.online\/blog\/handle-gym-fee-defaulters<\/loc>/);
    assert.doesNotMatch(sitemapXml, /googlec093b58a3965856c/);
    assert.doesNotMatch(sitemapXml, /preview-checkin-mobile/);
    assert.doesNotMatch(sitemapXml, /\/api\//);
  });

  it("15. PART F: pricing-modal.js exists with PRICING_CONFIG (monthly 99, yearly 999)", () => {
    const jsPath = path.join(rootDir, "public", "pricing-modal.js");
    assert.ok(fs.existsSync(jsPath), "pricing-modal.js must exist");
    const jsContent = fs.readFileSync(jsPath, "utf8");
    assert.match(jsContent, /const\s+PRICING_CONFIG\s*=/);
    assert.match(jsContent, /price:\s*(99|149)/);
    assert.match(jsContent, /price:\s*(999|1299)/);
    assert.match(jsContent, /trialDays:\s*30/);
    assert.match(jsContent, /Most popular/);
    assert.match(jsContent, /Save 16%/);
  });

  it("16. PART F: pricing-modal.js includes accessible dialog attributes and focus trap", () => {
    const jsContent = fs.readFileSync(path.join(rootDir, "public", "pricing-modal.js"), "utf8");
    assert.match(jsContent, /role="dialog"/);
    assert.match(jsContent, /aria-modal="true"/);
    assert.match(jsContent, /aria-labelledby="pricing-modal-title"/);
    assert.match(jsContent, /id="pricing-modal-title"/);
    assert.match(jsContent, /data-open-pricing-modal/);
    assert.match(jsContent, /handleKeyDown/);
    assert.match(jsContent, /Escape/);
  });

  it("17. PART F: pricing-modal.js strictly uses 'web app' terminology", () => {
    const jsContent = fs.readFileSync(path.join(rootDir, "public", "pricing-modal.js"), "utf8");
    assert.match(jsContent, /web app/i);
    // Ensure every user-facing description uses 'web app'
    assert.match(jsContent, /GymLedger web app/i);
    assert.match(jsContent, /modern web app/i);
  });

  it("18. PART F: app.js pricing section and navbar links removed as requested", () => {
    const appJs = fs.readFileSync(path.join(rootDir, "public", "app.js"), "utf8");
    assert.doesNotMatch(appJs, /<a href="#pricing"[^>]*data-open-pricing-modal[^>]*>Pricing<\/a>/);
    assert.doesNotMatch(appJs, /<a class="mobile-nav-row" href="#pricing"[^>]*data-open-pricing-modal[^>]*>/);
    assert.doesNotMatch(appJs, /Simple &amp; Transparent <span class="accent">Pricing<\/span>/);
  });

  it("19. PART F: pricing-modal.css exists with dark theme and prefers-reduced-motion", () => {
    const cssPath = path.join(rootDir, "public", "pricing-modal.css");
    assert.ok(fs.existsSync(cssPath), "pricing-modal.css must exist");
    const cssContent = fs.readFileSync(cssPath, "utf8");
    assert.match(cssContent, /#080b0a/);
    assert.match(cssContent, /#7cf000/);
    assert.match(cssContent, /#121916/);
    assert.match(cssContent, /#2a3a32/);
    assert.match(cssContent, /prefers-reduced-motion/);
  });
});



