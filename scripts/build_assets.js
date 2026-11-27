import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const publicDir = path.join(rootDir, 'public');

// 1. Files tracked for content hashing
const trackedFiles = [
  'public/app.js',
  'public/layout.js',
  'public/style.css',
  'public/styles.css',
  'public/pricing-modal.js',
  'public/pricing-modal.css',
  'public/pricing-plans.js',
  'public/qrcode.js',
  'public/gl-logo.css',
  'public/gl-splash.js'
];

const hasher = crypto.createHash('sha256');
trackedFiles.forEach(rel => {
  const full = path.join(rootDir, rel);
  if (fs.existsSync(full)) {
    hasher.update(fs.readFileSync(full));
  }
});
const buildHash = hasher.digest('hex').slice(0, 10);
console.log(`[build_assets] Computed asset build hash: ${buildHash}`);

// 2. Import layout generators
const layoutPath = path.join(publicDir, 'layout.js');
const layoutContent = fs.readFileSync(layoutPath, 'utf8');

// Simple execution sandbox or regex extraction for header/footer
let renderSharedHeader, renderSharedFooter;
try {
  // Use node eval or dynamic import
  const moduleUrl = 'file:///' + layoutPath.replace(/\\/g, '/');
  // Since layout.js attaches to globalThis or module.exports
  eval(layoutContent);
  if (typeof globalThis.renderSharedHeader === 'function') {
    renderSharedHeader = globalThis.renderSharedHeader;
    renderSharedFooter = globalThis.renderSharedFooter;
  }
} catch (e) {
  console.warn('[build_assets] Warning: Could not eval layout.js directly:', e.message);
}

// 3. Find all HTML files
function getHtmlFiles(dir) {
  let results = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results = results.concat(getHtmlFiles(full));
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      results.push(full);
    }
  }
  return results;
}

const htmlFiles = getHtmlFiles(publicDir);
let updatedFilesCount = 0;

htmlFiles.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  let original = content;
  const relPath = path.relative(publicDir, file).replace(/\\/g, '/');

  // Determine currentPage name
  let pageName = 'home';
  if (relPath === 'index.html') pageName = 'home';
  else if (relPath.startsWith('blog/')) pageName = 'blog';
  else pageName = relPath.replace(/\.html$/, '');

  // 3a. Update pre-rendered header if present and renderSharedHeader available
  if (renderSharedHeader && content.includes('class="site-header"')) {
    const headerRegex = /<header class="site-header"[\s\S]*?<\/header>/;
    const freshHeader = renderSharedHeader({ currentPage: pageName }).trim();
    // Keep skip-to-content if present or let freshHeader include it
    content = content.replace(headerRegex, freshHeader);
  }

  // 3b. Update pre-rendered footer if present and renderSharedFooter available
  if (renderSharedFooter && content.includes('class="site-footer-v2"')) {
    const footerRegex = /<footer class="site-footer-v2"[\s\S]*?<\/footer>/;
    const freshFooter = renderSharedFooter().trim();
    content = content.replace(footerRegex, freshFooter);
  }

  // 3c. Remove duplicate unguarded SW listener from index.html / pricing.html if present
  if (content.includes("navigator.serviceWorker.addEventListener('controllerchange'")) {
    content = content.replace(
      /\s*if\s*\('serviceWorker'\s*in\s*navigator[\s\S]*?navigator\.serviceWorker\.addEventListener\('controllerchange'[\s\S]*?\}\);?\s*\}\);?\s*\}\s*/g,
      '\n'
    );
  }

  // 3d. Update version hashes on local CSS and JS files
  // Match <link rel="stylesheet" href="/xyz.(css|js)(?:\?v=[^"']*)?"> or <script src="/xyz.(css|js)(?:\?v=[^"']*)?">
  // Exclude external URLs, /sw.js, and /assets/
  content = content.replace(
    /(<link\b[^>]*?\bhref=["'])(\/(?!(?:assets|locales|sw\.js)\b)[^"'?#]+\.(?:css|js))(?:\?[^"']*)?(["'][^>]*>)/gi,
    `$1$2?v=${buildHash}$3`
  );
  content = content.replace(
    /(<script\b[^>]*?\bsrc=["'])(\/(?!(?:assets|locales|sw\.js)\b)[^"'?#]+\.(?:css|js))(?:\?[^"']*)?(["'][^>]*>)/gi,
    `$1$2?v=${buildHash}$3`
  );

  if (content !== original) {
    fs.writeFileSync(file, content, 'utf8');
    updatedFilesCount++;
  }
});

console.log(`[build_assets] Processed ${htmlFiles.length} HTML files, updated ${updatedFilesCount} files with ?v=${buildHash}`);
