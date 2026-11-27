const fs = require('fs');
const content = fs.readFileSync('public/index.html', 'utf8');

console.log('--- Nav in index.html ---');
const navMatch = content.match(/<nav[^>]*>([\s\S]*?)<\/nav>/i);
if (navMatch) console.log(navMatch[1]);

console.log('--- Footer in index.html ---');
const footerMatch = content.match(/<footer[^>]*>([\s\S]*?)<\/footer>/i);
if (footerMatch) console.log(footerMatch[1].slice(0, 1500));
