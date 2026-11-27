const fs = require('fs');
const path = require('path');

// 1. Update public/styles.css
let stylesCss = fs.readFileSync('public/styles.css', 'utf8');
stylesCss = stylesCss.replace(/aspect-ratio:\s*1012\/765;?/g, 'aspect-ratio: auto;');
const stylesAddition = `
/* GymLedger Responsive Logo System */
.brand {
  display: inline-flex;
  align-items: center;
  text-decoration: none;
  transition: opacity 0.15s ease, transform 0.15s ease;
}
.brand:hover {
  opacity: 0.95;
  transform: translateY(-0.5px);
}
.brand-picture {
  display: inline-flex;
  align-items: center;
}
.brand-logo {
  height: auto;
  max-height: 48px;
  width: auto;
  max-width: 175px;
  object-fit: contain;
  display: block;
}
.brand-logo-mark {
  height: 38px;
  width: auto;
  object-fit: contain;
  display: none;
}
.site-footer-logo-img {
  height: auto;
  max-height: 38px;
  width: auto;
  max-width: 150px;
  object-fit: contain;
  display: inline-block;
  opacity: 0.95;
  transition: opacity 0.15s ease;
}
.site-footer-logo-img:hover {
  opacity: 1;
}
.loading-logo {
  max-height: 52px;
  width: auto;
  max-width: 180px;
  object-fit: contain;
  display: block;
  margin: 0 auto 16px;
  filter: drop-shadow(0 4px 12px rgba(61, 220, 132, 0.2));
}
@media (max-width: 480px) {
  .brand-logo {
    max-height: 38px;
    max-width: 140px;
  }
}
`;
if (!stylesCss.includes('GymLedger Responsive Logo System')) {
  stylesCss += stylesAddition;
  fs.writeFileSync('public/styles.css', stylesCss, 'utf8');
  console.log('Updated public/styles.css');
}

// 2. Update public/style.css
let styleCss = fs.readFileSync('public/style.css', 'utf8');
const styleAddition = `
/* GymLedger Logo Styles */
.brand-logo {
  height: auto;
  max-height: 42px;
  width: auto;
  max-width: 165px;
  object-fit: contain;
  display: block;
}
.site-footer-logo {
  max-height: 36px;
  width: auto;
  max-width: 140px;
  object-fit: contain;
  display: inline-block;
  margin-bottom: 12px;
}
.brand-picture {
  display: inline-flex;
  align-items: center;
}
@media (max-width: 480px) {
  .brand-logo {
    max-height: 36px;
    max-width: 130px;
  }
}
`;
if (!styleCss.includes('GymLedger Logo Styles')) {
  styleCss += styleAddition;
  fs.writeFileSync('public/style.css', styleCss, 'utf8');
  console.log('Updated public/style.css');
}

// 3. Update public/app.js brand() and other occurrences
let appJs = fs.readFileSync('public/app.js', 'utf8');

// Replace brand() function definition
const oldBrandFn = `function brand() {
  return \`<a class="brand" href="/" data-action="home" aria-label="GymLedger — Smart Gym Management"><picture><source srcset="/logo.webp" type="image/webp"><img src="/logo.png" alt="GymLedger — Smart Gym Management" class="brand-logo" width="240" height="auto" loading="eager" decoding="async"></picture></a>\`;
}`;

const newBrandFn = `function brand() {
  return \`<a class="brand" href="/" data-action="home" aria-label="GymLedger logo"><picture class="brand-picture"><source media="(max-width: 480px)" srcset="/logo-mark.webp" type="image/webp"><source media="(max-width: 480px)" srcset="/logo-mark.png" type="image/png"><source srcset="/logo.webp" type="image/webp"><img src="/logo.png" alt="GymLedger logo" class="brand-logo" width="160" height="42" loading="eager" decoding="async"></picture></a>\`;
}`;

if (appJs.includes(oldBrandFn)) {
  appJs = appJs.replace(oldBrandFn, newBrandFn);
  console.log('Updated brand() in public/app.js');
} else {
  // Regex replacement for brand()
  appJs = appJs.replace(
    /function brand\(\)\s*\{[\s\S]*?return\s*`<a class="brand"[\s\S]*?<\/picture><\/a>`;\s*\}/,
    newBrandFn
  );
  console.log('Replaced brand() via regex in public/app.js');
}

// In onboarding wizard replace old glob-logo
appJs = appJs.replace(
  `<div class="glob-brand">\n        <div class="glob-logo">GL</div>\n        <span>GymLedger</span>\n      </div>`,
  `<div class="glob-brand" style="display:flex;align-items:center;gap:10px">\n        <img src="/logo.png" alt="GymLedger logo" class="brand-logo" style="max-height:40px;width:auto;object-fit:contain">\n      </div>`
);

