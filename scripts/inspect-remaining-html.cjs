const fs = require('fs');
const files = [
  'public/best-gym-management-software-india.html',
  'public/compare/gymledger-vs-excel.html',
  'public/compare/gymledger-vs-paper-register.html',
  'public/gym-software-for-small-gyms-india.html',
  'public/what-is-gymledger.html',
  'public/index.html',
  'public/pricing-modal.js'
];

for (const f of files) {
  const lines = fs.readFileSync(f, 'utf8').split('\n');
  lines.forEach((l, i) => {
    if (l.includes('.html')) {
      console.log(`${f}:${i+1}: ${l.trim()}`);
    }
  });
}
