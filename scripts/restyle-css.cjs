const fs = require('fs');

let css = fs.readFileSync('public/styles.css', 'utf8');

const headingFontRule = `
h1, h2, h3, h4, .stat strong, .metric strong, .brand, .page-head h1, .section-head h2 {
  font-family: 'Bricolage Grotesque', sans-serif !important;
  letter-spacing: -0.025em;
}
body, p, span, a, button, input, select, textarea, div {
  font-family: 'Instrument Sans', system-ui, sans-serif;
}
.mono-code, [class*='id-badge'] {
  font-family: 'DM Mono', monospace !important;
}
`;

const replacements = [
  // Primary & ghost buttons
  [/\.btn-primary\{background:var\(--green\);color:#062012\}/g, '.btn-primary{background:var(--accent);color:var(--on-accent);font-weight:600;border:0}'],
  [/\.btn-ghost\{border:1px solid var\(--line\);background:#0d120f;color:var\(--text\)\}/g, '.btn-ghost{border:1px solid var(--border-btn);background:transparent;color:var(--text);font-weight:500}'],
  [/\.badge\{display:inline-flex;border:1px solid #24593a;color:var\(--green\);background:#10281a;border-radius:999px;padding:4px 8px;font-size:10px;font-weight:800\}/g, '.badge{display:inline-flex;border:1px solid var(--border-strong);color:var(--on-accent);background:var(--accent);border-radius:999px;padding:4px 9px;font-size:11px;font-weight:600}'],

  // Surfaces
  [/#0d120f/gi, 'var(--surface)'],
  [/#101713/gi, 'var(--surface)'],
  [/#0b100d/gi, 'var(--surface)'],
  [/#0d1310/gi, 'var(--surface)'],
  [/#0c120e/gi, 'var(--surface)'],
  [/#111a14/gi, 'var(--surface-2)'],
  [/#151c18/gi, 'var(--surface-2)'],
  [/#17231b/gi, 'var(--surface-2)'],
  [/#11251a/gi, 'var(--surface-2)'],
  [/#16201a/gi, 'var(--surface-2)'],
  [/#183c27/gi, 'var(--surface-2)'],
  [/#0d1410/gi, 'var(--surface)'],
  [/#0e1511/gi, 'var(--surface)'],
  [/#0b110e/gi, 'var(--surface)'],
  [/#111b15/gi, 'var(--surface-2)'],

  // Inputs
  [/#080d0a/gi, 'var(--input-bg)'],
  [/#070b09/gi, 'var(--input-bg)'],
  [/#0a0f0c/gi, 'var(--input-bg)'],
  [/#070d09/gi, 'var(--input-bg)'],
  [/#090d0b/gi, 'var(--input-bg)'],
  [/#090e0b/gi, 'var(--input-bg)'],

  // Borders
  [/#26382c/gi, 'var(--border)'],
  [/#263c2f/gi, 'var(--border)'],
  [/#202e25/gi, 'var(--border)'],
  [/#28352d/gi, 'var(--border)'],
  [/#2a382f/gi, 'var(--border)'],
  [/#1d2921/gi, 'var(--border)'],
  [/#233b2c/gi, 'var(--border)'],
  [/#1f2c23/gi, 'var(--border)'],
  [/#244633/gi, 'var(--border)'],
  [/#235438/gi, 'var(--border-strong)'],
  [/#28593b/gi, 'var(--border)'],
  [/#285437/gi, 'var(--border)'],
  [/#2a4c37/gi, 'var(--border)'],
  [/#223c2c/gi, 'var(--border)'],
  [/#335b43/gi, 'var(--border-strong)'],
  [/#1f2d23/gi, 'var(--border)'],
  [/#2e6040/gi, 'var(--border-strong)'],
  [/#235235/gi, 'var(--border)'],
  [/#162019/gi, 'var(--border)'],
  [/#1a2a1f/gi, 'var(--border)'],
  [/#1c2b21/gi, 'var(--border)'],
  [/#131f17/gi, 'var(--border)'],
  [/#192a1e/gi, 'var(--border)'],
  [/#2b5c39/gi, 'var(--border)'],
  [/#24593a/gi, 'var(--border-strong)'],
  [/#204e33/gi, 'var(--border)'],

  // Accent and text on accent
  [/#4ade80/gi, 'var(--accent)'],
  [/#1c8c53/gi, 'var(--accent)'],
  [/#10b981/gi, 'var(--accent)'],
  [/#34d399/gi, 'var(--accent)'],
  [/#062012/gi, 'var(--on-accent)'],

  // Muted and dim text
  [/#9aa79e/gi, 'var(--text-muted)'],
  [/#819087/gi, 'var(--text-dim)'],
  [/#718076/gi, 'var(--text-dim)'],
  [/#c5d0c8/gi, 'var(--text)'],
  [/#c9d6ce/gi, 'var(--text-muted)'],
  [/#dce6de/gi, 'var(--text)'],
  [/#eef4ef/gi, 'var(--text)'],
  [/#e8f0ea/gi, 'var(--text)']
];

for (const [pattern, rep] of replacements) {
  css = css.replace(pattern, rep);
}

css += headingFontRule;

fs.writeFileSync('public/styles.css', css, 'utf8');
console.log('styles.css restyling completed successfully.');
