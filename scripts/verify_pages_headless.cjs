const { app, BrowserWindow } = require('electron');
const path = require('path');
const fs = require('fs');

app.disableHardwareAcceleration();
app.commandLine.appendSwitch('no-sandbox');
app.commandLine.appendSwitch('disable-gpu');

const outDir = path.join(__dirname, '..', 'scratch_screenshots');
if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

const pagesToTest = [
  { name: 'home', file: 'public/index.html' },
  { name: 'contact', file: 'public/contact.html' },
  { name: 'features', file: 'public/features.html' },
  { name: 'faq', file: 'public/faq.html' },
  { name: 'pricing', file: 'public/pricing.html' },
  { name: 'blog_post', file: 'public/blog/annual-vs-monthly-gym-memberships.html' },
  { name: 'kiosk', file: 'public/preview-checkin-mobile.html' } // and test /kiosk
];

app.whenReady().then(async () => {
  console.log('[Visual Verification] Starting Electron headless audit...');
  const win = new BrowserWindow({
    show: false,
    width: 1280,
    height: 900,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  const results = [];

  for (const p of pagesToTest) {
    const fullPath = path.resolve(p.file);
    if (!fs.existsSync(fullPath)) {
      results.push({ page: p.name, ok: false, error: `File not found: ${p.file}` });
      continue;
    }

    try {
      await win.loadFile(fullPath);
      // Wait a moment for layout to settle
      await new Promise(r => setTimeout(r, 400));

      const inspection = await win.webContents.executeJavaScript(`
        (function() {
          const header = document.querySelector('.site-header');
          const footer = document.querySelector('.site-footer-v2, footer');
          const logo = document.querySelector('.brand-logo, img[alt*="logo"]');
          const brandPicture = document.querySelector('.brand-picture');

          return {
            hasHeader: !!header,
            headerHeight: header ? header.getBoundingClientRect().height : 0,
            hasFooter: !!footer,
            footerVisible: footer ? footer.getBoundingClientRect().height > 50 : false,
            hasLogo: !!logo,
            logoSrc: logo ? logo.getAttribute('src') : null,
            logoNaturalWidth: logo ? logo.naturalWidth : 0,
            logoRenderedWidth: logo ? logo.getBoundingClientRect().width : 0,
            hasPictureSources: brandPicture ? brandPicture.querySelectorAll('source').length : 0,
            newsletterForm: !!document.getElementById('footer-newsletter-form'),
            documentTitle: document.title
          };
        })()
      `);

      // Take screenshot
      const image = await win.webContents.capturePage();
      const shotPath = path.join(outDir, `${p.name}.png`);
      fs.writeFileSync(shotPath, image.toPNG());

      results.push({
        page: p.name,
        ok: true,
        ...inspection,
        screenshot: shotPath
      });
    } catch (err) {
      results.push({ page: p.name, ok: false, error: err.message });
    }
  }

  console.log('\n=== VISUAL VERIFICATION RESULTS ===');
  let allPassed = true;
  for (const r of results) {
    if (!r.ok) {
      console.log(`❌ ${r.page}: FAIL - ${r.error}`);
      allPassed = false;
    } else {
      console.log(`✅ ${r.page}:`);
      console.log(`   - Header: ${r.hasHeader ? 'Present (' + r.headerHeight + 'px)' : 'Not present'}`);
      console.log(`   - Logo: ${r.hasLogo ? r.logoSrc + ' (rendered: ' + r.logoRenderedWidth + 'px)' : 'Not present'}`);
      console.log(`   - Footer: ${r.hasFooter ? 'Present' : 'Not present'}`);
      console.log(`   - Newsletter Form: ${r.newsletterForm ? 'Present' : 'Not present'}`);
      console.log(`   - Screenshot saved: ${r.screenshot}`);
    }
  }

  app.quit();
  process.exit(allPassed ? 0 : 1);
});
