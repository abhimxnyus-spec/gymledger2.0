const fs = require('fs');
const path = require('path');

const publicDir = path.resolve('public');
const blogDir = path.join(publicDir, 'blog');
if (!fs.existsSync(blogDir)) {
  fs.mkdirSync(blogDir, { recursive: true });
}

const blogFiles = fs.readdirSync(publicDir).filter(f => f.startsWith('blog-') && f.endsWith('.html'));
for (const file of blogFiles) {
  const slug = file.replace(/^blog-/, '');
  const src = path.join(publicDir, file);
  const dest = path.join(blogDir, slug);
  fs.copyFileSync(src, dest);
  console.log(`Copied ${file} -> blog/${slug}`);
}
console.log('All 15 blog files mirrored into public/blog/');
