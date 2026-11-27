import test, { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

describe("GymLedger — Contact Page, Email Support & Channels Verification", () => {
  const rootDir = process.cwd();
  const contactHtmlPath = path.join(rootDir, "public", "contact.html");
  const appJsPath = path.join(rootDir, "public", "app.js");
  const indexHtmlPath = path.join(rootDir, "public", "index.html");
  const aboutHtmlPath = path.join(rootDir, "public", "about.html");
  const privacyHtmlPath = path.join(rootDir, "public", "privacy.html");
  const termsHtmlPath = path.join(rootDir, "public", "terms.html");

  const SUPPORT_EMAIL = "abhimxnyus@zohomail.in";
  const WHATSAPP_LINK = "https://wa.me/919796373449";
  const INSTAGRAM_LINK = "https://www.instagram.com/gymledgeronline/";

  it("1. contact.html contains WhatsApp support with WhatsApp icon and correct link", () => {
    const html = fs.readFileSync(contactHtmlPath, "utf-8");
    assert.ok(html.includes(WHATSAPP_LINK), "Must include WhatsApp URL");
    assert.match(html, /Chat on WhatsApp \(\+91 97963 73449\)/, "Must include WhatsApp label");
    // Verify WhatsApp SVG icon
    assert.match(html, /<svg[^>]*>[\s\S]*?<path d="M21 11\.5a8\.38 8\.38[\s\S]*?<\/svg>/, "Must include WhatsApp SVG icon");
    // Verify no duplicates
    const matches = html.match(new RegExp(WHATSAPP_LINK.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g"));
    assert.equal(matches.length, 2, "WhatsApp link should only appear once in cards and once in footer");
  });

  it("2. contact.html contains Instagram profile with Instagram icon", () => {
    const html = fs.readFileSync(contactHtmlPath, "utf-8");
    assert.ok(html.includes(INSTAGRAM_LINK), "Must include Instagram URL");
    assert.match(html, /@gymledgeronline/, "Must include Instagram handle");
    assert.match(html, /<rect x="2" y="2" width="20" height="20" rx="5" ry="5"><\/rect>/, "Must include Instagram SVG icon");
  });

  it("3. contact.html contains Email Support with mail icon and direct abhimxnyus@zohomail.in link", () => {
    const html = fs.readFileSync(contactHtmlPath, "utf-8");
    assert.match(html, /<h2>Email Support<\/h2>/, "Must have Email Support heading");
    assert.ok(html.includes(`href="mailto:${SUPPORT_EMAIL}"`), "Must have mailto link directly in markup");
    assert.ok(html.includes(`<span>${SUPPORT_EMAIL}</span>`), "Must display email address");
    // Mail envelope SVG icon
    assert.match(html, /<rect width="20" height="16" x="2" y="4" rx="2"><\/rect>/, "Must have mail envelope SVG icon");
    assert.match(html, /<path d="m22 7-8\.97 5\.7a1\.94 1\.94 0 0 1-2\.06 0L2 7"><\/path>/, "Must have mail flap SVG path");
    assert.match(html, /abhimxnyus\s*\[at\]\s*zohomail\s*\[dot\]\s*in/, "Must have noscript fallback");
    // Confirm no broken inline script container
    assert.ok(!html.includes('id="contact-email-container"'), "Must not use fragile script container");
  });

  it("4. app.js contactPage() contains WhatsApp, Instagram, and Email with mail icon", () => {
    const appJs = fs.readFileSync(appJsPath, "utf-8");
    // Verify contactPage definition
    assert.ok(appJs.includes("function contactPage()"), "Must define contactPage");
    assert.ok(appJs.includes(WHATSAPP_LINK), "contactPage must include WhatsApp URL");
    assert.ok(appJs.includes(INSTAGRAM_LINK), "contactPage must include Instagram URL");
    assert.ok(appJs.includes(`href="mailto:${SUPPORT_EMAIL}"`), "contactPage must directly render mailto link");
    assert.ok(appJs.includes(`<span>${SUPPORT_EMAIL}</span>`), "contactPage must render email text");
    // Mail envelope SVG
    assert.match(appJs, /<rect width="20" height="16" x="2" y="4" rx="2"><\/rect>/, "contactPage must render mail SVG");
    // Verify no broken innerHTML script
    assert.ok(!appJs.includes('id="spa-contact-email"'), "Must not rely on dead innerHTML script");
  });

  it("5. legalLayout() provides correct metadata on Contact page", () => {
    const appJs = fs.readFileSync(appJsPath, "utf-8");
    assert.match(appJs, /CUSTOMER SUPPORT & CONTACT/, "eyebrow must be CUSTOMER SUPPORT & CONTACT on contact page");
    assert.match(appJs, /Primary Support Channels:/, "support meta must list primary channels on contact page");
  });

  it("6. Email strictly appears ONLY on Contact page across the public site", () => {
    const indexHtml = fs.readFileSync(indexHtmlPath, "utf-8");
    const aboutHtml = fs.readFileSync(aboutHtmlPath, "utf-8");
    const privacyHtml = fs.readFileSync(privacyHtmlPath, "utf-8");
    const termsHtml = fs.readFileSync(termsHtmlPath, "utf-8");

    assert.ok(!indexHtml.includes(SUPPORT_EMAIL), "index.html must not contain raw email");
    assert.ok(!aboutHtml.includes(SUPPORT_EMAIL), "about.html must not contain raw email");
    assert.ok(!privacyHtml.includes(SUPPORT_EMAIL), "privacy.html must not contain raw email");
    assert.ok(!termsHtml.includes(SUPPORT_EMAIL), "terms.html must not contain raw email");

    // All these pages must link to /contact or /contact.html
    assert.match(indexHtml, /href="\/contact(\.html)?"/, "index.html must link to Contact");
    assert.match(aboutHtml, /href="\/contact(\.html)?"/, "about.html must link to Contact");
    assert.match(privacyHtml, /href="\/contact(\.html)?"/, "privacy.html must link to Contact");
    assert.match(termsHtml, /href="\/contact(\.html)?"/, "terms.html must link to Contact");
  });
});
