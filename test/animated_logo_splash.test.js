import test, { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

describe("GymLedger — Animated Logo Splash & Header Slot Test Suite", () => {
  const rootDir = process.cwd();

  it("1. Verifies all assets exist in public/assets/gl-logo, gl-logo.css, and gl-splash.js", () => {
    const webpFiles = ["c.webp", "l.webp", "r.webp", "w.webp"];
    for (const f of webpFiles) {
      const p = path.join(rootDir, "public", "assets", "gl-logo", f);
      assert.ok(fs.existsSync(p), `Missing asset: ${f}`);
      const stat = fs.statSync(p);
      assert.ok(stat.size > 1000, `Asset ${f} seems too small (${stat.size} bytes)`);
    }

    assert.ok(fs.existsSync(path.join(rootDir, "public", "gl-logo.css")), "Missing public/gl-logo.css");
    assert.ok(fs.existsSync(path.join(rootDir, "public", "gl-splash.js")), "Missing public/gl-splash.js");
  });

  it("2. Verifies gl-logo.css references correct asset URLs and layer definitions", () => {
    const css = fs.readFileSync(path.join(rootDir, "public", "gl-logo.css"), "utf-8");
    assert.match(css, /\/assets\/gl-logo\/l\.webp/, "gl-logo.css must point to /assets/gl-logo/l.webp");
    assert.match(css, /\/assets\/gl-logo\/c\.webp/, "gl-logo.css must point to /assets/gl-logo/c.webp");
    assert.match(css, /\/assets\/gl-logo\/r\.webp/, "gl-logo.css must point to /assets/gl-logo/r.webp");
    assert.match(css, /\/assets\/gl-logo\/w\.webp/, "gl-logo.css must point to /assets/gl-logo/w.webp");
    assert.match(css, /aspect-ratio:\s*1000\/485/, "gl-logo.css must enforce aspect-ratio: 1000/485");
    assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)/, "gl-logo.css must support reduced motion");
  });

  it("3. Verifies index.html has inline script and stylesheets as the very first items in <head>", () => {
    const html = fs.readFileSync(path.join(rootDir, "public", "index.html"), "utf-8");
    const headOpenIdx = html.indexOf("<head>");
    assert.ok(headOpenIdx !== -1, "index.html must contain <head>");

    const headContent = html.slice(headOpenIdx + 6, headOpenIdx + 1500);
    assert.match(headContent, /<script>[\s\S]*?EVERY_VISIT\s*=\s*false/, "Inline script must be first in <head> with EVERY_VISIT = false");
    assert.match(headContent, /prefers-reduced-motion/, "Inline script must check prefers-reduced-motion");
    assert.match(headContent, /sessionStorage\.getItem\('gl_splash_seen'\)/, "Inline script must check gl_splash_seen in sessionStorage");
    assert.match(headContent, /document\.documentElement\.classList\.add\('gl-splash-on'\)/, "Inline script must add gl-splash-on class");
    assert.match(headContent, /setTimeout\([\s\S]*?7000\)/, "Inline script must contain 7000ms failsafe");
    assert.match(headContent, /<link\s+rel="stylesheet"\s+href="\/gl-logo\.css(?:\?v=[^"]*)?">/, "Must link gl-logo.css in <head>");
    assert.match(headContent, /<link\s+rel="preload"\s+as="image"\s+href="\/assets\/gl-logo\/c\.webp">/, "Must preload c.webp");
    assert.match(headContent, /<link\s+rel="preload"\s+as="image"\s+href="\/assets\/gl-logo\/w\.webp">/, "Must preload w.webp");
  });

  it("4. Verifies index.html loads gl-splash.js before </body> and keeps DOM content intact", () => {
    const html = fs.readFileSync(path.join(rootDir, "public", "index.html"), "utf-8");
    assert.match(html, /<script\s+src="\/gl-splash\.js(?:\?v=[^"]*)?"\s+defer><\/script>\s*<\/body>/, "gl-splash.js must load before </body>");
    assert.ok(html.includes('<div id="app">'), "Real DOM container #app must be present under the splash");
    assert.ok(html.includes('<noscript>'), "Crawler fallback <noscript> must be present");
  });

  it("5. Verifies header logo slot in public/app.js renders required markup", () => {
    const appJs = fs.readFileSync(path.join(rootDir, "public", "app.js"), "utf-8");
    assert.match(appJs, /id="gl-slot"/, "app.js must render an element with id='gl-slot'");
    assert.match(appJs, /class="gl-logo\s+gl-live"/, "app.js must render span.gl-logo.gl-live inside #gl-slot");
    assert.match(appJs, /<i\s+class="gl-layer\s+gl-l"><\/i>/, "gl-layer gl-l must be present");
    assert.match(appJs, /<i\s+class="gl-layer\s+gl-r"><\/i>/, "gl-layer gl-r must be present");
    assert.match(appJs, /<i\s+class="gl-layer\s+gl-c"><\/i>/, "gl-layer gl-c must be present");
    assert.match(appJs, /<i\s+class="gl-layer\s+gl-w"><\/i>/, "gl-layer gl-w must be present");
    assert.match(appJs, /href="\/"/, "#gl-slot must link to '/'");
  });

  it("6. Verifies public/styles.css reserves space for #gl-slot with zero CLS on desktop and mobile", () => {
    const css = fs.readFileSync(path.join(rootDir, "public", "styles.css"), "utf-8");
    assert.match(css, /#gl-slot\s*\{[\s\S]*?width:\s*136px;[\s\S]*?aspect-ratio:\s*1000\s*\/\s*485;/, "Desktop styles must reserve width 136px with 1000/485 aspect-ratio");
    assert.match(css, /@media\s*\(max-width:\s*480px\)[\s\S]*?#gl-slot\s*\{[\s\S]*?width:\s*110px/, "Mobile styles must size down to 110px on small screens");
  });

  it("7. Verifies gl-splash.js logic: failsafe, skip controls, and flight animation", () => {
    const js = fs.readFileSync(path.join(rootDir, "public", "gl-splash.js"), "utf-8");
    assert.match(js, /aria-hidden['"]?,\s*['"]true['"]/, "Splash overlay must set aria-hidden='true'");
    assert.match(js, /setTimeout\([^)]+7000\)/, "gl-splash.js must contain 7-second failsafe");
    assert.match(js, /Escape/, "gl-splash.js must allow Esc key to skip");
    assert.match(js, /addEventListener\(['"]click['"]/, "gl-splash.js must allow click to skip");
    assert.match(js, /sessionStorage\.setItem\(['"]gl_splash_seen['"]/, "gl-splash.js must record seen in sessionStorage");
    assert.match(js, /document\.querySelector\(['"]#gl-slot\s+\.gl-logo['"]\)/, "gl-splash.js must dynamically resolve header logo position");
  });

  it("8. Verifies login and app screens do NOT render #gl-slot (isolated strictly to landing header)", () => {
    const appJs = fs.readFileSync(path.join(rootDir, "public", "app.js"), "utf-8");
    
    // authPage (login) uses brand()
    const loginSection = appJs.slice(appJs.indexOf("function authPage("), appJs.indexOf("function forgotPasswordModal("));
    assert.ok(!loginSection.includes('id="gl-slot"'), "Login page must not contain #gl-slot");

    // shell() (dashboard sidebar) uses brand()
    const shellSection = appJs.slice(appJs.indexOf("function shell()"), appJs.indexOf("function renderPage()"));
    assert.ok(!shellSection.includes('id="gl-slot"'), "App shell sidebar must not contain #gl-slot");
  });
});
