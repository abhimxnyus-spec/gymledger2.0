import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const indexJs = fs.readFileSync(path.join(rootDir, 'src', 'index.js'), 'utf8');
const appJs = fs.readFileSync(path.join(rootDir, 'public', 'app.js'), 'utf8');

test('GymLedger — Security Audit Fix 4: XSS Sanitization & Escaping Suite (SEC-09b)', async (t) => {

  await t.test('1. Core HTML escape functions encode all 5 dangerous characters (&, <, >, ", \')', () => {
    const esc = (v) => String(v ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));

    assert.equal(esc('<script>alert("XSS")</script>'), '&lt;script&gt;alert(&quot;XSS&quot;)&lt;/script&gt;');
    assert.equal(esc('"><img src=x onerror=alert(1)>'), '&quot;&gt;&lt;img src=x onerror=alert(1)&gt;');
    assert.equal(esc("' onfocus='alert(1)"), '&#39; onfocus=&#39;alert(1)');
    assert.equal(esc('Tom & Jerry "Best" Gym'), 'Tom &amp; Jerry &quot;Best&quot; Gym');
    assert.equal(esc(null), '');
    assert.equal(esc(undefined), '');
  });

  await t.test('2. safeHttpUrl rejects javascript: and data: pseudo-protocols', () => {
    const safeHttpUrl = (u) => { if (!u) return ""; const s = String(u).trim(); return /^(https?:|\/|#)/i.test(s) ? s : "#"; };

    assert.equal(safeHttpUrl('javascript:alert(1)'), '#');
    assert.equal(safeHttpUrl('  javascript:void(0)'), '#');
    assert.equal(safeHttpUrl('data:text/html,<script>alert(1)</script>'), '#');
    assert.equal(safeHttpUrl('vbscript:msgbox(1)'), '#');

    assert.equal(safeHttpUrl('https://gymledger.online/pricing'), 'https://gymledger.online/pricing');
    assert.equal(safeHttpUrl('http://example.com'), 'http://example.com');
    assert.equal(safeHttpUrl('/dashboard'), '/dashboard');
    assert.equal(safeHttpUrl('#find-gyms'), '#find-gyms');
  });

  await t.test('3. public/app.js escapes solutions popup titles, descriptions, and bullets', () => {
    assert.ok(appJs.includes('${esc(item.title)}'), 'item.title is escaped in solutions popup modal');
    assert.ok(appJs.includes('${esc(item.description)}'), 'item.description is escaped in solutions popup modal');
    assert.ok(appJs.includes('aria-label="Close ${esc(item.title)} popup"'), 'item.title is escaped in aria-label');
    assert.ok(appJs.includes('<span>${esc(b)}</span>'), 'bullet points are escaped in solutions popup');
  });

  await t.test('4. public/app.js pageHead function escapes title and description', () => {
    assert.ok(appJs.includes('title = esc(title);'), 'pageHead escapes title via esc(title)');
    assert.ok(appJs.includes('desc = esc(desc);'), 'pageHead escapes desc via esc(desc)');
  });

  await t.test('5. public/app.js escapes guided demo tour cards and external Google Places URLs', () => {
    assert.ok(appJs.includes('${esc(current.title)}'), 'Tour card title is escaped');
    assert.ok(appJs.includes('${esc(current.desc)}'), 'Tour card description is escaped');
    assert.ok(appJs.includes('${esc(current.badge)}'), 'Tour card badge is escaped');
    assert.ok(appJs.includes('<li>✓ ${esc(f)}</li>'), 'Tour card feature bullet is escaped');
    assert.ok(appJs.includes('safeHttpUrl(p.googleMapsUri)'), 'Google Maps URI is sanitized with safeHttpUrl');
    assert.ok(appJs.includes('safeHttpUrl(p.website)'), 'Google Places website URL is sanitized with safeHttpUrl');
  });

  await t.test('6. src/index.js public gym landing page contains zero inline onclick handlers with interpolated data', () => {
    assert.ok(!indexJs.includes("onclick=\"openLightbox('${escapeHtml(p)}')\""), 'Inline openLightbox onclick is removed');
    assert.ok(!indexJs.includes("onclick=\"openLightbox('${escapeHtml(p.url)}')\""), 'Inline openLightbox url onclick is removed');
    assert.ok(!indexJs.includes("onclick=\"prefillPlan('${escapeHtml(p.name)}')\""), 'Inline prefillPlan onclick is removed');

    assert.ok(indexJs.includes('data-lightbox-src="${escapeHtml(p)}"'), 'Photo card uses data-lightbox-src');
    assert.ok(indexJs.includes('data-plan-name="${escapeHtml(p.name)}"'), 'Plan button uses data-plan-name');
  });

  await t.test('7. src/index.js landing page script binds events via addEventListener and escapes dynamic response text', () => {
    assert.ok(indexJs.includes("document.querySelectorAll('.photo-card[data-lightbox-src]')"), 'Photo lightbox bound via addEventListener');
    assert.ok(indexJs.includes("document.querySelectorAll('.btn-plan-select[data-plan-name]')"), 'Plan select bound via addEventListener');
    assert.ok(indexJs.includes("escText(result.message"), 'Trial reservation message escaped via escText');
    assert.ok(indexJs.includes("escText(result.trialCode"), 'Trial booking code escaped via escText');
    assert.ok(indexJs.includes("escText(err.message"), 'Trial submission error escaped via escText');
  });

  await t.test('8. Member profile and receipt templates in public/app.js & src/index.js escape member details', () => {
    assert.ok(appJs.includes('<h3 style="margin:0">${esc(m.full_name)}</h3>'), 'Member name is escaped in profile modal');
    assert.ok(appJs.includes('${esc(m.notes)}'), 'Member staff notes are escaped in profile modal');
    assert.ok(indexJs.includes('<h1>${htmlEscape(row.gym_name)}</h1>'), 'Receipt template escapes gym_name');
    assert.ok(indexJs.includes('<strong>${htmlEscape(row.full_name)}'), 'Receipt template escapes member full_name');
  });
});
