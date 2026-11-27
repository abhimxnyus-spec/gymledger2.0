import { describe, it, before, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";
import {
  routeApi,
  ensureNewsletterTable,
  _resetNewsletterCache
} from "../src/index.js";

function createD1Adapter(sqlite) {
  return {
    prepare(sql) {
      return {
        _binds: [],
        bind(...args) {
          this._binds = args.map(arg => (arg === undefined ? null : arg));
          return this;
        },
        async first() {
          const stmt = sqlite.prepare(sql);
          const row = stmt.get(...this._binds);
          return row || null;
        },
        async all() {
          const stmt = sqlite.prepare(sql);
          const results = stmt.all(...this._binds);
          return { results };
        },
        async run() {
          const stmt = sqlite.prepare(sql);
          const info = stmt.run(...this._binds);
          return { meta: { changes: info.changes }, success: true };
        }
      };
    },
    async batch(stmts) {
      for (const s of stmts) {
        await s.run();
      }
    }
  };
}

describe("GymLedger — Newsletter Subscription & Cache Verification Suite", () => {
  let sqlite;
  let d1;
  let env;

  beforeEach(() => {
    sqlite = new DatabaseSync(":memory:");
    d1 = createD1Adapter(sqlite);
    env = { DB: d1 };
    _resetNewsletterCache();
  });

  it("1. POST /api/newsletter succeeds with valid email and stores in D1", async () => {
    const req = new Request("https://gymledger.online/api/newsletter", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "cf-connecting-ip": "103.21.244.2"
      },
      body: JSON.stringify({ email: "owner@ironforgegym.com" })
    });

    const res = await routeApi(req, env);
    assert.equal(res.status, 200, "Should return 200 OK");
    const json = await res.json();
    assert.equal(json.ok, true);
    assert.match(json.message, /subscribing/i);

    // Verify row was stored in DB
    const row = sqlite.prepare("SELECT * FROM newsletter_subscribers WHERE email = ?").get("owner@ironforgegym.com");
    assert.ok(row, "Subscriber row must exist in DB");
    assert.equal(row.email, "owner@ironforgegym.com");
    assert.ok(row.ip_hash, "Must store IP hash");
    assert.ok(row.created_at, "Must have created_at timestamp");
  });

  it("2. POST /api/newsletter is idempotent for duplicate email subscriptions", async () => {
    const makeReq = () => new Request("https://gymledger.online/api/newsletter", {
      method: "POST",
      headers: { "content-type": "application/json", "cf-connecting-ip": "103.21.244.3" },
      body: JSON.stringify({ email: "member@gym.in" })
    });

    const res1 = await routeApi(makeReq(), env);
    assert.equal(res1.status, 200);

    const res2 = await routeApi(makeReq(), env);
    assert.equal(res2.status, 200, "Duplicate subscription should still return 200");

    const rows = sqlite.prepare("SELECT * FROM newsletter_subscribers WHERE email = ?").all("member@gym.in");
    assert.equal(rows.length, 1, "Must have exactly 1 record for that email");
  });

  it("3. POST /api/newsletter rejects invalid emails with 400", async () => {
    const invalidEmails = [
      "",
      "notanemail",
      "missing@domain",
      "@nodomain.com",
      "spaces in@email.com",
      "a".repeat(250) + "@toolong.com"
    ];

    for (const email of invalidEmails) {
      const req = new Request("https://gymledger.online/api/newsletter", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email })
      });
      const res = await routeApi(req, env);
      assert.equal(res.status, 400, `Email '${email}' must be rejected with 400`);
      const json = await res.json();
      assert.match(json.error, /valid email/i);
    }
  });

  it("4. Verifies public/_headers ensures unversioned CSS and JS are not cached for 1 year", () => {
    const headersContent = fs.readFileSync("public/_headers", "utf8");
    const lines = headersContent.split("\n");
    let inCssSection = false;
    let cssCacheControl = null;
    let inJsSection = false;
    let jsCacheControl = null;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (line === "/*.css") {
        inCssSection = true;
        inJsSection = false;
      } else if (line === "/*.js") {
        inJsSection = true;
        inCssSection = false;
      } else if (line.startsWith("Cache-Control:")) {
        if (inCssSection && !cssCacheControl) cssCacheControl = line;
        if (inJsSection && !jsCacheControl) jsCacheControl = line;
      } else if (line.startsWith("/") || line.startsWith("#")) {
        inCssSection = false;
        inJsSection = false;
      }
    }

    assert.ok(cssCacheControl, "Must define Cache-Control for /*.css");
    assert.ok(!cssCacheControl.includes("immutable"), "Unversioned /*.css must NOT have immutable in _headers");
    assert.ok(cssCacheControl.includes("no-cache"), "Unversioned /*.css must have no-cache");

    assert.ok(jsCacheControl, "Must define Cache-Control for /*.js");
    assert.ok(!jsCacheControl.includes("immutable"), "Unversioned /*.js must NOT have immutable in _headers");
    assert.ok(jsCacheControl.includes("no-cache"), "Unversioned /*.js must have no-cache");
  });

  it("5. Verifies all static HTML files link versioned assets and reserve 72px header height", () => {
    const publicFiles = fs.readdirSync("public").filter(f => f.endsWith(".html"));
    assert.ok(publicFiles.length > 20, "Should have multiple HTML files");

    for (const f of publicFiles) {
      const html = fs.readFileSync(path.join("public", f), "utf8");
      
      // If file contains local script or style, verify it has ?v=
      const assetMatches = [...html.matchAll(/<(?:script[^>]+src|link[^>]+href)=["']([^"']+\.(?:js|css)(?:\?[^"']*)?)["']/gi)];
      for (const m of assetMatches) {
        const url = m[1];
        if (!url.startsWith("http") && !url.startsWith("//") && !url.startsWith("/assets/") && url !== "/sw.js") {
          assert.match(url, /\?v=[a-f0-9]{8,12}$/, `Asset '${url}' in ${f} must have ?v=<hash>`);
        }
      }

      // If file has site-header, verify canonical logo is present
      if (html.includes('class="site-header"')) {
        assert.ok(html.includes('class="brand-logo"'), `${f} must contain brand-logo`);
        assert.ok(html.includes('src="/logo.png"'), `${f} must use canonical /logo.png`);
      }
    }

    // Verify 72px header reservation in CSS
    const styleCss = fs.readFileSync("public/style.css", "utf8");
    const stylesCss = fs.readFileSync("public/styles.css", "utf8");
    assert.match(styleCss, /\.site-header\s*\{[^}]*height:\s*72px;/, "style.css must reserve 72px header height");
    assert.match(stylesCss, /\.site-header\s*\{[^}]*height:\s*72px;/, "styles.css must reserve 72px header height");
  });

  it("6. Verifies layout.js contains guarded service worker controllerchange reload logic", () => {
    const layoutJs = fs.readFileSync("public/layout.js", "utf8");
    assert.ok(layoutJs.includes("hadPreviousController"), "Must check hadPreviousController");
    assert.ok(layoutJs.includes("/kiosk"), "Must guard against kiosk path");
    assert.ok(layoutJs.includes("/checkin"), "Must guard against checkin path");
    assert.ok(layoutJs.includes("isInputActive") || layoutJs.includes("hasDirtyInput"), "Must guard against active form/input");
    assert.ok(layoutJs.includes("refreshing"), "Must guard against multiple reloads");
  });
});
