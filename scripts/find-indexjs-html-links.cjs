const fs = require('fs');
const indexJs = fs.readFileSync('src/index.js', 'utf8');

const matches = [...indexJs.matchAll(/href=["'](\/[^"']*\.html[^"']*)["']/g)].map(m => m[1]);
console.log('Unique .html links in src/index.js:');
console.log([...new Set(matches)]);
