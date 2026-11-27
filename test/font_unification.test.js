import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

describe("GymLedger — Phase 2: Unified Font System Test Suite", () => {
  const rootDir = process.cwd();

  it("1. Verifies self-hosted woff2 font file exists in public/assets/fonts/ with valid size", () => {
    const fontPath = path.join(rootDir, "public", "assets", "fonts", "inter-variable.woff2");
    assert.ok(fs.existsSync(fontPath), "Self-hosted font public/assets/fonts/inter-variable.woff2 must exist");
    const stat = fs.statSync(fontPath);
    assert.ok(stat.size > 50000, `Font file size must be > 50KB (actual: ${stat.size} bytes)`);
  });

  it("2. Verifies @font-face definition loads self-hosted font with font-display: swap", () => {
    const stylesCss = fs.readFileSync(path.join(rootDir, "public", "styles.css"), "utf8");
    const styleCss = fs.readFileSync(path.join(rootDir, "public", "style.css"), "utf8");

    [stylesCss, styleCss].forEach((css, idx) => {
      const fileName = idx === 0 ? "styles.css" : "style.css";
      assert.match(css, /@font-face\s*\{[^}]*font-family:\s*['"]Inter['"]/i, `${fileName} must define @font-face for Inter`);
      assert.match(css, /font-display:\s*swap/i, `${fileName} @font-face must use font-display: swap`);
      assert.match(css, /\/assets\/fonts\/inter-variable\.woff2/, `${fileName} must point to self-hosted woff2`);
    });
  });

  it("3. Verifies CSS variables define --font-sans with required fallback stack", () => {
    const stylesCss = fs.readFileSync(path.join(rootDir, "public", "styles.css"), "utf8");
    const styleCss = fs.readFileSync(path.join(rootDir, "public", "style.css"), "utf8");

    [stylesCss, styleCss].forEach((css, idx) => {
      const fileName = idx === 0 ? "styles.css" : "style.css";
      assert.match(css, /--font-sans:\s*['"]?Inter['"]?,\s*system-ui,\s*-apple-system,\s*['"]?Segoe UI['"]?,\s*Roboto,\s*sans-serif/i, `${fileName} must define standard --font-sans fallback stack`);
      assert.match(css, /--font-mono:\s*ui-monospace/i, `${fileName} must define --font-mono for code snippets`);
    });
  });

  it("4. Verifies html/body use --font-sans and button/input/select/textarea/table inherit font", () => {
    const stylesCss = fs.readFileSync(path.join(rootDir, "public", "styles.css"), "utf8");
    const styleCss = fs.readFileSync(path.join(rootDir, "public", "style.css"), "utf8");

    assert.match(stylesCss, /html\{[^}]*font-family:\s*var\(--font-family\)/, "styles.css html must use var(--font-family)");
    assert.match(stylesCss, /body\{[^}]*font-family:\s*var\(--font-family\)/, "styles.css body must use var(--font-family)");
    assert.match(stylesCss, /button,\s*input,\s*select,\s*textarea,\s*table\s*\{[^}]*font-family:\s*inherit/i, "styles.css must set font-family: inherit on form elements and table");

    assert.match(styleCss, /body\s*\{[^}]*font-family:\s*var\(--font-sans\)/, "style.css body must use var(--font-sans)");
    assert.match(styleCss, /button,\s*input,\s*select,\s*textarea,\s*table\s*\{[^}]*font-family:\s*inherit/i, "style.css must set font-family: inherit on form elements and table");
  });

  it("5. Verifies all external Google Fonts links and imports have been eliminated across HTML files", () => {
    function getHtmlFiles(dir) {
      let results = [];
      fs.readdirSync(dir, { withFileTypes: true }).forEach(d => {
        const full = path.join(dir, d.name);
        if (d.isDirectory() && !d.name.includes("node_modules")) {
          results = results.concat(getHtmlFiles(full));
        } else if (d.isFile() && d.name.endsWith(".html")) {
          results.push(full);
        }
      });
      return results;
    }

    const htmlFiles = getHtmlFiles(path.join(rootDir, "public"));
    for (const f of htmlFiles) {
      const html = fs.readFileSync(f, "utf8");
      assert.ok(!html.includes("fonts.googleapis.com"), `File ${f} must not link to fonts.googleapis.com`);
      assert.ok(!html.includes("fonts.gstatic.com"), `File ${f} must not link to fonts.gstatic.com`);
    }

    // Verify styles.css does not have external @import
    const stylesCss = fs.readFileSync(path.join(rootDir, "public", "styles.css"), "utf8");
    assert.ok(!stylesCss.includes("fonts.googleapis.com"), "styles.css must not @import from fonts.googleapis.com");
  });

  it("6. Verifies conflicting font declarations (Space Grotesk, Manrope, Anton, Oswald, etc.) are eliminated from CSS", () => {
    const stylesCss = fs.readFileSync(path.join(rootDir, "public", "styles.css"), "utf8");
    
    assert.ok(!stylesCss.includes("'Space Grotesk', sans-serif"), "Conflicting Space Grotesk must be replaced");
    assert.ok(!stylesCss.includes("'Space Grotesk',sans-serif"), "Conflicting Space Grotesk must be replaced");
    assert.ok(!stylesCss.includes("Manrope, system-ui"), "Conflicting Manrope must be replaced");
    assert.ok(!stylesCss.includes("Anton, Impact"), "Conflicting Anton must be replaced");
    assert.ok(!stylesCss.includes("Oswald, sans-serif"), "Conflicting Oswald must be replaced");
    assert.ok(!stylesCss.includes("Rajdhani, sans-serif"), "Conflicting Rajdhani must be replaced");
    assert.ok(!stylesCss.includes("Teko, sans-serif"), "Conflicting Teko must be replaced");
    assert.ok(!stylesCss.includes("'Barlow Condensed', sans-serif"), "Conflicting Barlow Condensed must be replaced");
    assert.ok(!stylesCss.includes("'Saira Condensed', sans-serif"), "Conflicting Saira Condensed must be replaced");
  });
});
