import fs from 'fs';
import path from 'path';

function getHtmlFiles(dir) {
  let results = [];
  fs.readdirSync(dir).forEach(file => {
    const full = path.join(dir, file);
    if (fs.statSync(full).isDirectory()) {
      results = results.concat(getHtmlFiles(full));
    } else if (file.endsWith('.html')) {
      results.push(full);
    }
  });
  return results;
}

const files = getHtmlFiles('public');
const assets = new Set();
const fileAssetMap = {};

files.forEach(f => {
  const content = fs.readFileSync(f, 'utf8');
  const matches = [...content.matchAll(/<(?:script[^>]+src|link[^>]+href)=["']([^"']+\.(?:js|css)[^"']*)["']/gi)];
  const rel = path.relative('public', f).replace(/\\/g, '/');
  fileAssetMap[rel] = [];
  matches.forEach(m => {
    const url = m[1];
    if (!url.startsWith('http') && !url.startsWith('//')) {
      assets.add(url);
      fileAssetMap[rel].push(url);
    }
  });
});

console.log('Unique local JS/CSS URLs found:');
console.log([...assets].sort());
console.log('\nPer file:');
for (const [file, list] of Object.entries(fileAssetMap)) {
  if (list.length > 0) {
    console.log(`${file}:`, list);
  }
}
