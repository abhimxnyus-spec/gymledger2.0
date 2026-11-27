const fs = require('fs');
const path = require('path');

const publicDir = path.resolve(__dirname, '../public');
const files = fs.readdirSync(publicDir);

console.log('--- HTML Files in public/ ---');
const htmlFiles = [];
function scanDir(dir, prefix = '') {
  for (const item of fs.readdirSync(dir)) {
    const full = path.join(dir, item);
    const rel = prefix ? `${prefix}/${item}` : item;
    if (fs.statSync(full).isDirectory()) {
      scanDir(full, rel);
    } else if (item.endsWith('.html')) {
      htmlFiles.push(rel);
    }
  }
}
scanDir(publicDir);
console.log(htmlFiles);

console.log('\n--- Blog Files ---');
const blogFiles = htmlFiles.filter(f => f.startsWith('blog-'));
console.log(`Found ${blogFiles.length} blog posts:`);
blogFiles.forEach(b => console.log(' -', b));

// Check blog.html links
const blogHtml = fs.readFileSync(path.join(publicDir, 'blog.html'), 'utf8');
const linksInBlogHub = [...blogHtml.matchAll(/href="([^"]+)"/g)].map(m => m[1]);
console.log('\n--- Links in blog.html ---');
const hubBlogLinks = linksInBlogHub.filter(l => l.includes('blog'));
console.log(hubBlogLinks);
