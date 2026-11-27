const fs = require('fs');
const lines = fs.readFileSync('src/index.js', 'utf8').split('\n');
const bIdx = lines.findIndex(l => l.includes('if (normPath.startsWith("/blog/"))'));
console.log(lines.slice(bIdx - 5, bIdx + 30).join('\n'));
