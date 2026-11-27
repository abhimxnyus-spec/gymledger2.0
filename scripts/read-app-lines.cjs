const fs = require('fs');
const appJs = fs.readFileSync('public/app.js', 'utf8');
const lines = appJs.split('\n');
console.log(lines.slice(15965, 16010).join('\n'));
