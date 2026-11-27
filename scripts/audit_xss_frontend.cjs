const fs = require('fs');
const path = require('path');

const appJsPath = path.join(__dirname, '..', 'public', 'app.js');
const appJs = fs.readFileSync(appJsPath, 'utf8');

// Find occurrences in app.js where variables are inserted into template literals inside innerHTML or template returns
// Look for ${...} where esc(...) or money(...) or Number(...) or date(...) is NOT used on string-like member/user/gym fields
const lines = appJs.split('\n');
const suspicious = [];

lines.forEach((line, index) => {
  // Check for ${m.full_name} or ${m.phone} or ${m.notes} or ${m.address} without esc(
  const matches = line.match(/\$\{([^}]+)\}/g);
  if (matches) {
    for (const m of matches) {
      const expr = m.slice(2, -1).trim();
      // If it accesses member/user/gym/shop string fields without esc/escape/money/Number/t(
      if (
        (expr.includes('.full_name') || expr.includes('.name') || expr.includes('.notes') ||
         expr.includes('.address') || expr.includes('.phone') || expr.includes('.email') ||
         expr.includes('.gym_name') || expr.includes('.title') || expr.includes('.description')) &&
        !expr.includes('esc(') && !expr.includes('escapeHtml(') && !expr.includes('htmlEscape(') && !expr.includes('t(')
      ) {
        // Exclude purely boolean or length checks: e.g. m.notes ? ...
        if (!expr.includes(' ? ') && !expr.includes(' : ') && !expr.startsWith('!')) {
          suspicious.push({ line: index + 1, expr, lineText: line.trim() });
        }
      }
    }
  }
});

console.log(`Found ${suspicious.length} potentially unescaped string expressions in public/app.js:`);
suspicious.slice(0, 30).forEach(s => console.log(`L${s.line}: ${s.expr}  -->  ${s.lineText}`));
