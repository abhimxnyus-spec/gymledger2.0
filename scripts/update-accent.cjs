const fs = require('fs');

// 1. Update public/styles.css :root and button/gradient/tint rules
let css = fs.readFileSync('public/styles.css', 'utf8');

const newRoot = `:root {
  --accent:        #8dfa04;  /* main brand green, matches the logo */
  --accent-light:  #a8fc0d;  /* hover state, highlights */
  --accent-deep:   #05c803;  /* pressed state, gradient end */
  --on-accent:     #080b0a;  /* text on top of accent, unchanged */

  --bg:            #080b0a;  /* page background */
  --surface:       #101613;  /* cards, panels, sections */
  --surface-2:     #16201a;  /* icon tiles, highlighted rows, selected member row */
  --input-bg:      #0a0f0c;  /* inputs, search boxes, inner stat boxes, radius toggle track */

  --border:        #1f2924;  /* card and input borders, dividers */
  --border-strong: #26302a;  /* pills, outlined buttons, avatar circle */
  --border-btn:    #2c3731;  /* secondary (outline) button border */

  --text:          #eef2ee;  /* headings and main text */
  --text-muted:    #a9b4ad;  /* paragraphs, nav links, descriptions */
  --text-dim:      #7d8a82;  /* placeholders, small labels, footer, helper notes */

  /* Aliases & preserved status colors */
  --panel:         var(--surface);
  --panel2:        var(--surface-2);
  --muted:         var(--text-muted);
  --line:          var(--border);
  --green:         var(--accent);
  --green2:        var(--accent-deep);
  --radius:        24px;
  --danger:        #fb7185;
  --amber:         #fbbf24;

  font-family: 'Instrument Sans', system-ui, sans-serif;
}`;

css = css.replace(/:root\s*\{[^}]+\}/, newRoot);

// Ensure primary buttons use hover and active states as requested:
css = css.replace(/\.btn-primary\{[^}]+\}/g, '.btn-primary{background:var(--accent);color:var(--on-accent);font-weight:600;border:0;transition:background .15s,transform .15s}.btn-primary:hover{background:var(--accent-light);filter:none;transform:translateY(-1px)}.btn-primary:active{background:var(--accent-deep);transform:translateY(0)}');

// Tints and glow replacements
css = css.replace(/rgba\(74,\s*222,\s*128,\s*0?\.\d+\)/gi, 'rgba(141, 250, 4, 0.12)');
css = css.replace(/#4ade8015/gi, 'rgba(141, 250, 4, 0.08)');
css = css.replace(/#4ade801a/gi, 'rgba(141, 250, 4, 0.12)');
css = css.replace(/#4ade8020/gi, 'rgba(141, 250, 4, 0.15)');
css = css.replace(/#4ade8026/gi, 'rgba(141, 250, 4, 0.15)');
css = css.replace(/#4ade8033/gi, 'rgba(141, 250, 4, 0.20)');
css = css.replace(/#4ade8040/gi, 'rgba(141, 250, 4, 0.25)');
css = css.replace(/#4ade8080/gi, 'rgba(141, 250, 4, 0.50)');

// Hero headline second line rule & pill tints
const heroHeadlineRule = `
.hero h1 em, .hero-content h1 em {
  color: var(--accent) !important;
  font-style: normal;
}
.pill-accent, .topbar-tagline {
  background: rgba(141, 250, 4, 0.12) !important;
  border: 1px solid rgba(141, 250, 4, 0.35) !important;
  color: var(--accent) !important;
}
.badge.active {
  background: var(--accent) !important;
  color: var(--on-accent) !important;
}
`;
if (!css.includes('.hero h1 em')) {
  css += heroHeadlineRule;
}

// Replace any remaining #c6f432 in styles.css
css = css.replace(/#c6f432/gi, '#8dfa04');

fs.writeFileSync('public/styles.css', css, 'utf8');
console.log('styles.css updated with #8dfa04 palette.');

// 2. Update public/index.html
let html = fs.readFileSync('public/index.html', 'utf8');
html = html.replace(/#c6f432/gi, '#8dfa04');
fs.writeFileSync('public/index.html', html, 'utf8');

// 3. Update src/index.js
let src = fs.readFileSync('src/index.js', 'utf8');
src = src.replace(/#c6f432/gi, '#8dfa04');
fs.writeFileSync('src/index.js', src, 'utf8');

// 4. Update public/app.js
let js = fs.readFileSync('public/app.js', 'utf8');
js = js.replace(/#c6f432/gi, '#8dfa04');
fs.writeFileSync('public/app.js', js, 'utf8');

console.log('All files updated to #8dfa04 successfully.');