// In admin login card replace text brand
appJs = appJs.replace(
  `<div class="brand brand-admin">\n            <span class="brand-badge brand-badge-admin">⚡</span>\n            <span>GymLedger</span>\n          </div>`,
  `<div class="brand-admin-wrap" style="display:flex;justify-content:center;margin-bottom:12px">\n            <a href="/" aria-label="GymLedger logo"><img src="/logo.png" alt="GymLedger logo" class="brand-logo" width="160" height="42" style="max-height:46px;width:auto;object-fit:contain"></a>\n          </div>`
);

fs.writeFileSync('public/app.js', appJs, 'utf8');
console.log('public/app.js saved');

// 4. Update public/index.html
let indexHtml = fs.readFileSync('public/index.html', 'utf8');

// Replace loading splash screen
indexHtml = indexHtml.replace(
  `<div id="app"><div class="loading">GYMLEDGER <span>LOADING WORKSPACE…</span></div></div>`,
  `<div id="app"><div class="loading"><img src="/logo.png" alt="GymLedger logo" class="loading-logo" width="180" height="48" style="max-height:48px;width:auto;object-fit:contain;margin-bottom:12px;display:block"><span>LOADING WORKSPACE…</span></div></div>`
);

// Update head favicon & og:image
const headMetaBlock = `  <link rel="icon" type="image/x-icon" href="/favicon.ico">
  <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
  <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">
  <link rel="icon" type="image/png" sizes="192x192" href="/logo-emblem-192.png">
  <link rel="icon" type="image/png" href="/logo.png">
  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
  <link rel="apple-touch-icon" href="/logo-emblem.png">
  <meta property="og:image" content="https://gymledger.online/og-image.png">
  <meta name="twitter:image" content="https://gymledger.online/og-image.png">`;

// Ensure og:image and twitter:image use /og-image.png
indexHtml = indexHtml.replace(/<meta property="og:image" content="[^"]*">/, '<meta property="og:image" content="https://gymledger.online/og-image.png">');
indexHtml = indexHtml.replace(/<meta name="twitter:image" content="[^"]*">/, '<meta name="twitter:image" content="https://gymledger.online/og-image.png">');

// Ensure standard favicons are present
if (!indexHtml.includes('href="/favicon.ico"')) {
  indexHtml = indexHtml.replace(
    '<link rel="icon" type="image/png" sizes="192x192" href="/logo-emblem-192.png">',
    `<link rel="icon" type="image/x-icon" href="/favicon.ico">\n  <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">\n  <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">\n  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">\n  <link rel="icon" type="image/png" sizes="192x192" href="/logo-emblem-192.png">`
  );
}

fs.writeFileSync('public/index.html', indexHtml, 'utf8');
console.log('Updated public/index.html');

// 5. Update public/pricing.html
let pricingHtml = fs.readFileSync('public/pricing.html', 'utf8');
pricingHtml = pricingHtml.replace(/<meta property="og:image" content="[^"]*">/, '<meta property="og:image" content="https://gymledger.online/og-image.png">');
pricingHtml = pricingHtml.replace(/<meta name="twitter:image" content="[^"]*">/, '<meta name="twitter:image" content="https://gymledger.online/og-image.png">');
if (!pricingHtml.includes('href="/favicon.ico"')) {
  pricingHtml = pricingHtml.replace(
    '<link rel="icon" type="image/png" sizes="192x192" href="/logo-emblem-192.png">',
    `<link rel="icon" type="image/x-icon" href="/favicon.ico">\n  <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">\n  <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">\n  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">\n  <link rel="icon" type="image/png" sizes="192x192" href="/logo-emblem-192.png">`
  );
}
// Replace header brand in pricing.html
pricingHtml = pricingHtml.replace(
  /<a class="brand" href="\/">GYMLEDGER\s*<span class="brand-badge">Pricing<\/span><\/a>/,
  `<a class="brand" href="/" aria-label="GymLedger logo"><picture class="brand-picture"><source media="(max-width: 480px)" srcset="/logo-mark.webp" type="image/webp"><source media="(max-width: 480px)" srcset="/logo-mark.png" type="image/png"><source srcset="/logo.webp" type="image/webp"><img src="/logo.png" alt="GymLedger logo" class="brand-logo" width="160" height="40"></picture><span class="brand-badge">Pricing</span></a>`
);
// Replace footer in pricing.html to add logo
if (!pricingHtml.includes('class="site-footer-logo"')) {
  pricingHtml = pricingHtml.replace(
    '<footer class="site">\n    <div class="footer-nav">',
    `<footer class="site">\n    <div style="margin-bottom:16px"><a href="/" aria-label="GymLedger logo"><img src="/logo.png" alt="GymLedger logo" class="site-footer-logo" width="140" height="35"></a></div>\n    <div class="footer-nav">`
  );
}
fs.writeFileSync('public/pricing.html', pricingHtml, 'utf8');
console.log('Updated public/pricing.html');

