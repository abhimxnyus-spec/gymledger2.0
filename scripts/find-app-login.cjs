const fs = require('fs');
const appJs = fs.readFileSync('public/app.js', 'utf8');
console.log('--- /login in public/app.js ---');
appJs.split('\n').forEach((l, i) => {
  if (l.includes('login') && (l.includes('window.location') || l.includes('pathname') || l.includes('route'))) {
    console.log(`${i+1}: ${l}`);
  }
});
