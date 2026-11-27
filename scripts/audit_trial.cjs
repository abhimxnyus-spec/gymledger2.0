const fs = require('fs');
const path = require('path');

const srcPath = path.join(__dirname, '..', 'src', 'index.js');
const src = fs.readFileSync(srcPath, 'utf8');
const lines = src.split('\n');

const gymUpdates = [];
lines.forEach((l, idx) => {
  if (l.includes('UPDATE gyms') || l.includes('trial_ends_at') || l.includes('paid_until') || l.includes('subscription_status')) {
    gymUpdates.push({ line: idx + 1, text: l.trim() });
  }
});

console.log(`Found ${gymUpdates.length} lines touching gym subscription state:`);
gymUpdates.forEach(u => console.log(`L${u.line}: ${u.text}`));
