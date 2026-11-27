const fs = require('fs');

const files = [
  'public/best-gym-management-software-india.html',
  'public/compare/gymledger-vs-excel.html',
  'public/compare/gymledger-vs-paper-register.html',
  'public/gym-software-for-small-gyms-india.html',
  'public/what-is-gymledger.html'
];

for (const file of files) {
  let content = fs.readFileSync(file, 'utf8');
  content = content.replace(/href="\/blog-gym-membership-expiry-tracking\.html"/g, 'href="/blog"');
  content = content.replace(/href="\/calculator-gym-revenue\.html"/g, 'href="/gym-pricing-calculator"');
  fs.writeFileSync(file, content, 'utf8');
  console.log(`Cleaned remaining links in ${file}`);
}
