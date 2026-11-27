const fs = require('fs');
const path = require('path');

const srcPath = path.join(__dirname, '..', 'src', 'index.js');
const src = fs.readFileSync(srcPath, 'utf8');
const lines = src.split('\n');

const roleChecks = [];
lines.forEach((l, idx) => {
  if (l.includes('user.role') || l.includes('role ===') || l.includes('role !==')) {
    roleChecks.push({ line: idx + 1, text: l.trim() });
  }
});

console.log(`Found ${roleChecks.length} role checks in src/index.js:`);
roleChecks.forEach(r => console.log(`L${r.line}: ${r.text}`));
