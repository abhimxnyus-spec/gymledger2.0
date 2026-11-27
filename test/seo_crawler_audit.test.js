import test, { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { isSeoCrawler, renderSeoPrerenderedHtml } from "../src/index.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");

describe("GymLedger — SEO Audit & Seobility Crawler Fixes Verification", () => {
  const indexHtmlPath = path.join(rootDir, "public", "index.html");
  const serverJsPath = path.join(rootDir, "src", "index.js");

  const indexHtml = fs.readFileSync(indexHtmlPath, "utf8");
  const serverJs = fs.readFileSync(serverJsPath, "utf8");
  const crawlerHtml = renderSeoPrerenderedHtml("https://gymledger.online/");

  it("1. isSeoCrawler correctly detects search engines/audit bots and ignores regular browsers", () => {
    const crawlerUas = [
      "Mozilla/5.0 (compatible; Seobility/3.0; +https://www.seobility.net/en/bot.html)",
      "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
      "Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)",
      "Mozilla/5.0 (compatible; AhrefsBot/7.0; +http://ahrefs.com/robot/)",
      "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko; Google-Lighthouse) Chrome/120.0.0.0 Safari/537.36"
    ];
    for (const ua of crawlerUas) {
      const req = new Request("https://gymledger.online/", { headers: { "user-agent": ua } });
      assert.equal(isSeoCrawler(req), true, `Must detect ${ua} as crawler`);
    }

    const browserUas = [
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Safari/605.1.15",
      "Mozilla/5.0 (iPhone; CPU iPhone OS 17_3 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148"
    ];
    for (const ua of browserUas) {
      const req = new Request("https://gymledger.online/", { headers: { "user-agent": ua } });
      assert.equal(isSeoCrawler(req), false, `Must detect ${ua} as regular user browser`);
    }

    // Query flag override
    const flagReq = new Request("https://gymledger.online/?_seo=1", { headers: { "user-agent": browserUas[0] } });
    assert.equal(isSeoCrawler(flagReq), true, "Must detect ?_seo=1 override flag");
  });

  it("2. Human index.html has clean #app loading state with zero static layout flash (prevents FOUC)", () => {
    assert.match(
      indexHtml,
      /<div id="app"><div class="loading">GYMLEDGER <span>LOADING WORKSPACE…<\/span><\/div><\/div>/,
      "Human index.html must mount only the sleek loading workspace so user never sees a flash of different layout"
    );
    assert.ok(
      !indexHtml.includes('<header class="site-header" id="site-header" role="banner">'),
      "Human index.html must NOT contain static site-header inside #app"
    );
  });

  it("3. Crawler pre-rendered HTML contains H1 heading matching page title and keywords", () => {
    assert.match(
      crawlerHtml,
      /<h1[^>]*>GymLedger\s*[|—]\s*Gym Management Software India<\/h1>/i,
      "Must have H1 heading with 'GymLedger | Gym Management Software India'"
    );
  });

  it("4. Crawler pre-rendered HTML contains good heading hierarchy (H1, H2, H3)", () => {
    const h1Count = (crawlerHtml.match(/<h1[^>]*>/gi) || []).length;
    const h2Count = (crawlerHtml.match(/<h2[^>]*>/gi) || []).length;
    const h3Count = (crawlerHtml.match(/<h3[^>]*>/gi) || []).length;

    assert.ok(h1Count >= 1, `Must have at least one H1 (found ${h1Count})`);
    assert.ok(h2Count >= 4, `Must have multiple H2 headings (found ${h2Count})`);
    assert.ok(h3Count >= 4, `Must have multiple H3 subheadings (found ${h3Count})`);
  });

  it("5. Crawler pre-rendered HTML contains rich internal links (>20 links) for site crawlers", () => {
    const internalLinks = (crawlerHtml.match(/href="\/[^"]*"/g) || []);
    assert.ok(
      internalLinks.length >= 20,
      `Must contain at least 20 internal links for SEO crawlers (found ${internalLinks.length})`
    );
    assert.match(crawlerHtml, /href="\/features"/);
    assert.match(crawlerHtml, /href="\/pricing"/);
    assert.match(crawlerHtml, /href="\/gym-churn-calculator"/);
    assert.match(crawlerHtml, /href="\/gym-pricing-calculator"/);
    assert.match(crawlerHtml, /href="\/blog"/);
  });

  it("6. Crawler pre-rendered HTML word count is substantive (>400 words, resolving 'word count: 3')", () => {
    const stripped = crawlerHtml
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    const words = stripped.split(" ").filter(Boolean);
    assert.ok(
      words.length >= 400,
      `Raw crawler HTML word count must be >= 400 words (found ${words.length})`
    );
  });

  it("7. Worker fetch handler implements 301 Permanent Redirect for www to apex domain", () => {
    assert.match(serverJs, /host\s*===\s*"www\.gymledger\.online"/);
    assert.match(serverJs, /status:\s*301/);
    assert.match(serverJs, /Location":\s*targetUrl\.toString\(\)/);
  });

  it("8. Worker fetch handler enforces 301 Permanent Redirect for HTTP to HTTPS in production", () => {
    assert.match(serverJs, /forwardedProto\s*===\s*"http"/);
    assert.match(serverJs, /targetUrl\.protocol\s*=\s*"https:"/);
  });
});