// 6. Update public/features.html and public/features/index.html
function updateFeatures(filePath) {
  if (!fs.existsSync(filePath)) return;
  let html = fs.readFileSync(filePath, 'utf8');
  html = html.replace(/<meta property="og:image" content="[^"]*">/, '<meta property="og:image" content="https://gymledger.online/og-image.png">');
  html = html.replace(/<meta name="twitter:image" content="[^"]*">/, '<meta name="twitter:image" content="https://gymledger.online/og-image.png">');
  if (!html.includes('href="/favicon.ico"')) {
    html = html.replace(
      '<link rel="icon" type="image/png" sizes="192x192" href="/logo-emblem-192.png">',
      `<link rel="icon" type="image/x-icon" href="/favicon.ico">\n  <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">\n  <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">\n  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">\n  <link rel="icon" type="image/png" sizes="192x192" href="/logo-emblem-192.png">`
    );
  }
  // Replace header brand logo with responsive picture
  html = html.replace(
    /<a href="\/" class="brand-link" aria-label="GymLedger Home">\s*<img src="\/logo\.png" alt="GymLedger Logo"[^>]*>\s*<\/a>/,
    `<a href="/" class="brand-link" aria-label="GymLedger Home"><picture class="brand-picture"><source media="(max-width: 480px)" srcset="/logo-mark.webp" type="image/webp"><source media="(max-width: 480px)" srcset="/logo-mark.png" type="image/png"><source srcset="/logo.webp" type="image/webp"><img src="/logo.png" alt="GymLedger logo" class="brand-logo" width="160" height="40"></picture></a>`
  );
  // Replace footer brand text with logo
  html = html.replace(
    /<strong style="color:var\(--text\);font-family:'Space Grotesk',sans-serif;font-size:16px;letter-spacing:0\.02em">GYMLEDGER<\/strong>/,
    `<a href="/" aria-label="GymLedger logo" style="display:inline-block;margin-bottom:6px"><img src="/logo.png" alt="GymLedger logo" class="brand-logo" width="140" height="35" style="max-height:36px;width:auto;object-fit:contain"></a>`
  );
  fs.writeFileSync(filePath, html, 'utf8');
  console.log('Updated ' + filePath);
}
updateFeatures('public/features.html');
updateFeatures('public/features/index.html');

// 7. Update other marketing & blog pages in public/
const otherPages = [
  'about.html',
  'contact.html',
  'cookies.html',
  'data-deletion.html',
  'privacy.html',
  'terms.html',
  'blog.html',
  'faq.html',
  'gym-churn-calculator.html',
  'gym-pricing-calculator.html'
];

// Add all blog-*.html files
const allFiles = fs.readdirSync('public');
allFiles.forEach(f => {
  if (f.startsWith('blog-') && f.endsWith('.html')) {
    otherPages.push(f);
  }
});

otherPages.forEach(file => {
  const filePath = path.join('public', file);
  if (!fs.existsSync(filePath)) return;
  let content = fs.readFileSync(filePath, 'utf8');

  // Add favicons and OG image to head if missing
  if (!content.includes('href="/favicon.ico"')) {
    const headEnd = content.indexOf('</head>');
    if (headEnd !== -1) {
      const iconsBlock = `  <link rel="icon" type="image/x-icon" href="/favicon.ico">
  <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
  <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">
  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
  <meta property="og:image" content="https://gymledger.online/og-image.png">
  <meta name="twitter:image" content="https://gymledger.online/og-image.png">\n`;
      content = content.slice(0, headEnd) + iconsBlock + content.slice(headEnd);
    }
  }

  // Replace text header brand: <a class="brand" href="/">GYMLEDGER ...
  // Match e.g. <a class="brand" href="/">GYMLEDGER <span class="brand-badge">...</span></a> or similar
  content = content.replace(
    /<a class="brand" href="\/">GYMLEDGER(?:\s*<span class="brand-badge">([^<]+)<\/span>)?<\/a>/g,
    (match, badge) => {
      const badgeHtml = badge ? `<span class="brand-badge">${badge}</span>` : '';
      return `<a class="brand" href="/" aria-label="GymLedger logo"><picture class="brand-picture"><source media="(max-width: 480px)" srcset="/logo-mark.webp" type="image/webp"><source media="(max-width: 480px)" srcset="/logo-mark.png" type="image/png"><source srcset="/logo.webp" type="image/webp"><img src="/logo.png" alt="GymLedger logo" class="brand-logo" width="160" height="40"></picture>${badgeHtml}</a>`;
    }
  );

  // Add logo to footer: <footer class="site">\n    <div class="footer-nav">
  if (!content.includes('class="site-footer-logo"')) {
    content = content.replace(
      /<footer class="site">\s*<div class="footer-nav">/,
      `<footer class="site">\n    <div style="margin-bottom:16px"><a href="/" aria-label="GymLedger logo"><img src="/logo.png" alt="GymLedger logo" class="site-footer-logo" width="140" height="35"></a></div>\n    <div class="footer-nav">`
    );
  }

  fs.writeFileSync(filePath, content, 'utf8');
  console.log('Updated ' + filePath);
});

