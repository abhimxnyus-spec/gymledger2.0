import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.join(__dirname, '..');
const publicDir = path.join(rootDir, 'public');

// 1. Gather all HTML files
function getHtmlFiles(dir, fileList = []) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    const relPath = path.relative(publicDir, fullPath).replace(/\\/g, '/');
    if (fs.statSync(fullPath).isDirectory()) {
      getHtmlFiles(fullPath, fileList);
    } else if (file.endsWith('.html')) {
      fileList.push({ fullPath, relPath, content: fs.readFileSync(fullPath, 'utf8') });
    }
  }
  return fileList;
}

const htmlFiles = getHtmlFiles(publicDir);
console.log(`Found ${htmlFiles.length} HTML files.`);

// Map of page relative paths to set of IDs defined in that file
const pageIds = new Map();

for (const { relPath, content } of htmlFiles) {
  const ids = new Set();
  const idRegex = /(?:id|name)=["']([^"']+)["']/gi;
  let match;
  while ((match = idRegex.exec(content)) !== null) {
    ids.add(match[1]);
  }
  pageIds.set(relPath, ids);
  // Also map clean URL representation
  const cleanPath = '/' + relPath.replace(/\.html$/, '').replace(/\/index$/, '');
  pageIds.set(cleanPath === '/index' ? '/' : cleanPath, ids);
}

// Known clean page routes in Cloudflare Worker
const workerCleanRoutes = new Set([
  '/',
  '/index',
  '/features',
  '/pricing',
  '/about',
  '/contact',
  '/faq',
  '/what-is-gymledger',
  '/best-gym-management-software-india',
  '/gym-software-for-small-gyms-india',
  '/compare/gymledger-vs-excel',
  '/compare/gymledger-vs-paper-register',
  '/request-account',
  '/request-access',
  '/login',
  '/gyms',
  '/registered-gyms',
  '/blog',
  '/blog/annual-vs-monthly-gym-memberships',
  '/blog/biometric-vs-qr-gym-attendance',
  '/blog/collect-gym-fees-on-time',
  '/blog/gst-rules-for-gyms-india',
  '/blog/gym-attendance-tracking-guide',
  '/blog/gym-budget-cashflow-forecast',
  '/blog/gym-community-building-ideas',
  '/blog/gym-equipment-maintenance-checklist',
  '/blog/gym-front-desk-sop',
  '/blog/gym-member-onboarding-first-30-days',
  '/blog/gym-membership-agreement-waiver-guide',
  '/blog/handle-gym-fee-defaulters',
  '/blog/personal-trainer-commission-models',
  '/blog/reduce-gym-member-churn',
  '/blog/whatsapp-scripts-gym-renewals',
  '/terms',
  '/privacy',
  '/cookies',
  '/data-deletion',
  '/gym-churn-calculator',
  '/gym-pricing-calculator',
  '/kiosk',
  '/checkin',
  '/tv/checkin'
]);

// 2. Audit links in all HTML files
const brokenLinks = [];
const deadAnchors = [];
const inconsistentLinks = [];
const allExtractedLinks = new Set();

const hrefRegex = /<a\s+[^>]*href=["']([^"']*)["'][^>]*>/gi;

