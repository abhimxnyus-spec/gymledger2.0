const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const rootDir = path.resolve(__dirname, '..');

// 1. Scan files for hardcoded secrets
const filesToScan = [
  'src/index.js',
  'src/config/pricing.js',
  'src/config/regions.js',
  'src/lib/publicApi.js',
  'src/lib/webhooks.js',
  'src/lib/regionRouter.js',
  'wrangler.jsonc',
  '.dev.vars'
];

const secretPatterns = [
  { name: 'Cashfree Secret Key', regex: /(?:cfsk_|cashfree.*secret.*["':\s]+)([a-zA-Z0-9_-]{20,})/i },
  { name: 'Google API Key', regex: /AIza[0-9A-Za-z-_]{35}/ },
  { name: 'Resend API Key', regex: /re_[a-zA-Z0-9_]{20,}/ },
  { name: 'Postmark Token', regex: /[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}/ },
  { name: 'Hardcoded JWT / Session Secret', regex: /(?:jwt_secret|session_secret|secret_key)\s*[:=]\s*["']([^"']{8,})["']/i },
  { name: 'Hardcoded Password in Code', regex: /(?:password|passwd)\s*[:=]\s*["']([^"']{6,})["']/i }
];

console.log('=== SECRETS SCAN: Codebase Files ===');
for (const f of filesToScan) {
  const p = path.join(rootDir, f);
  if (!fs.existsSync(p)) continue;
  const content = fs.readFileSync(p, 'utf8');
  const lines = content.split('\n');

  lines.forEach((line, idx) => {
    // skip comments, demo values, mocks
    if (line.includes('pbkdf2$100000$demo$dummyhash') || line.includes('dummyPassword123!') || line.includes('example') || line.includes('placeholder')) return;
    for (const pat of secretPatterns) {
      const m = line.match(pat.regex);
      if (m) {
        // Redact actual secret for security
        const masked = m[0].slice(0, 10) + '...' + m[0].slice(-4);
        console.log(`[${pat.name}] in ${f}:${idx + 1} -> ${masked}`);
      }
    }
  });
}

// 2. Scan git commit diffs for exposed secrets
console.log('\n=== SECRETS SCAN: Git History ===');
try {
  const gitLog = execSync('git log -p -n 50', { cwd: rootDir, maxBuffer: 10 * 1024 * 1024 }).toString();
  const gitLines = gitLog.split('\n');
  gitLines.forEach((line, idx) => {
    if (!line.startsWith('+')) return;
    if (line.includes('dummy') || line.includes('example') || line.includes('test_')) return;
    for (const pat of secretPatterns) {
      const m = line.match(pat.regex);
      if (m && !line.includes('CASHFREE_SECRET_KEY') && !line.includes('env.CASHFREE')) {
        const masked = m[0].slice(0, 10) + '...' + m[0].slice(-4);
        console.log(`[Git Commit Log] ${pat.name} found in added line: ${masked}`);
      }
    }
  });
} catch (err) {
  console.log('Git scan error:', err.message);
}
