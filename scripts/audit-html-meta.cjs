const fs = require('fs');
const path = require('path');

const publicDir = path.resolve('public');

function getAllHtml(dir, base = '') {
  let res = [];
  for (const f of fs.readdirSync(dir)) {
    const full = path.join(dir, f);
    const rel = base ? `${base}/${f}` : f;
    if (fs.statSync(full).isDirectory()) {
      res = res.concat(getAllHtml(full, rel));
    } else if (f.endsWith('.html')) {
      res.push(rel);
    }
  }
  return res;
}

const htmlFiles = getAllHtml(publicDir);
console.log(`Found ${htmlFiles.length} HTML files.`);

const report = [];

for (const file of htmlFiles) {
  const content = fs.readFileSync(path.join(publicDir, file), 'utf8');
  
  // Extract Title
  const titleMatch = content.match(/<title>([^<]*)<\/title>/i);
  const title = titleMatch ? titleMatch[1].trim() : 'NONE';

  // Extract Meta Description
  const descMatch = content.match(/<meta\s+name=["']description["']\s+content=["']([^"']*)["']/i) 
    || content.match(/<meta\s+content=["']([^"']*)["']\s+name=["']description["']/i);
  const desc = descMatch ? descMatch[1].trim() : 'NONE';

  // Extract Canonical
  const canonMatch = content.match(/<link\s+rel=["']canonical["']\s+href=["']([^"']*)["']/i)
    || content.match(/<link\s+href=["']([^"']*)["']\s+rel=["']canonical["']/i);
  const canonical = canonMatch ? canonMatch[1].trim() : 'NONE';

  // Extract Robots
  const robotsMatch = content.match(/<meta\s+name=["']robots["']\s+content=["']([^"']*)["']/i);
  const robots = robotsMatch ? robotsMatch[1].trim() : 'NONE';

  // Extract H1 count & H1 text
  const h1Matches = [...content.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)].map(m => m[1].replace(/<[^>]+>/g, '').trim());

  // Approximate Word Count of body text (excluding script and style)
  let cleanText = content.replace(/<script[\s\S]*?<\/script>/gi, ' ')
                         .replace(/<style[\s\S]*?<\/style>/gi, ' ')
                         .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
                         .replace(/<[^>]+>/g, ' ')
                         .replace(/\s+/g, ' ')
                         .trim();
  const wordCount = cleanText ? cleanText.split(' ').length : 0;

  report.push({
    file,
    title,
    titleLen: title.length,
    descLen: desc.length,
    canonical,
    robots,
    h1Count: h1Matches.length,
    h1: h1Matches[0] || 'NONE',
    wordCount
  });
}

console.log(JSON.stringify(report, null, 2));
