import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const stylesCss = fs.readFileSync(path.join(__dirname, '..', 'public', 'styles.css'), 'utf8');
const appJs = fs.readFileSync(path.join(__dirname, '..', 'public', 'app.js'), 'utf8');

describe('GymLedger — Dashboard Layout Polish Suite (Header, Sidebar, Page Heading)', () => {

  test('1. Header alignment: sidebar logo area and topbar share 72px fixed height via --header-h and matching border', () => {
    // 1.1 --header-h definition
    assert.match(stylesCss, /--header-h:\s*72px/, 'styles.css must declare --header-h: 72px in :root');

    // 1.2 .sidebar-header fixed height 72px
    assert.match(stylesCss, /\.sidebar-header\s*\{[^}]*height:\s*var\(--header-h[^}]*\}/, '.sidebar-header must use height: var(--header-h)');

    // 1.3 .app-header fixed height 72px
    assert.match(stylesCss, /\.app-header\s*\{[^}]*height:\s*var\(--header-h[^}]*\}/, '.app-header must use height: var(--header-h)');

    // 1.4 Continuous bottom border 1px solid rgba(255, 255, 255, 0.08)
    assert.match(stylesCss, /\.sidebar-header\s*\{[^}]*border-bottom:\s*1px solid rgba\(255,\s*255,\s*255,\s*0\.08\)/, '.sidebar-header must have 1px solid rgba(255, 255, 255, 0.08) bottom border');
    assert.match(stylesCss, /\.app-header\s*\{[^}]*border-bottom:\s*1px solid rgba\(255,\s*255,\s*255,\s*0\.08\)/, '.app-header must have 1px solid rgba(255, 255, 255, 0.08) bottom border');

    // 1.5 Shared background
    assert.match(stylesCss, /\.sidebar-header\s*\{[^}]*background:\s*var\(--gym-sidebar-bg,\s*#0e1512\)/, '.sidebar-header must share background color');
    assert.match(stylesCss, /\.app-header\s*\{[^}]*background:\s*var\(--gym-sidebar-bg,\s*#0e1512\)/, '.app-header must share background color');

    // 1.6 Flush sidebar top (padding: 0 0 16px 0) so sidebar-header sits at y=0
    assert.match(stylesCss, /aside\.sidebar,\s*\.gym-sidebar\s*\{[^}]*padding:\s*0 0 16px 0 !important;/, 'gym-sidebar must have 0 top padding to align flush with app-header');
  });

  test('2. Logo sizing: 44px height, auto width, contain, 20px horizontal padding, no empty space', () => {
    // 2.1 Logo height 44px, width auto, contain
    assert.match(stylesCss, /\.sidebar-header \.brand-logo\s*\{[^}]*height:\s*44px\s*!important;/, 'Logo must have height: 44px !important');
    assert.match(stylesCss, /\.sidebar-header \.brand-logo\s*\{[^}]*width:\s*auto\s*!important;/, 'Logo must have width: auto !important');
    assert.match(stylesCss, /\.sidebar-header \.brand-logo\s*\{[^}]*object-fit:\s*contain\s*!important;/, 'Logo must have object-fit: contain !important');

    // 2.2 Horizontal padding 20px on .sidebar-header
    assert.match(stylesCss, /\.sidebar-header\s*\{[^}]*padding:\s*0 20px\s*!important;/, '.sidebar-header must have 20px horizontal padding');

    // 2.3 HTML structure includes .sidebar-header wrapping ${brand()}
    assert.match(appJs, /<div class="sidebar-header">\s*\$\{brand\(\)\}\s*<\/div>/, 'app.js shell must wrap brand() in .sidebar-header');
  });

  test('3. Subtitle cut-off: wraps with overflow-wrap anywhere and container min-width 0', () => {
    // 3.1 Subtitle text wrapping
    assert.match(stylesCss, /\.page-head p\s*\{[^}]*overflow-wrap:\s*anywhere\s*!important;/, '.page-head p must have overflow-wrap: anywhere !important');
    assert.match(stylesCss, /\.page-head p\s*\{[^}]*white-space:\s*normal\s*!important;/, '.page-head p must have white-space: normal !important');

    // 3.2 Containers have min-width: 0 so flex/grid does not clip children
    assert.match(stylesCss, /\.main,\s*\.content\s*\{[^}]*min-width:\s*0\s*!important;/, '.main and .content must have min-width: 0 !important');
    assert.match(stylesCss, /\.page-head-left,\s*\.page-head > div:first-child\s*\{[^}]*min-width:\s*0\s*!important;/, '.page-head-left must have min-width: 0 !important');
  });

  test('4. Active and inactive nav items: subtle neon style with rgba(132,255,0,0.08) and #84ff00', () => {
    // 4.1 Active nav background rgba(132, 255, 0, 0.08)
    assert.match(stylesCss, /\.gym-sidebar-link\.active[^}]*background:\s*rgba\(132,\s*255,\s*0,\s*0\.08\)\s*!important;/, 'Active nav link must have subtle rgba(132, 255, 0, 0.08) background');

    // 4.2 Active nav border rgba(132, 255, 0, 0.35)
    assert.match(stylesCss, /\.gym-sidebar-link\.active[^}]*border:\s*1px solid rgba\(132,\s*255,\s*0,\s*0\.35\)\s*!important;/, 'Active nav link must have 1px solid rgba(132, 255, 0, 0.35) border');

    // 4.3 Active nav text and icon color #84ff00
    assert.match(stylesCss, /\.gym-sidebar-link\.active[^}]*color:\s*#84ff00\s*!important;/, 'Active nav link must have color: #84ff00 !important');
    assert.match(stylesCss, /\.gym-sidebar-link\.active \.gym-sidebar-icon[^}]*color:\s*#84ff00\s*!important;/, 'Active nav icon must have color: #84ff00 !important');

    // 4.4 Inactive nav items color #9aa4a0 and hover #e6ece9
    assert.match(stylesCss, /\.gym-sidebar-link:not\(\.active\)[^}]*color:\s*#9aa4a0\s*!important;/, 'Inactive nav items must have color: #9aa4a0 !important');
    assert.match(stylesCss, /\.gym-sidebar-link:not\(\.active\)[^}]*:hover\s*\{[^}]*color:\s*#e6ece9\s*!important;/, 'Inactive nav hover must have color: #e6ece9 !important');
  });

  test('5. Half-cut icon next to "Gym overview": flex row with 12px gap, flex-shrink 0, overflow visible', () => {
    // 5.1 Help button flex-shrink: 0
    assert.match(stylesCss, /\.page-help-icon-btn\s*\{[^}]*flex-shrink:\s*0\s*!important;/, '.page-help-icon-btn must have flex-shrink: 0 !important');

    // 5.2 Heading and icon placed in dedicated flex row
    assert.match(stylesCss, /\.page-head-title-row\s*\{[^}]*display:\s*flex\s*!important;/, '.page-head-title-row must have display: flex !important');
    assert.match(stylesCss, /\.page-head-title-row\s*\{[^}]*gap:\s*12px\s*!important;/, '.page-head-title-row must have gap: 12px !important');
    assert.match(stylesCss, /\.page-head-title-row\s*\{[^}]*align-items:\s*center\s*!important;/, '.page-head-title-row must have align-items: center !important');

    // 5.3 app.js pageHead() renders .page-head-title-row with gap:12px and flex-wrap:wrap
    assert.match(appJs, /class="page-head-title-row"[^>]*style="[^"]*gap:12px[^"]*"/, 'pageHead() must render flex row container with 12px gap');
    assert.match(appJs, /<div class="page-head-title-row"[^>]*><h1>\$\{title\}<\/h1>\$\{helpBtn\}<\/div>/, 'pageHead() must place title and helpBtn together in flex row');
  });

  test('6. Multi-viewport verification: ensures responsive definitions for 1440px, 1024px, and 390px', () => {
    // Desktop (1440px): 260px grid template
    assert.match(stylesCss, /\.app-shell\s*\{[^}]*grid-template-columns:\s*260px minmax\(0,\s*1fr\)\s*!important;/, 'Desktop must use 260px sidebar grid');

    // Tablet / Mobile (<=1000px): grid-template-columns: 1fr and sidebar hidden
    assert.match(stylesCss, /@media\s*\(max-width:\s*1000px\)\s*\{[^}]*\.app-shell\s*\{[^}]*grid-template-columns:\s*1fr\s*!important;/, 'Tablet/mobile breakpoint must adapt app-shell grid to 1fr');

    // Mobile (<=768px): header height remains aligned with var(--header-h, 72px)
    assert.match(stylesCss, /@media\s*\(max-width:\s*768px\)\s*\{[^}]*\.app-header\s*\{[^}]*height:\s*var\(--header-h,\s*72px\)\s*!important;/, 'Mobile breakpoint must maintain header height consistency');
  });
});
