const fs = require('fs');
const appJs = fs.readFileSync('public/app.js', 'utf8');
const lines = appJs.split('\n');
console.log('Lines 1340-1360:');
console.log(lines.slice(1339, 1360).join('\n'));
console.log('--- Search pathname === "/login" ---');
lines.forEach((l, i) => {
  if (l.includes('"/login"') || l.includes("'/login'")) {
    console.log(`${i+1}: ${l}`);
  }
});
