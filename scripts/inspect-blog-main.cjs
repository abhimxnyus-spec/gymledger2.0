const fs = require('fs');
const content = fs.readFileSync('public/blog.html', 'utf8');
const mainMatch = content.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
if (mainMatch) {
  console.log(mainMatch[1].slice(0, 1500));
}
