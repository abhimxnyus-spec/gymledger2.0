const fs = require('fs');
const content = fs.readFileSync('public/blog.html', 'utf8');
const gridMatch = content.match(/<div class="blog-grid"[^>]*>([\s\S]*?)<\/div>/i);
if (gridMatch) {
  console.log(gridMatch[1].slice(0, 1500));
}
