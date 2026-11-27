const fs = require('fs');
const appJs = fs.readFileSync('public/app.js', 'utf8');
const lines = appJs.split('\n');
console.log('Search for window.location.pathname:');
lines.forEach((l, i) => {
  if (l.includes('window.location.pathname') || l.includes('location.pathname')) {
    console.log(`${i+1}: ${l}`);
  }
});
