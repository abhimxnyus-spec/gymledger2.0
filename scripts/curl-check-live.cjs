const { execSync } = require('child_process');

const urls = [
  'https://gymledger.online/features.html',
  'https://gymledger.online/pricing.html',
  'https://gymledger.online/about.html',
  'https://gymledger.online/contact.html',
  'https://gymledger.online/blog.html',
  'https://gymledger.online/blog-handle-gym-fee-defaulters.html',
  'https://gymledger.online/terms.html',
  'https://gymledger.online/privacy.html'
];

for (const u of urls) {
  try {
    const res = execSync(`curl -s -I "${u}"`).toString();
    const firstLine = res.split('\n')[0].trim();
    const locMatch = res.match(/location:\s*([^\r\n]+)/i);
    const loc = locMatch ? locMatch[1].trim() : 'none';
    console.log(`${u} -> ${firstLine} (Location: ${loc})`);
  } catch (e) {
    console.error(`Error for ${u}:`, e.message);
  }
}
