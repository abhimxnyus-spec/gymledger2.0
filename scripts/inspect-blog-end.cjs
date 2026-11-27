const fs = require('fs');
const content = fs.readFileSync('public/blog-handle-gym-fee-defaulters.html', 'utf8');
const endArticle = content.indexOf('</article>');
console.log(content.slice(endArticle - 500, endArticle + 800));
