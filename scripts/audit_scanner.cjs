const fs = require('fs');
const path = require('path');

const srcPath = path.join(__dirname, '..', 'src', 'index.js');
const src = fs.readFileSync(srcPath, 'utf8');
const lines = src.split('\n');

console.log(`Total lines in src/index.js: ${lines.length}`);

// 1. Find all route conditions
const routes = [];
const routeRegex = /if\s*\((?:path\s*===?\s*|path\.startsWith\()([`'"])(.*?)\1/g;
let match;
while ((match = routeRegex.exec(src)) !== null) {
  const lineNum = src.slice(0, match.index).split('\n').length;
  routes.push({ line: lineNum, path: match[2], fullMatch: match[0] });
}

console.log(`Found ${routes.length} route matches.`);
routes.slice(0, 30).forEach(r => console.log(`L${r.line}: ${r.path}`));
