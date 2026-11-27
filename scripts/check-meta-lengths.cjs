const fs = require('fs');
const path = require('path');

const publicDir = path.resolve('public');
const files = [
  'index.html',
  'features.html',
  'pricing.html',
  'about.html',
  'contact.html',
  'gym-churn-calculator.html',
  'gym-pricing-calculator.html',
  'faq.html',
  'what-is-gymledger.html',
  'best-gym-management-software-india.html',
  'gym-software-for-small-gyms-india.html',
  'compare/gymledger-vs-excel.html',
  'compare/gymledger-vs-paper-register.html',
  'terms.html',
  'privacy.html',
  'cookies.html',
  'data-deletion.html',
  'blog.html',
  ...fs.readdirSync(publicDir).filter(f => f.startsWith('blog-') && f.endsWith('.html'))
];

console.log('--- Page Title & Description Lengths ---');
const list = [];
for (const file of files) {
  const content = fs.readFileSync(path.join(publicDir, file), 'utf8');
  const title = (content.match(/<title>([^<]*)<\/title>/i) || [])[1] || '';
  const desc = (content.match(/<meta\s+name=["']description["']\s+content=["']([^"']*)["']/i) || [])[1] || '';
  const h1s = [...content.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)].map(m => m[1].replace(/<[^>]+>/g, '').trim());

  list.push({
    file,
    title,
    tLen: title.length,
    tOver: title.length > 60,
    desc,
    dLen: desc.length,
    dOver: desc.length > 160,
    h1Count: h1s.length
  });
}

list.forEach(item => {
  if (item.tOver || item.dOver || item.h1Count !== 1) {
    console.log(`[OVER/ISSUE] ${item.file}:`);
    if (item.tOver) console.log(`  Title (${item.tLen} > 60): "${item.title}"`);
    if (item.dOver) console.log(`  Desc  (${item.dLen} > 160): "${item.desc}"`);
    if (item.h1Count !== 1) console.log(`  H1 count: ${item.h1Count}`);
  }
});
