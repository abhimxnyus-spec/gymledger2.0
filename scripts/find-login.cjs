const fs = require('fs');

const indexJs = fs.readFileSync('src/index.js', 'utf8');
console.log('--- /login in src/index.js ---');
const lines = indexJs.split('\n');
lines.forEach((l, i) => {
  if (l.includes('/login')) console.log(`${i+1}: ${l}`);
});
