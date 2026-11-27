const fs = require('fs');
const content = fs.readFileSync('public/blog.html', 'utf8');
const calcIdx = content.indexOf('<!-- Free Interactive Tools Section -->');
console.log(content.slice(calcIdx + 1000, calcIdx + 3000));
