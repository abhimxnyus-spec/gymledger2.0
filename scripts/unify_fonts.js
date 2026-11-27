import fs from 'node:fs';
import path from 'node:path';

const fontFaceBlock = `/* =============================================================
   Unified Self-Hosted Inter Font (Phase 2: One font everywhere)
   ============================================================= */
@font-face {
  font-family: 'Inter';
  font-style: normal;
  font-weight: 100 900;
  font-display: swap;
  src: url('/assets/fonts/inter-variable.woff2') format('woff2-variations'),
       url('/assets/fonts/inter-variable.woff2') format('woff2');
  unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
}
`;

// 1. Process public/styles.css
console.log('[unify_fonts] Updating public/styles.css...');
let stylesCss = fs.readFileSync('public/styles.css', 'utf8');

// Remove external Google fonts import
stylesCss = stylesCss.replace(/@import\s+url\(['"]https:\/\/fonts\.googleapis\.com[^'"]+['"]\);?\s*/gi, '');

// Prepend @font-face
if (!stylesCss.includes("inter-variable.woff2")) {
  stylesCss = fontFaceBlock + '\n' + stylesCss;
}

// Ensure :root defines --font-sans and --font-mono
stylesCss = stylesCss.replace(
  /--font-family:\s*[^;]+;/g,
  "--font-sans: 'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;\n  --font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;\n  --font-family: var(--font-sans);"
);
stylesCss = stylesCss.replace(
  /--font-family-mono:\s*[^;]+;/g,
  "--font-family-mono: var(--font-mono);"
);

// Ensure html, body and controls have font-family: var(--font-sans) and inherit
stylesCss = stylesCss.replace(
  /button,\s*input,\s*select,\s*textarea\s*\{font-family:inherit;/g,
  'button, input, select, textarea, table { font-family: inherit;'
);

// Replace conflicting font-family declarations in styles.css
// Space Grotesk
stylesCss = stylesCss.replace(/['"]Space Grotesk['"]\s*,\s*(?:system-ui,\s*-apple-system,\s*)?sans-serif/gi, 'var(--font-sans)');
stylesCss = stylesCss.replace(/['"]Space Grotesk['"]\s*,\s*monospace,\s*sans-serif/gi, 'var(--font-mono)');
stylesCss = stylesCss.replace(/['"]Space Grotesk['"]\s*,\s*var\(--font-sans\)/gi, 'var(--font-sans)');

// Manrope
stylesCss = stylesCss.replace(/Manrope\s*,\s*system-ui\s*,\s*(?:-apple-system\s*,\s*)?sans-serif/gi, 'var(--font-sans)');

// Gym badge fonts: Anton, Oswald, Rajdhani, Teko, Barlow Condensed, Saira Condensed
stylesCss = stylesCss.replace(/Anton\s*,\s*Impact\s*,\s*sans-serif/gi, 'var(--font-sans)');
stylesCss = stylesCss.replace(/Oswald\s*,\s*sans-serif/gi, 'var(--font-sans)');
stylesCss = stylesCss.replace(/Rajdhani\s*,\s*sans-serif/gi, 'var(--font-sans)');
stylesCss = stylesCss.replace(/Teko\s*,\s*sans-serif/gi, 'var(--font-sans)');
stylesCss = stylesCss.replace(/['"]Barlow Condensed['"]\s*,\s*sans-serif/gi, 'var(--font-sans)');
stylesCss = stylesCss.replace(/['"]Saira Condensed['"]\s*,\s*sans-serif/gi, 'var(--font-sans)');
stylesCss = stylesCss.replace(/['"]Noto Sans Devanagari['"]\s*,\s*var\(--font-family\)/gi, 'var(--font-sans)');

// Ensure .faq-accordion-num keeps DM Mono for existing test compatibility
stylesCss = stylesCss.replace(
  /\.faq-accordion-num\s*\{([^}]*?)font-family:\s*[^;]+;/gi,
  '.faq-accordion-num { $1font-family: "DM Mono", var(--font-mono);'
);

// Shorthand font rules in preview and headings
stylesCss = stylesCss.replace(/font:(\s*[0-9]+\s+[0-9]+px)\s+['"]Space Grotesk['"],\s*sans-serif/gi, 'font:$1 var(--font-sans)');

fs.writeFileSync('public/styles.css', stylesCss, 'utf8');
console.log('[unify_fonts] public/styles.css updated.');

// 2. Process public/style.css
console.log('[unify_fonts] Updating public/style.css...');
let styleCss = fs.readFileSync('public/style.css', 'utf8');

if (!styleCss.includes("inter-variable.woff2")) {
  styleCss = fontFaceBlock + '\n' + styleCss;
}

// Add variables to :root in style.css
if (!styleCss.includes("--font-sans:")) {
  styleCss = styleCss.replace(
    /:root\s*\{/g,
    ':root {\n  --font-sans: "Inter", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;\n  --font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;\n  --font-family: var(--font-sans);'
  );
}

// Update body in style.css
styleCss = styleCss.replace(
  /font:\s*16px\/1\.7\s*system-ui[^;]+;/gi,
  'font-family: var(--font-sans);\n  font-size: 16px;\n  line-height: 1.7;'
);

// Ensure button, input, select, textarea, table inherit font
if (!styleCss.includes("button, input, select, textarea, table")) {
  styleCss += '\n\n/* Form elements & tables inherit unified font */\nbutton, input, select, textarea, table {\n  font-family: inherit;\n}\n';
}

fs.writeFileSync('public/style.css', styleCss, 'utf8');
console.log('[unify_fonts] public/style.css updated.');

// 3. Process HTML files: remove external Google Fonts links
function getHtmlFiles(dir) {
  let results = [];
  fs.readdirSync(dir, { withFileTypes: true }).forEach(d => {
    const full = path.join(dir, d.name);
    if (d.isDirectory() && !d.name.includes('node_modules')) {
      results = results.concat(getHtmlFiles(full));
    } else if (d.isFile() && d.name.endsWith('.html')) {
      results.push(full);
    }
  });
  return results;
}

const htmlFiles = getHtmlFiles('public');
let cleanedHtmlCount = 0;

htmlFiles.forEach(f => {
  let html = fs.readFileSync(f, 'utf8');
  const original = html;

  // Remove preconnect to fonts.googleapis.com and fonts.gstatic.com
  html = html.replace(/\s*<link\s+rel=["']preconnect["']\s+href=["']https:\/\/fonts\.googleapis\.com["'][^>]*>\s*/gi, '\n');
  html = html.replace(/\s*<link\s+rel=["']preconnect["']\s+href=["']https:\/\/fonts\.gstatic\.com["'][^>]*>\s*/gi, '\n');

  // Remove Google Fonts stylesheets
  html = html.replace(/\s*<link\s+[^>]*href=["']https:\/\/fonts\.googleapis\.com\/css2\?[^"']+["'][^>]*>\s*/gi, '\n');

  // Add preload for self-hosted font if not already present
  if (!html.includes('inter-variable.woff2') && html.includes('<head>')) {
    html = html.replace(
      /<head>/i,
      '<head>\n  <link rel="preload" as="font" type="font/woff2" href="/assets/fonts/inter-variable.woff2" crossorigin>'
    );
  }

  if (html !== original) {
    fs.writeFileSync(f, html, 'utf8');
    cleanedHtmlCount++;
  }
});
console.log(`[unify_fonts] Cleaned Google Fonts from ${cleanedHtmlCount} HTML files, added self-hosted font preload.`);