for (const { relPath, content } of htmlFiles) {
  let match;
  while ((match = hrefRegex.exec(content)) !== null) {
    const rawHref = match[1].trim();
    if (!rawHref) {
      brokenLinks.push({ file: relPath, href: rawHref, reason: 'Empty href' });
      continue;
    }

    allExtractedLinks.add(rawHref);

    // Skip mailto, tel, javascript
    if (rawHref.startsWith('mailto:') || rawHref.startsWith('tel:') || rawHref.startsWith('javascript:')) {
      continue;
    }

    // External links
    if (rawHref.startsWith('http://') || rawHref.startsWith('https://')) {
      if (rawHref.includes('gymledger.online')) {
        // Internal link written as absolute URL
        const parsed = new URL(rawHref);
        const internalPath = parsed.pathname;
        const internalHash = parsed.hash.replace(/^#/, '');
        validateTarget(relPath, rawHref, internalPath, internalHash);
      }
      continue;
    }

    // Local hash only: href="#something"
    if (rawHref.startsWith('#')) {
      const anchor = rawHref.slice(1);
      if (anchor && anchor !== 'top' && anchor !== '') {
        const ids = pageIds.get(relPath);
        if (!ids || !ids.has(anchor)) {
          deadAnchors.push({ file: relPath, href: rawHref, anchor, reason: 'Anchor not found in file' });
        }
      }
      continue;
    }

    // Relative or absolute internal path
    const [pathPart, hashPart] = rawHref.split('#');
    validateTarget(relPath, rawHref, pathPart, hashPart);
  }
}

function validateTarget(sourceFile, rawHref, pathPart, hashPart) {
  // Check trailing slash inconsistency
  if (pathPart.length > 1 && pathPart.endsWith('/')) {
    inconsistentLinks.push({ file: sourceFile, href: rawHref, reason: 'Trailing slash on clean route' });
  }

  // Check .html extension on clean pages
  if (pathPart.endsWith('.html') && pathPart !== '/index.html') {
    const cleanCandidate = pathPart.replace(/\.html$/, '');
    if (workerCleanRoutes.has(cleanCandidate)) {
      inconsistentLinks.push({ file: sourceFile, href: rawHref, cleanCandidate, reason: 'Using .html extension instead of canonical clean route' });
    }
  }

  // Determine target file
  let normalizedPath = pathPart;
  if (!normalizedPath.startsWith('/')) {
    // Relative link
    const currentDir = path.dirname(sourceFile);
    normalizedPath = '/' + path.join(currentDir, pathPart).replace(/\\/g, '/');
  }

  // Check if target is a known route or file
  const normClean = normalizedPath.endsWith('/') && normalizedPath.length > 1 ? normalizedPath.slice(0, -1) : normalizedPath;
  const isCleanRoute = workerCleanRoutes.has(normClean);
  
  let targetHtmlRel = null;
  if (isCleanRoute) {
    if (normClean === '/' || normClean === '') targetHtmlRel = 'index.html';
    else targetHtmlRel = normClean.slice(1) + '.html';
  } else {
    const checkRel = normalizedPath.slice(1);
    if (fs.existsSync(path.join(publicDir, checkRel))) {
      targetHtmlRel = checkRel;
    } else if (fs.existsSync(path.join(publicDir, checkRel + '.html'))) {
      targetHtmlRel = checkRel + '.html';
    }
  }

  if (!isCleanRoute && !targetHtmlRel) {
    brokenLinks.push({ file: sourceFile, href: rawHref, normalizedPath, reason: 'Target route/file does not exist (404)' });
    return;
  }

  // If hash is specified, verify it exists on target page
  if (hashPart) {
    const targetIds = pageIds.get(targetHtmlRel) || pageIds.get(normClean);
    if (targetIds && !targetIds.has(hashPart)) {
      deadAnchors.push({ file: sourceFile, href: rawHref, targetFile: targetHtmlRel, anchor: hashPart, reason: `Anchor #${hashPart} not found in target page` });
    }
  }
}

// 3. Also audit public/layout.js, public/app.js, public/nav-config.js
function auditJsFile(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  const jsHrefRegex = /href=["']([^"']+)["']/gi;
  let match;
  while ((match = jsHrefRegex.exec(content)) !== null) {
    const rawHref = match[1].trim();
    if (rawHref.startsWith('/') && !rawHref.startsWith('//')) {
      const [pathPart, hashPart] = rawHref.split('#');
      validateTarget(path.basename(filePath), rawHref, pathPart, hashPart);
    }
  }
}

auditJsFile(path.join(publicDir, 'layout.js'));
auditJsFile(path.join(publicDir, 'app.js'));
auditJsFile(path.join(publicDir, 'nav-config.js'));

console.log('\n--- AUDIT RESULTS ---');
console.log(`Total unique links scanned: ${allExtractedLinks.size}`);
console.log(`Broken links (404s): ${brokenLinks.length}`);
if (brokenLinks.length > 0) {
  console.log(JSON.stringify(brokenLinks.slice(0, 20), null, 2));
}

console.log(`Dead anchors (#id not found): ${deadAnchors.length}`);
if (deadAnchors.length > 0) {
  console.log(JSON.stringify(deadAnchors, null, 2));
}

console.log(`Inconsistent links (trailing slashes or .html): ${inconsistentLinks.length}`);
if (inconsistentLinks.length > 0) {
  console.log(JSON.stringify(inconsistentLinks.slice(0, 25), null, 2));
}
