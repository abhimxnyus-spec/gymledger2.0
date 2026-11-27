const fs = require('fs');
const path = require('path');

const code = fs.readFileSync(path.join(__dirname, '..', 'public', 'app.js'), 'utf8');
const lines = code.split('\n');

// Find all template strings in app.js
// Look for ${...} across lines
const results = [];

// Keywords that denote user or tenant input:
const userProps = [
  'name', 'full_name', 'phone', 'email', 'address', 'locality', 'city', 'state', 'pincode', 'country',
  'notes', 'note', 'title', 'description', 'desc', 'bio', 'specialty', 'brand', 'gym_name', 'gymName',
  'slug', 'headline', 'announcement', 'badge', 'hero_text', 'tagline', 'social', 'instagram', 'facebook',
  'website', 'url', 'photo', 'photo_url', 'image', 'member_number', 'member_code', 'legacy_id', 'code'
];

for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  const matches = line.match(/\$\{([^}]+)\}/g);
  if (!matches) continue;

  for (const m of matches) {
    const expr = m.slice(2, -1).trim();

    // Skip if already escaped
    if (expr.includes('esc(') || expr.includes('escapeHtml(') || expr.includes('encodeURIComponent(')) continue;
    // Skip formatting functions
    if (expr.startsWith('money(') || expr.startsWith('formatDate') || expr.startsWith('today()') || expr.startsWith('Number(')) continue;
    // Skip standard numbers / booleans / safe UI states
    if (/^(true|false|\d+|i|idx|index)$/.test(expr)) continue;
    // Skip t() translation calls
    if (expr.startsWith('t(')) continue;

    // Check if expr references any user-controlled properties
    const hasUserProp = userProps.some(prop => {
      // Check for .prop or prop alone if variable is named after property
      const regex = new RegExp(`\\b${prop}\\b`);
      return regex.test(expr);
    });

    if (hasUserProp) {
      // Ignore if it's a ternary choosing static string literals, e.g. status === 'expired' ? 'red' : 'green'
      if (/^[a-zA-Z0-9_.]+\s*===?\s*['"][^'"]*['"]\s*\?\s*['"][^'"]*['"]\s*:\s*['"][^'"]*['"]$/.test(expr)) continue;
      // Ignore length check: e.g. members.length
      if (expr.endsWith('.length')) continue;
      // Ignore URL encoding or safe ID/CSS class checks
      if (expr.includes('.toLowerCase()') && expr.includes('replace(')) continue;

      results.push({
        line: i + 1,
        expr,
        lineText: line.trim()
      });
    }
  }
}

console.log(`Deep audit found ${results.length} candidate user-prop interpolations without esc():`);
results.forEach(r => console.log(`L${r.line}: ${r.expr}  -->  ${r.lineText.slice(0, 110)}`));