// 8. Update src/index.js (public receipts, 404, gym landing pages)
let srcIndex = fs.readFileSync('src/index.js', 'utf8');

// In publicReceipt: add logo to receipt card
srcIndex = srcIndex.replace(
  `<main class="card"><div class="tag">GYMLEDGER · PAYMENT RECEIPT</div>`,
  `<main class="card"><div style="text-align:center;margin-bottom:16px"><a href="/" aria-label="GymLedger logo"><img src="/logo.png" alt="GymLedger logo" style="max-height:42px;width:auto;object-fit:contain"></a></div><div class="tag">GYMLEDGER · PAYMENT RECEIPT</div>`
);

// In publicGymLandingPage: notFoundHtml card
srcIndex = srcIndex.replace(
  `<div class="card">\n    <div style="font-size:40px;margin-bottom:14px">🏋️</div>`,
  `<div class="card">\n    <div style="text-align:center;margin-bottom:16px"><a href="/" aria-label="GymLedger logo"><img src="/logo.png" alt="GymLedger logo" style="max-height:42px;width:auto;object-fit:contain"></a></div>\n    <div style="font-size:40px;margin-bottom:14px">🏋️</div>`
);

// In publicGymLandingPage: disabledHtml card
srcIndex = srcIndex.replace(
  `<div class="card">\n    <div style="font-size:40px;margin-bottom:14px">🔒</div>`,
  `<div class="card">\n    <div style="text-align:center;margin-bottom:16px"><a href="/" aria-label="GymLedger logo"><img src="/logo.png" alt="GymLedger logo" style="max-height:42px;width:auto;object-fit:contain"></a></div>\n    <div style="font-size:40px;margin-bottom:14px">🔒</div>`
);

// In publicGymsPage: header brand and footer
srcIndex = srcIndex.replace(
  /<a href="\/" class="brand-link" aria-label="GymLedger Home">\s*<img src="\/logo\.png" alt="GymLedger Logo"[^>]*>\s*<\/a>/,
  `<a href="/" class="brand-link" aria-label="GymLedger Home"><picture class="brand-picture"><source media="(max-width: 480px)" srcset="/logo-mark.webp" type="image/webp"><source media="(max-width: 480px)" srcset="/logo-mark.png" type="image/png"><source srcset="/logo.webp" type="image/webp"><img src="/logo.png" alt="GymLedger logo" class="brand-logo" width="160" height="40"></picture></a>`
);

fs.writeFileSync('src/index.js', srcIndex, 'utf8');
console.log('src/index.js updated');

// 9. Update public/manifest.json
let manifest = JSON.parse(fs.readFileSync('public/manifest.json', 'utf8'));
manifest.icons = [
  {
    src: "/favicon-32x32.png",
    sizes: "32x32",
    type: "image/png"
  },
  {
    src: "/apple-touch-icon.png",
    sizes: "180x180",
    type: "image/png"
  },
  {
    src: "/logo-emblem-192.webp",
    sizes: "192x192",
    type: "image/webp",
    purpose: "any maskable"
  },
  {
    src: "/logo-emblem-192.png",
    sizes: "192x192",
    type: "image/png",
    purpose: "any maskable"
  },
  {
    src: "/logo-emblem.webp",
    sizes: "512x512",
    type: "image/webp",
    purpose: "any maskable"
  },
  {
    src: "/logo-emblem.png",
    sizes: "512x512",
    type: "image/png",
    purpose: "any maskable"
  },
  {
    src: "/logo-512.png",
    sizes: "512x512",
    type: "image/png",
    purpose: "any maskable"
  },
  {
    src: "/logo.webp",
    sizes: "1024x384",
    type: "image/webp"
  },
  {
    src: "/logo.png",
    sizes: "1024x384",
    type: "image/png"
  }
];
fs.writeFileSync('public/manifest.json', JSON.stringify(manifest, null, 2), 'utf8');
console.log('public/manifest.json updated');

console.log('ALL BRANDING AND LOGO UPDATES COMPLETED SUCCESSFULLY!');
