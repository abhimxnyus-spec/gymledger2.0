const fs = require('fs');
const appJs = fs.readFileSync('public/app.js', 'utf8');

const matches = [...appJs.matchAll(/href=["'](\/[^"']*\.html[^"']*)["']/g)].map(m => m[1]);
console.log('Unique .html links in public/app.js:');
console.log([...new Set(matches)]);
