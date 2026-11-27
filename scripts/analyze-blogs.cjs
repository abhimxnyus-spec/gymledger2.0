const fs = require('fs');
const path = require('path');

const publicDir = path.resolve('public');
const blogFiles = fs.readdirSync(publicDir).filter(f => f.startsWith('blog-') && f.endsWith('.html'));

console.log('--- Blog Post Word Counts & Analysis ---');
const blogStats = [];

for (const f of blogFiles) {
  const content = fs.readFileSync(path.join(publicDir, f), 'utf8');
  
  // Extract article body content
  const articleMatch = content.match(/<article[^>]*>([\s\S]*?)<\/article>/i);
  const bodyText = articleMatch ? articleMatch[1] : content;
  
  const textOnly = bodyText
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
    
  const words = textOnly.split(' ').filter(Boolean);
  const wordCount = words.length;

  const titleMatch = content.match(/<title>([^<]*)<\/title>/i);
  const title = titleMatch ? titleMatch[1].trim() : '';

  const h1Match = content.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  const h1 = h1Match ? h1Match[1].replace(/<[^>]+>/g, '').trim() : '';

  blogStats.push({
    file: f,
    slug: f.replace(/^blog-/, '').replace(/\.html$/, ''),
    title,
    h1,
    wordCount,
    isUnder800: wordCount < 800
  });
}

blogStats.sort((a, b) => a.wordCount - b.wordCount);
console.log(JSON.stringify(blogStats, null, 2));
