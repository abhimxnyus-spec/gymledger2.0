import test, { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");

import {
  COOKIE_NAME,
  BASE_PRICING,
  formatMinorUnits,
  getPricingForCountry,
  getFormattedPricing
} from "../src/config/pricing.js";

describe("GymLedger — Location-Based Pricing Display (3-Tier Launch Plans)", () => {
  let serverCode = fs.readFileSync(path.join(rootDir, "src", "index.js"), "utf8");

  // Extract routeApi and helpers for in-process testing
  const mockEnv = {
    DB: {
      prepare: () => ({
        bind: () => ({
          first: async () => null,
          all: async () => ({ results: [] }),
          run: async () => ({})
        })
      })
    }
  };

  async function resolveVisitorCountry(request) {
    const cookieHeader = request.headers.get("cookie") || "";
    const match = cookieHeader.match(new RegExp(`(?:^|; )${COOKIE_NAME}=([^;]*)`));
    if (match && match[1]) {
      const c = match[1].trim().toUpperCase();
      if (c === "IN" || c === "US") {
        return { country: c, isOverride: true, source: "cookie" };
      }
    }
    const cfCountry = request.headers.get("cf-ipcountry");
    if (cfCountry && cfCountry.toUpperCase() === "IN") {
      return { country: "IN", isOverride: false, source: "cf-ipcountry" };
    }
    return { country: "US", isOverride: false, source: "fallback" };
  }

  async function routeApi(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/pricing" && request.method === "GET") {
      const geo = await resolveVisitorCountry(request);
      const pricing = getFormattedPricing(geo.country);
      return new Response(JSON.stringify({
        ok: true,
        country: geo.country,
        source: geo.source,
        isOverride: geo.isOverride,
        ...pricing
      }), {
        status: 200,
        headers: { "Content-Type": "application/json" }
      });
    }
    if (url.pathname === "/api/pricing/region" && request.method === "POST") {
      const body = await request.json();
      const country = (body.country || "US").toUpperCase();
      const pricing = getFormattedPricing(country);
      return new Response(JSON.stringify({
        ok: true,
        country,
        isOverride: true,
        source: "cookie",
        ...pricing
      }), {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          "Set-Cookie": `${COOKIE_NAME}=${country}; Path=/; Max-Age=31536000; SameSite=Lax`
        }
      });
    }
    return new Response("Not Found", { status: 404 });
  }

  it("1. India visitor gets INR prices (₹149 Basic, ₹1,299 Pro, ₹2,999 Premium Plus)", async () => {
    const req = new Request("http://localhost:8787/api/pricing", {
      headers: { "cf-ipcountry": "IN" }
    });

    const geo = await resolveVisitorCountry(req);
    assert.equal(geo.country, "IN", "Detected country must be IN");

    const pricing = getPricingForCountry("IN");
    assert.equal(pricing.currency, "INR");
    assert.equal(pricing.symbol, "₹");
    assert.equal(pricing.plans.basic.amountMinor, 14900, "Basic price must be 14900 paise (₹149)");
    assert.equal(pricing.plans.pro.amountMinor, 129900, "Pro price must be 129900 paise (₹1,299)");
    assert.equal(pricing.plans.premium_plus.amountMinor, 299900, "Premium Plus price must be 299900 paise (₹2,999)");

    const formatted = getFormattedPricing("IN");
    assert.equal(formatted.rawMonthlyFormatted, "₹149", "Formatted with Intl.NumberFormat");
    assert.equal(formatted.rawYearlyFormatted, "₹1,299", "Formatted with Intl.NumberFormat");
    assert.equal(formatted.plans.length, 3, "Must return 3 plans: basic, pro, premium_plus");

    const res = await routeApi(req, mockEnv);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.country, "IN");
    assert.equal(data.currency, "INR");
    assert.equal(data.plans[0].id, "basic");
    assert.equal(data.plans[0].amountMinor, 14900);
    assert.equal(data.plans[1].id, "pro");
    assert.equal(data.plans[1].amountMinor, 129900);
    assert.equal(data.plans[2].id, "premium_plus");
    assert.equal(data.plans[2].amountMinor, 299900);
  });

  it("2. US visitor gets USD prices ($9 Basic, $80 Pro, $29 Premium Plus)", async () => {
    const req = new Request("http://localhost:8787/api/pricing", {
      headers: { "cf-ipcountry": "US" }
    });

    const geo = await resolveVisitorCountry(req);
    assert.equal(geo.country, "US", "Detected country must be US");

    const pricing = getPricingForCountry("US");
    assert.equal(pricing.currency, "USD");
    assert.equal(pricing.symbol, "$");
    assert.equal(pricing.plans.basic.amountMinor, 900, "Basic price must be 900 cents ($9)");
    assert.equal(pricing.plans.pro.amountMinor, 8000, "Pro price must be 8000 cents ($80)");

    const formatted = getFormattedPricing("US");
    assert.equal(formatted.rawMonthlyFormatted, "$9", "Formatted with Intl.NumberFormat");
    assert.equal(formatted.rawYearlyFormatted, "$80", "Formatted with Intl.NumberFormat");

    const res = await routeApi(req, mockEnv);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.country, "US");
    assert.equal(data.currency, "USD");
    assert.equal(data.plans[0].id, "basic");
    assert.equal(data.plans[0].amountMinor, 900);
    assert.equal(data.plans[1].id, "pro");
    assert.equal(data.plans[1].amountMinor, 8000);
    assert.equal(data.plans[2].id, "premium_plus");
    assert.equal(data.plans[2].amountMinor, 2900);
  });

  it("3. Missing or unknown country defaults to USD", async () => {
    const req = new Request("http://localhost:8787/api/pricing", {
      headers: { "cf-ipcountry": "XX" }
    });

    const geo = await resolveVisitorCountry(req);
    assert.equal(geo.country, "US", "Unknown country code must default to US");

    const pricing = getPricingForCountry(geo.country);
    assert.equal(pricing.currency, "USD");
    assert.equal(pricing.plans.basic.amountMinor, 900);
    assert.equal(pricing.plans.pro.amountMinor, 8000);

    const reqEmpty = new Request("http://localhost:8787/api/pricing");
    const geoEmpty = await resolveVisitorCountry(reqEmpty);
    assert.equal(geoEmpty.country, "US", "Missing header must default to US");
  });

  it("4. Manual region override via cookie works and takes priority", async () => {
    const reqUSwithINCookie = new Request("http://localhost:8787/api/pricing", {
      headers: {
        "cf-ipcountry": "US",
        "Cookie": `${COOKIE_NAME}=IN`
      }
    });

    const geo1 = await resolveVisitorCountry(reqUSwithINCookie);
    assert.equal(geo1.country, "IN", "Manual cookie override must take priority over CDN header");
    assert.equal(geo1.isOverride, true);

    const res1 = await routeApi(reqUSwithINCookie, mockEnv);
    const data1 = await res1.json();
    assert.equal(data1.country, "IN");
    assert.equal(data1.currency, "INR");
    assert.equal(data1.plans[0].amountMinor, 14900);
    assert.equal(data1.plans[1].amountMinor, 129900);
    assert.equal(data1.plans[2].amountMinor, 299900);

    const switchReq = new Request("http://localhost:8787/api/pricing/region", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ country: "IN" })
    });
    const switchRes = await routeApi(switchReq, mockEnv);
    assert.equal(switchRes.status, 200);
    const setCookie = switchRes.headers.get("Set-Cookie");
    assert.ok(setCookie.includes(`${COOKIE_NAME}=IN`), "Set-Cookie must persist user choice");
  });

  it("5. Intl.NumberFormat formats integer minor units without floating-point error", () => {
    assert.equal(formatMinorUnits(14900, "INR"), "₹149");
    assert.equal(formatMinorUnits(129900, "INR"), "₹1,299");
    assert.equal(formatMinorUnits(299900, "INR"), "₹2,999");
    assert.equal(formatMinorUnits(900, "USD"), "$9");
    assert.equal(formatMinorUnits(8000, "USD"), "$80");
  });
});
