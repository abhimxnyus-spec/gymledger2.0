const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const { execSync } = require('child_process');

const SOURCE_PATH = path.resolve(
  process.env.USERPROFILE,
  '.gemini/antigravity-ide/brain/1906f3c1-a335-48f7-9c4c-48a2c7173fdf/.user_uploaded/media_1793299221315.png'
);

const PUBLIC_DIR = path.resolve(__dirname, '../public');
const ASSETS_DIR = path.resolve(PUBLIC_DIR, 'assets');

if (!fs.existsSync(ASSETS_DIR)) {
  fs.mkdirSync(ASSETS_DIR, { recursive: true });
}

function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h, s, l = (max + min) / 2;
  if (max === min) {
    h = s = 0;
  } else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }
  return [h * 360, s, l];
}

function hslToRgb(h, s, l) {
  h /= 360;
  let r, g, b;
  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p, q, t) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }
  return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
}

async function applyThemeGreen(inputBuffer) {
  const { data, info } = await sharp(inputBuffer).raw().toBuffer({ resolveWithObject: true });
  const out = Buffer.from(data);
  for (let i = 0; i < out.length; i += 4) {
    const a = out[i + 3];
    if (a > 20) {
      const r = out[i], g = out[i + 1], b = out[i + 2];
      const [h, s, l] = rgbToHsl(r, g, b);
      if (h >= 105 && h <= 165 && s > 0.2) {
        const targetHue = 88; // Matches website --accent: #8dfa04
        const targetS = Math.min(1.0, s * 1.15);
        const targetL = Math.min(0.65, l * 1.08);
        const [nr, ng, nb] = hslToRgb(targetHue, targetS, targetL);
        out[i] = nr;
        out[i + 1] = ng;
        out[i + 2] = nb;
      }
    }
  }
  return sharp(out, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toBuffer();
}

async function run() {
  console.log('Reading source image from:', SOURCE_PATH);
  const rawSrcBuffer = fs.readFileSync(SOURCE_PATH);
  const srcBuffer = await applyThemeGreen(rawSrcBuffer);

  // 1. Keep original and themed source
  fs.writeFileSync(path.join(PUBLIC_DIR, 'logo-original.png'), rawSrcBuffer);
  fs.writeFileSync(path.join(ASSETS_DIR, 'logo-original.png'), rawSrcBuffer);
  console.log('Saved original logos');

  // 2. Full logo (tight trim with 12px breathing room)
  // Overall bbox: minX: 147, minY: 21, maxX: 879, maxY: 376 (w: 733, h: 356)
  const fullTrimmed = await sharp(srcBuffer)
    .extract({ left: 140, top: 16, width: 746, height: 364 })
    .png({ quality: 100 })
    .toBuffer();

  fs.writeFileSync(path.join(PUBLIC_DIR, 'logo.png'), fullTrimmed);
  fs.writeFileSync(path.join(PUBLIC_DIR, 'logo_full.png'), fullTrimmed);
  fs.writeFileSync(path.join(ASSETS_DIR, 'logo.png'), fullTrimmed);
  fs.writeFileSync(path.join(ASSETS_DIR, 'logo-full.png'), fullTrimmed);
  fs.writeFileSync(path.join(PUBLIC_DIR, 'GymLedger-Exact-Logo.png'), fullTrimmed);

  // WebP versions
  const fullWebp = await sharp(fullTrimmed).webp({ quality: 95 }).toBuffer();
  fs.writeFileSync(path.join(PUBLIC_DIR, 'logo.webp'), fullWebp);
  fs.writeFileSync(path.join(PUBLIC_DIR, 'logo_full.webp'), fullWebp);
  fs.writeFileSync(path.join(PUBLIC_DIR, 'GymLedger-Exact-Logo.webp'), fullWebp);
  fs.writeFileSync(path.join(ASSETS_DIR, 'logo.webp'), fullWebp);
  console.log('Generated full logo files (PNG & WebP)');

  // 3. Mark-only version (clean dumbbell GL emblem, without wordmark text)
  const { data, info } = await sharp(srcBuffer).raw().toBuffer({ resolveWithObject: true });
  const { width, height } = info;

  // Clean dumbbell mark buffer
  const markW = 615, markH = 220;
  const markBuf = Buffer.alloc(markW * markH * 4);

  for (let dy = 0; dy < markH; dy++) {
    const sy = dy + 20;
    for (let dx = 0; dx < markW; dx++) {
      const sx = dx + 176;
      const sIdx = (sy * width + sx) * 4;
      const dIdx = (dy * markW + dx) * 4;

      let r = data[sIdx];
      let g = data[sIdx + 1];
      let b = data[sIdx + 2];
      let a = data[sIdx + 3];

      // Clean off any letter curves from wordmark below y=232
      if (sy >= 232 && sx < 320) a = 0;
      if (sy >= 235 && sx > 645) a = 0;

      markBuf[dIdx] = r;
      markBuf[dIdx + 1] = g;
      markBuf[dIdx + 2] = b;
      markBuf[dIdx + 3] = a;
    }
  }

  const cleanMarkPng = await sharp(markBuf, { raw: { width: markW, height: markH, channels: 4 } })
    .trim()
    .png({ quality: 100 })
    .toBuffer();

  fs.writeFileSync(path.join(PUBLIC_DIR, 'logo-mark.png'), cleanMarkPng);
  fs.writeFileSync(path.join(ASSETS_DIR, 'logo-mark.png'), cleanMarkPng);

  const cleanMarkWebp = await sharp(cleanMarkPng).webp({ quality: 95 }).toBuffer();
  fs.writeFileSync(path.join(PUBLIC_DIR, 'logo-mark.webp'), cleanMarkWebp);
  fs.writeFileSync(path.join(ASSETS_DIR, 'logo-mark.webp'), cleanMarkWebp);
  console.log('Generated clean mark-only logos');

  // 4. Square Icons (Favicon, Apple touch icon, PWA manifests)
  // We center the clean mark inside square canvases with subtle padding
  async function createSquareIcon(size, bgTransparent = true) {
    const markMeta = await sharp(cleanMarkPng).metadata();
    const targetW = Math.round(size * 0.90);
    const targetH = Math.round((targetW / markMeta.width) * markMeta.height);

    const resizedMark = await sharp(cleanMarkPng)
      .resize(targetW, targetH, { fit: 'inside' })
      .toBuffer();

    return sharp({
      create: {
        width: size,
        height: size,
        channels: 4,
        background: bgTransparent
          ? { r: 0, g: 0, b: 0, alpha: 0 }
          : { r: 8, g: 11, b: 10, alpha: 1 } // #080b0a
      }
    })
      .composite([{ input: resizedMark, gravity: 'center' }])
      .png();
  }

  // 16x16, 32x32
  const icon16 = await (await createSquareIcon(16)).toBuffer();
  const icon32 = await (await createSquareIcon(32)).toBuffer();
  const icon48 = await (await createSquareIcon(48)).toBuffer();
  fs.writeFileSync(path.join(PUBLIC_DIR, 'favicon-16x16.png'), icon16);
  fs.writeFileSync(path.join(PUBLIC_DIR, 'favicon-32x32.png'), icon32);

  // 180x180 (Apple Touch Icon - dark background for home screen standard)
  const appleIcon = await (await createSquareIcon(180, false)).toBuffer();
  fs.writeFileSync(path.join(PUBLIC_DIR, 'apple-touch-icon.png'), appleIcon);
  fs.writeFileSync(path.join(PUBLIC_DIR, 'apple-touch-icon-precomposed.png'), appleIcon);

  // 192x192 & 512x512
  const icon192 = await (await createSquareIcon(192, true)).toBuffer();
  const icon192Webp = await sharp(icon192).webp({ quality: 95 }).toBuffer();
  fs.writeFileSync(path.join(PUBLIC_DIR, 'logo-emblem-192.png'), icon192);
  fs.writeFileSync(path.join(PUBLIC_DIR, 'logo-emblem-192.webp'), icon192Webp);

  const icon512 = await (await createSquareIcon(512, true)).toBuffer();
  const icon512Webp = await sharp(icon512).webp({ quality: 95 }).toBuffer();
  fs.writeFileSync(path.join(PUBLIC_DIR, 'logo-emblem.png'), icon512);
  fs.writeFileSync(path.join(PUBLIC_DIR, 'logo-emblem.webp'), icon512Webp);
  fs.writeFileSync(path.join(PUBLIC_DIR, 'logo-512.png'), icon512);

  console.log('Generated app icons (16, 32, 48, 180, 192, 512)');

  // 5. Favicon.ico using Python Pillow
  const pyScript = `
from PIL import Image
img16 = Image.open(r"${path.join(PUBLIC_DIR, 'favicon-16x16.png')}")
img32 = Image.open(r"${path.join(PUBLIC_DIR, 'favicon-32x32.png')}")
img16.save(r"${path.join(PUBLIC_DIR, 'favicon.ico')}", format="ICO", sizes=[(16,16), (32,32)])
print("favicon.ico generated successfully")
`;
  fs.writeFileSync(path.join(__dirname, 'make_ico.py'), pyScript);
  execSync('python scripts/make_ico.py');
  fs.unlinkSync(path.join(__dirname, 'make_ico.py'));

  // 6. Social Sharing (Open Graph & Twitter Card: 1200x630)
  // Matte-black background (#080b0a), emerald glow, centered full logo (width ~720px)
  const fullMeta = await sharp(fullTrimmed).metadata();
  const ogLogoW = 760;
  const ogLogoH = Math.round((ogLogoW / fullMeta.width) * fullMeta.height);
  const resizedOgLogo = await sharp(fullTrimmed)
    .resize(ogLogoW, ogLogoH, { fit: 'inside' })
    .toBuffer();

  // Create SVG background with subtle radial glow
  const bgSvg = Buffer.from(`
    <svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="glow" cx="50%" cy="45%" r="65%">
          <stop offset="0%" stop-color="#16a34a" stop-opacity="0.22" />
          <stop offset="50%" stop-color="#0a1a11" stop-opacity="0.4" />
          <stop offset="100%" stop-color="#080b0a" stop-opacity="1" />
        </radialGradient>
      </defs>
      <rect width="1200" height="630" fill="#080b0a" />
      <rect width="1200" height="630" fill="url(#glow)" />
      <!-- Subtle modern grid pattern -->
      <line x1="0" y1="580" x2="1200" y2="580" stroke="#16a34a" stroke-opacity="0.15" stroke-width="1" />
      <text x="600" y="550" font-family="'Space Grotesk', -apple-system, sans-serif" font-size="21" font-weight="600" fill="#a9b4ad" text-anchor="middle" letter-spacing="0.08em">SMART GYM MANAGEMENT &amp; ATTENDANCE PLATFORM</text>
    </svg>
  `);

  const ogCard = await sharp(bgSvg)
    .composite([
      { input: resizedOgLogo, top: 140, left: Math.round((1200 - ogLogoW) / 2) }
    ])
    .png({ quality: 95 })
    .toBuffer();

  fs.writeFileSync(path.join(PUBLIC_DIR, 'og-image.png'), ogCard);
  fs.writeFileSync(path.join(ASSETS_DIR, 'og-image.png'), ogCard);
  console.log('Generated og-image.png (1200x630)');

  // 7. Scalable SVG wrappers
  const base64Full = fullTrimmed.toString('base64');
  const fullSvgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 746 364" width="100%" height="100%">
  <image href="data:image/png;base64,${base64Full}" width="746" height="364"/>
</svg>`;
  fs.writeFileSync(path.join(PUBLIC_DIR, 'logo.svg'), fullSvgContent);
  fs.writeFileSync(path.join(ASSETS_DIR, 'logo.svg'), fullSvgContent);

  const base64Mark = cleanMarkPng.toString('base64');
  const markMetaInfo = await sharp(cleanMarkPng).metadata();
  const markSvgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${markMetaInfo.width} ${markMetaInfo.height}" width="100%" height="100%">
  <image href="data:image/png;base64,${base64Mark}" width="${markMetaInfo.width}" height="${markMetaInfo.height}"/>
</svg>`;
  fs.writeFileSync(path.join(PUBLIC_DIR, 'logo-mark.svg'), markSvgContent);
  fs.writeFileSync(path.join(ASSETS_DIR, 'logo-mark.svg'), markSvgContent);
  console.log('Generated SVG logo wrappers');

  console.log('ALL LOGO ASSETS GENERATED SUCCESSFULLY!');
}

run().catch(err => {
  console.error('Error generating logos:', err);
  process.exit(1);
});
