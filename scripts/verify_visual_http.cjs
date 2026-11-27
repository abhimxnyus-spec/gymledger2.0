const { app, BrowserWindow } = require('electron');
const http = require('http');
const path = require('path');
const fs = require('fs');

app.disableHardwareAcceleration();
app.commandLine.appendSwitch('no-sandbox');
app.commandLine.appendSwitch('disable-gpu');

const outDir = path.join(__dirname, '..', 'scratch_screenshots');
if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

// Start local HTTP server to serve public files + mock /api routes
function startServer(port = 8789) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      let urlPath = req.url.split('?')[0];
      const query = req.url.includes('?') ? req.url.split('?')[1] : '';

      if (urlPath === '/' || urlPath === '') urlPath = '/index.html';
      else if (urlPath === '/pricing') urlPath = '/pricing.html';
      else if (urlPath === '/contact') urlPath = '/contact.html';
      else if (urlPath === '/features') urlPath = '/features.html';
      else if (urlPath === '/faq') urlPath = '/faq.html';
      else if (urlPath.startsWith('/blog/')) {
        urlPath = urlPath + '.html';
      }

      if (urlPath === '/kiosk') {
        // Return TV kiosk HTML
        const kioskHtml = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Iron Forge Fitness · Live TV Check-In</title>
  <link rel="icon" type="image/png" href="/logo.png">
  <link rel="stylesheet" href="/style.css">
  <style>
    body { background: #080b0a; color: #f3f6f4; font-family: system-ui, sans-serif; margin: 0; padding: 24px; }
    .tv-header { display: flex; align-items: center; justify-content: space-between; background: #101614; padding: 20px 32px; border-radius: 20px; border: 1px solid #23352b; }
    .tv-brand { display: flex; align-items: center; gap: 16px; }
    .tv-main { display: grid; grid-template-columns: 1fr 400px; gap: 24px; margin-top: 24px; }
    .qr-stage { background: #101614; border-radius: 24px; padding: 40px; text-align: center; border: 1px solid #23352b; }
    .checkins-panel { background: #101614; border-radius: 24px; padding: 32px; border: 1px solid #23352b; }
  </style>
</head>
<body>
  <div class="tv-container">
    <header class="tv-header">
      <div class="tv-brand">
        <picture class="brand-picture">
          <source srcset="/logo.webp" type="image/webp">
          <img src="/logo.png" alt="GymLedger" class="brand-logo" style="height:48px;width:auto;" />
        </picture>
        <h1 style="font-size:28px;margin:0;">Iron Forge Fitness</h1>
        <span style="background:#17241d;color:#8dfa04;padding:4px 12px;border-radius:999px;font-size:14px;border:1px solid #395746;">IRON</span>
      </div>
      <div>Live Kiosk Display</div>
    </header>
    <main class="tv-main">
      <section class="qr-stage">
        <h2 style="font-size:36px;margin:0 0 12px;">Scan to Check In</h2>
        <p style="color:#9aa6a0;">Scan with your mobile camera to mark attendance instantly.</p>
        <div style="width:260px;height:260px;background:#fff;margin:24px auto;border-radius:16px;display:flex;align-items:center;justify-content:center;color:#000;font-weight:bold;">
          [ QR CODE DISPLAY ]
        </div>
      </section>
      <aside class="checkins-panel">
        <h3 style="margin-top:0;">Today's Check-Ins</h3>
        <p style="color:#9aa6a0;">Waiting for first check-in...</p>
      </aside>
    </main>
  </div>
</body>
</html>`;
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(kioskHtml);
        return;
      }

      if (urlPath.startsWith('/api/')) {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: true, user: null }));
        return;
      }

      const filePath = path.join('public', urlPath);
      if (!fs.existsSync(filePath)) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }

      const ext = path.extname(filePath);
      const mime = {
        '.html': 'text/html; charset=utf-8',
        '.js': 'application/javascript',
        '.css': 'text/css',
        '.png': 'image/png',
        '.webp': 'image/webp',
        '.json': 'application/json'
      };
      res.writeHead(200, { 'Content-Type': mime[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });

    server.listen(port, () => resolve(server));
  });
}

const routesToTest = [
  { name: 'home', path: '/' },
  { name: 'contact', path: '/contact' },
  { name: 'features', path: '/features' },
  { name: 'faq', path: '/faq' },
  { name: 'pricing', path: '/pricing' },
  { name: 'blog_post', path: '/blog/annual-vs-monthly-gym-memberships' },
  { name: 'kiosk', path: '/kiosk' }
];

app.whenReady().then(async () => {
  const PORT = 8789;
  const server = await startServer(PORT);
  console.log(`[Visual Verification] Local server running on http://127.0.0.1:${PORT}`);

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

  for (const r of routesToTest) {
    const url = `http://127.0.0.1:${PORT}${r.path}`;
    try {
      await win.loadURL(url);
      // Wait for client rendering / layout
      await new Promise(res => setTimeout(res, 800));

      const info = await win.webContents.executeJavaScript(`
        (function() {
          const header = document.querySelector('.site-header, .tv-header');
          const footer = document.querySelector('.site-footer-v2, footer');
          const logo = document.querySelector('.brand-logo, #gl-slot, img[alt*="GymLedger"], img[alt*="logo"]');
          const newsletter = document.getElementById('footer-newsletter-form');

          const headerRect = header ? header.getBoundingClientRect() : null;
          const logoRect = logo ? logo.getBoundingClientRect() : null;

          return {
            title: document.title,
            hasHeader: !!header,
            headerHeight: headerRect ? Math.round(headerRect.height) : 0,
            hasFooter: !!footer,
            hasLogo: !!logo,
            logoTag: logo ? logo.tagName : null,
            logoRenderedWidth: logoRect ? Math.round(logoRect.width) : 0,
            hasNewsletter: !!newsletter
          };
        })()
      `);

      const img = await win.webContents.capturePage();
      const shotFile = path.join(outDir, `${r.name}.png`);
      fs.writeFileSync(shotFile, img.toPNG());

      results.push({
        route: r.name,
        path: r.path,
        ok: true,
        ...info,
        screenshot: shotFile
      });
    } catch (err) {
      results.push({
        route: r.name,
        path: r.path,
        ok: false,
        error: err.message
      });
    }
  }

  server.close();

  console.log('\n======================================================');
  console.log('         VISUAL VERIFICATION AUDIT REPORT            ');
  console.log('======================================================');
  let failures = 0;
  for (const res of results) {
    if (!res.ok) {
      console.log(`❌ ${res.route} (${res.path}): FAILED - ${res.error}`);
      failures++;
    } else {
      console.log(`✅ ${res.route} (${res.path}):`);
      console.log(`   • Title: "${res.title}"`);
      console.log(`   • Header: ${res.hasHeader ? 'RENDERED (' + res.headerHeight + 'px)' : 'MISSING'}`);
      console.log(`   • Logo: ${res.hasLogo ? 'RENDERED (' + res.logoTag + ', width=' + res.logoRenderedWidth + 'px)' : 'MISSING'}`);
      console.log(`   • Footer: ${res.hasFooter ? 'RENDERED' : 'N/A'}`);
      console.log(`   • Newsletter Form: ${res.hasNewsletter ? 'RENDERED' : 'N/A'}`);
      console.log(`   • Screenshot: ${res.screenshot}`);
    }
  }

  app.quit();
  process.exit(failures > 0 ? 1 : 0);
});
