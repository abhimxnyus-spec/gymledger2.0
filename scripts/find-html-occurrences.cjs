const fs = require('fs');
const path = require('path');

const repoDir = path.resolve('.');
const ignoreDirs = new Set(['.git', '.wrangler', 'node_modules', 'dist', 'backups', 'desktop-app', 'android']);

const occurrences = [];

function walk(dir) {
  for (const item of fs.readdirSync(dir)) {
    if (ignoreDirs.has(item)) continue;
    const full = path.join(dir, item);
    const rel = path.relative(repoDir, full).replace(/\\/g, '/');
    const stat = fs.statSync(full);
    if (stat.isDirectory()) {
      walk(full);
    } else {
      if (item.endsWith('.png') || item.endsWith('.jpg') || item.endsWith('.ico') || item.endsWith('.mp4') || item.endsWith('.webp') || item.endsWith('.exe')) continue;
      const content = fs.readFileSync(full, 'utf8');
      const lines = content.split('\n');
      lines.forEach((line, idx) => {
        if (line.includes('.html')) {
          occurrences.push({ file: rel, lineNum: idx + 1, text: line.trim() });
        }
      });
    }
  }
}

walk(repoDir);
console.log(`Total occurrences of '.html': ${occurrences.length}`);
fs.writeFileSync('scripts/html-occurrences.json', JSON.stringify(occurrences, null, 2));

// Summary by file
const summary = {};
for (const occ of occurrences) {
  summary[occ.file] = (summary[occ.file] || 0) + 1;
}
console.log(JSON.stringify(summary, null, 2));
