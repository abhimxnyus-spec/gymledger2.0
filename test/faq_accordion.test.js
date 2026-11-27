import test, { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const publicDir = path.resolve(rootDir, "public");

describe("GymLedger — FAQ Section & /faq Route Suite", () => {
  const stylesCss = fs.readFileSync(path.join(publicDir, "styles.css"), "utf-8");
  const appJs = fs.readFileSync(path.join(publicDir, "app.js"), "utf-8");
  const faqHtml = fs.readFileSync(path.join(publicDir, "faq.html"), "utf-8");
  const indexHtml = fs.readFileSync(path.join(publicDir, "index.html"), "utf-8");
  const robotsTxt = fs.readFileSync(path.join(publicDir, "robots.txt"), "utf-8");
  const sitemapXml = fs.readFileSync(path.join(publicDir, "sitemap.xml"), "utf-8");
  const serverIndexJs = fs.readFileSync(path.join(rootDir, "src", "index.js"), "utf-8");

  it("1. Content array contains all 8 required questions and answers in public/app.js", () => {
    assert.ok(appJs.includes("const FAQ_ITEMS = ["), "Must declare FAQ_ITEMS array in app.js");
    
    const requiredQuestions = [
      "How does member check-in work?",
      "Can I track fees, dues, and renewals?",
      "Is my gym's data private and secure?",
      "Can I manage multiple plans, trainers, and trial customers?",
      "Can I pause or freeze a membership?",
      "Does it work on mobile?",
      "How much does it cost, and is there a free trial?",
      "How do I get help or switch from another system?"
    ];

    for (const q of requiredQuestions) {
      assert.ok(appJs.includes(q), `FAQ_ITEMS must contain question: "${q}"`);
      assert.ok(faqHtml.includes(q), `faq.html must contain question: "${q}"`);
    }

    assert.ok(appJs.includes("Receptionists type a Member ID, 4-digit number, or phone, or scan a barcode."), "Contains answer 01");
    assert.ok(appJs.includes("renew plans in one click, and view monthly collections."), "Contains answer 02");
    assert.ok(appJs.includes("Each gym has a private workspace."), "Contains answer 03");
    assert.ok(appJs.includes("Create unlimited plans, assign trainers, and convert trial customers into members."), "Contains answer 04");
    assert.ok(appJs.includes("Pause a member on hold and resume it later without losing history."), "Contains answer 05");
    assert.ok(appJs.includes("GymLedger runs in any modern browser on phone, tablet, or desktop."), "Contains answer 06");
  });

  it("2. Header layout matches design: centered title, tight letter-spacing, and muted subtext", () => {
    assert.ok(appJs.includes("Everything you need to know"), "Title must be 'Everything you need to know'");
    assert.ok(appJs.includes("Answers about plans, check-ins, payments, and how gym owners use GymLedger every day."), "Subtext must match spec");
    assert.ok(faqHtml.includes("Everything you need to know"), "faq.html contains title");
    assert.ok(faqHtml.includes("Answers about plans, check-ins, payments, and how gym owners use GymLedger every day."), "faq.html contains subtext");

    assert.match(stylesCss, /\.(?:faq-section-title|faq-main-heading)\s*\{[^}]*letter-spacing:\s*-0\.03/i, "Heading must have tight letter-spacing");
    assert.match(stylesCss, /\.(?:faq-section-title|faq-main-heading)\s*\{[^}]*text-align:\s*center/i, "Heading must be centered");
    assert.match(stylesCss, /\.(?:faq-section-subtitle|faq-subtext)\s*\{[^}]*text-align:\s*center/i, "Subtext must be centered");
  });

  it("3. Accordion list is max-width 840px, centered, with 1px subtle border and row dividers", () => {
    assert.match(stylesCss, /\.faq-accordion-list\s*\{[^}]*max-width:\s*840px/i, "Accordion list max-width must be ~840px");
    assert.match(stylesCss, /\.faq-accordion-list\s*\{[^}]*border:\s*1px solid rgba\(255,\s*255,\s*255,\s*0\.1\)/i, "Accordion list must have 1px rgba(255,255,255,0.1) border");
    assert.match(stylesCss, /\.faq-accordion-item\s*\{[^}]*border-top:\s*1px solid rgba\(255,\s*255,\s*255,\s*0\.08\)/i, "Items must have thin divider between rows");
  });

  it("4. Row structure: monospace number (01..), medium question, + icon rotating to x, height animation", () => {
    assert.match(stylesCss, /\.faq-accordion-num\s*\{[^}]*font-family:\s*['"]?DM Mono['"]?/i, "Number must use DM Mono monospace font");
    assert.match(stylesCss, /\.faq-accordion-num\s*\{[^}]*font-variant-numeric:\s*tabular-nums/i, "Number must have tabular-nums");
    assert.match(stylesCss, /\.faq-accordion-trigger\s*\{[^}]*min-height:\s*68px/i, "Trigger must have row min-height ~68px");
    assert.match(stylesCss, /\.faq-accordion-icon\s*\{[^}]*transition:\s*transform 200ms/i, "Icon must have ~200ms transition");
    assert.match(stylesCss, /\.faq-accordion-item\.(?:is-open|open)\s+\.faq-accordion-icon\s*\{[^}]*transform:\s*rotate\(45deg\)/i, "+ icon rotates 45deg into x when open");
    assert.match(stylesCss, /\.faq-accordion-panel\s*\{[^}]*transition:\s*grid-template-rows 200ms/i, "Accordion panel smooth height animation ~200ms");
    assert.match(stylesCss, /\.faq-accordion-item\.(?:is-open|open)\s+\.faq-accordion-panel\s*\{[^}]*grid-template-rows:\s*1fr/i, "Panel expands to 1fr when open");
  });

  it("5. Accessibility: aria-expanded, aria-controls, role=region, and keyboard navigation", () => {
    assert.ok(appJs.includes('aria-expanded="false"'), "Triggers must have aria-expanded='false' by default");
    assert.ok(appJs.includes('aria-controls='), "Triggers must link to panel with aria-controls");
    assert.ok(appJs.includes('role="region"'), "Panels must have role='region'");
    assert.ok(appJs.includes('aria-labelledby='), "Panels must have aria-labelledby");

    // Keyboard navigation handlers
    assert.ok(appJs.includes("ArrowDown") && appJs.includes("ArrowUp"), "app.js must support arrow key navigation");
    assert.ok(appJs.includes("Home") && appJs.includes("End"), "app.js must support Home/End navigation");
  });

  it("6. First row closed by default, and single-open behavior enforced", () => {
    // Check initial render in appJs does not output .open class
    assert.ok(!appJs.includes('class="faq-accordion-item open"'), "First row is closed by default in initial render");
    // Check toggle logic closes other items
    assert.ok(appJs.includes("toggleFaqAccordion"), "toggleFaqAccordion handler exists");
    assert.ok(appJs.includes("list.querySelectorAll"), "toggle handler inspects sibling accordion items");
  });

  it("7. FAQ section is on home page above footer and at /faq route", () => {
    assert.ok(appJs.includes('renderFaqSection({ id: "faq", isStandalone: false })'), "Landing page must render FAQ section");
    assert.ok(appJs.includes('"faq"'), "LEGAL_PAGES must include 'faq'");
    assert.ok(appJs.includes("faq: faqPage"), "legalMap must include 'faq'");
    assert.ok(serverIndexJs.includes('"/faq": "/faq.html"'), "src/index.js STATIC_PAGE_MAP contains /faq");
    assert.ok(serverIndexJs.includes('"/faq.html": "/faq.html"'), "src/index.js STATIC_PAGE_MAP contains /faq.html");
    assert.ok(serverIndexJs.includes("Allow: /faq"), "src/index.js robots.txt contains Allow: /faq");
    assert.ok(serverIndexJs.includes("/faq.html</loc>"), "src/index.js sitemap.xml contains /faq.html");
    assert.ok(robotsTxt.includes("Allow: /faq"), "public/robots.txt contains Allow: /faq");
    assert.ok(sitemapXml.includes("/faq.html"), "public/sitemap.xml contains /faq.html");
  });

  it("8. JSON-LD FAQPage structured data is generated with all 8 questions", () => {
    assert.ok(appJs.includes("generateFaqJsonLd"), "app.js contains generateFaqJsonLd function");
    assert.ok(appJs.includes('"@type": "FAQPage"'), "Generates @type FAQPage");

    // Check public/faq.html contains valid FAQPage JSON-LD
    const faqJsonLdMatch = faqHtml.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    assert.ok(faqJsonLdMatch, "faq.html must contain JSON-LD block");
    const parsedFaqLd = JSON.parse(faqJsonLdMatch[1]);
    assert.equal(parsedFaqLd["@type"], "FAQPage");
    assert.equal(parsedFaqLd.mainEntity.length, 8, "faq.html JSON-LD must contain 8 Q&As");

    // Check public/index.html contains the questions in its JSON-LD
    const indexJsonLdMatch = indexHtml.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    assert.ok(indexJsonLdMatch, "index.html must contain JSON-LD block");
    const parsedIndexLd = JSON.parse(indexJsonLdMatch[1]);
    const indexFaqBlock = parsedIndexLd["@graph"].find(item => item["@type"] === "FAQPage");
    assert.ok(indexFaqBlock, "index.html must have FAQPage block");
    const indexNames = indexFaqBlock.mainEntity.map(q => q.name);
    assert.ok(indexNames.includes("How does member check-in work?"));
    assert.ok(indexNames.includes("Can I track fees, dues, and renewals?"));
    assert.ok(indexNames.includes("Is my gym's data private and secure?"));
    assert.ok(indexNames.includes("Can I manage multiple plans, trainers, and trial customers?"));
    assert.ok(indexNames.includes("Can I pause or freeze a membership?"));
    assert.ok(indexNames.includes("Does it work on mobile?"));
    assert.ok(indexNames.includes("How much does it cost, and is there a free trial?"));
    assert.ok(indexNames.includes("How do I get help or switch from another system?"));
  });

  it("9. Responsiveness: full width with 16px side padding on mobile, no layout breakage", () => {
    assert.match(stylesCss, /@media\s*\(max-width:\s*768px\)\s*\{[\s\S]*?\.faq-section-block\s*\{[^}]*padding:\s*48px\s+16px/i, "Mobile padding must be 16px side padding");
    assert.match(stylesCss, /@media\s*\(max-width:\s*768px\)\s*\{[\s\S]*?\.faq-accordion-list\s*\{[^}]*width:\s*100%/i, "Mobile accordion list must be full width");
  });
});
