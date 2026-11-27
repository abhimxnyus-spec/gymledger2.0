const fs = require('fs');
const path = require('path');

const srcPath = path.join(__dirname, '..', 'src', 'index.js');
const src = fs.readFileSync(srcPath, 'utf8');
const lines = src.split('\n');

const logs = [];
lines.forEach((l, idx) => {
  if (l.includes('console.log') || l.includes('console.error') || l.includes('console.warn')) {
    logs.push({ line: idx + 1, text: l.trim() });
  }
});

console.log(`Found ${logs.length} console log statements:`);
const sensitiveTerms = ['password', 'phone', 'email', 'address', 'token', 'secret', 'body'];
logs.forEach(l => {
  const lower = l.text.toLowerCase();
  const matched = sensitiveTerms.filter(t => lower.includes(t));
  if (matched.length > 0) {
    console.log(`[Line ${l.line}] (terms: ${matched.join(',')}) -> ${l.text}`);
  }
});
