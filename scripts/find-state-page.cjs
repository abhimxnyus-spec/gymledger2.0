const fs = require('fs');
const appJs = fs.readFileSync('public/app.js', 'utf8');
const lines = appJs.split('\n');
console.log('Search for state.page:');
lines.forEach((l, i) => {
  if (l.includes('state.page =') || l.includes('state.page=')) {
    console.log(`${i+1}: ${l}`);
  }
});
