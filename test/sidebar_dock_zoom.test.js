import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const stylesCss = fs.readFileSync(path.join(__dirname, '..', 'public', 'styles.css'), 'utf8');
const appJs = fs.readFileSync(path.join(__dirname, '..', 'public', 'app.js'), 'utf8');
const layoutJs = fs.readFileSync(path.join(__dirname, '..', 'public', 'layout.js'), 'utf8');
const navConfigJs = fs.readFileSync(path.join(__dirname, '..', 'public', 'nav-config.js'), 'utf8');
const sidebarTsx = fs.readFileSync(path.join(__dirname, '..', 'components', 'gym-sidebar', 'Sidebar.tsx'), 'utf8');
const rootSidebarTsx = fs.readFileSync(path.join(__dirname, '..', 'gym-sidebar', 'Sidebar.tsx'), 'utf8');

describe('GymLedger — Phase 3: Dashboard Sidebar with Dock Zoom Test Suite', () => {

  test('1. Shared Navigation Configuration exists and exports all required routes and sections', async () => {
    const navModule = await import('../public/nav-config.js');
    assert.ok(navModule.NAV_SECTIONS, 'NAV_SECTIONS must be exported from public/nav-config.js');
    assert.ok(navModule.SIDEBAR_FOOTER_CARD, 'SIDEBAR_FOOTER_CARD must be exported from public/nav-config.js');

    const expectedRoutes = [
      'dashboard', 'subscription',
      'trials', 'members', 'plans', 'trainers',
      'payments', 'monthly-collections', 'shop',
      'website-settings', 'owner-controls', 'account-security',
      'member-history', 'business-suite',
      'super-admin'
    ];

    const allConfiguredRoutes = navModule.NAV_SECTIONS.flatMap(s => s.items.map(i => i.id));
    for (const route of expectedRoutes) {
      assert.ok(allConfiguredRoutes.includes(route), `NAV_SECTIONS must contain route: ${route}`);
    }

    const groups = navModule.NAV_SECTIONS.map(s => s.group);
    assert.ok(groups.includes('MANAGE'), 'Must have MANAGE section');
    assert.ok(groups.includes('MONEY'), 'Must have MONEY section');
    assert.ok(groups.includes('SETTINGS'), 'Must have SETTINGS section');
    assert.ok(groups.includes('INSIGHTS'), 'Must have INSIGHTS section');
    assert.ok(groups.includes('SUPER ADMIN'), 'Must have SUPER ADMIN section');

    // Also verify public/layout.js defines NAV_SECTIONS
    assert.match(layoutJs, /NAV_SECTIONS/, 'public/layout.js must define NAV_SECTIONS');
  });

  test('2. Super Admin isolation: Super Admin section is restricted strictly to role === "super_admin"', () => {
    // In nav-config.js, super-admin item only has super_admin role
    assert.match(navConfigJs, /id:\s*["']super-admin["'],[\s\S]*?roles:\s*\[["']super_admin["']\]/);

    // In app.js shell(), super admin section is filtered out for non-super_admin
    assert.match(appJs, /if\s*\(sec\.group\s*===\s*["']SUPER ADMIN["']\s*&&\s*!isSuperAdmin\)\s*return null;/);

    // In React component Sidebar.tsx, super admin section is filtered out for non-super_admin
    assert.match(sidebarTsx, /section\.group\s*===\s*["']SUPER ADMIN["']\s*&&\s*!isSuperAdmin/);
  });

  test('3. Logo & Header: fixed 72px height, uses original landing page logo via brand(), never creates a new logo', () => {
    assert.match(stylesCss, /\.sidebar-header\s*\{[^}]*height:\s*var\(--header-h[^}]*\}/, '.sidebar-header must use height: var(--header-h)');
    assert.match(appJs, /<div class="sidebar-header">\s*\$\{brand\(\)\}\s*<\/div>/, 'app.js shell must wrap brand() in .sidebar-header');
    assert.match(sidebarTsx, /className=["']sidebar-header["'][\s\S]*?<img[\s\S]*?src=["']\/logo\.png["']/, 'Sidebar.tsx must use original /logo.png');
  });

  test('4. Scrolling area: .gym-sidebar-scroll has custom thin scrollbar and right padding to prevent clipping scaled dock items', () => {
    assert.match(stylesCss, /\.gym-sidebar-scroll\s*\{[^}]*overflow-y:\s*auto\s*!important;/, 'must have overflow-y: auto !important');
    assert.match(stylesCss, /\.gym-sidebar-scroll\s*\{[^}]*padding-right:\s*14px\s*!important;/, 'must have padding-right: 14px !important');
    assert.match(stylesCss, /\.gym-sidebar-scroll\s*\{[^}]*scrollbar-width:\s*thin\s*!important;/, 'must have scrollbar-width: thin !important');
    assert.match(stylesCss, /\.gym-sidebar-scroll::-webkit-scrollbar\s*\{[^}]*width:\s*4px\s*!important;/, 'must have 4px webkit scrollbar');
  });

  test('5. Active state: green text & icon (#84ff00), subtle neon background, and 3px #76ff03 left active bar', () => {
    assert.match(stylesCss, /\.gym-sidebar-link::before\s*\{[^}]*width:\s*3px\s*!important;/, 'must have 3px width on ::before');
    assert.match(stylesCss, /\.gym-sidebar-link::before\s*\{[^}]*background:\s*#76ff03\s*!important;/, 'must have #76ff03 background on ::before');
    assert.match(stylesCss, /\.gym-sidebar-link::before\s*\{[^}]*transform:\s*scaleY\(0\)\s*!important;/, 'must initially be scaleY(0)');
    assert.match(stylesCss, /\.gym-sidebar-link\.active::before\s*\{[^}]*transform:\s*scaleY\(1\)\s*!important;/, 'must scaleY(1) on active');
    assert.match(stylesCss, /\.gym-sidebar-link\.active[^}]*color:\s*#84ff00\s*!important;/, 'active link must have color #84ff00');
    assert.match(stylesCss, /\.gym-sidebar-link\.active[^}]*background:\s*rgba\(132,\s*255,\s*0,\s*0\.08\)\s*!important;/, 'active link must have rgba(132, 255, 0, 0.08) background');
  });

  test('6. Dock Zoom Effect: delegated container listener, scale 1.06 / translateX 10px, neighbor decay, and motion guards', () => {
    // CSS transition and transform-origin
    assert.match(stylesCss, /\.gym-sidebar-item\s*\{[^}]*transform-origin:\s*left center\s*!important;/, 'transform-origin must be left center');
    assert.match(stylesCss, /transition:\s*transform\s*0\.28s\s*cubic-bezier\(0\.3,\s*1\.4,\s*0\.5,\s*1\)\s*!important;/, 'must use cubic-bezier(0.3, 1.4, 0.5, 1) 0.28s transition');

    // Accessibility prefers-reduced-motion
    assert.match(stylesCss, /@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{[^}]*\.gym-sidebar-item\s*\{[^}]*transform:\s*none\s*!important;/, 'must disable transform when prefers-reduced-motion: reduce');

    // JS delegated listener in app.js
    assert.match(appJs, /container\.addEventListener\(\s*["']pointermove["']/, 'app.js must attach single delegated pointermove listener');
    assert.match(appJs, /container\.addEventListener\(\s*["']pointerleave["']/, 'app.js must attach pointerleave listener to reset items');
    assert.match(appJs, /translateX\(10px\)\s*scale\(1\.06\)/, 'hovered item must scale 1.06 and translateX 10px');
    assert.match(appJs, /translateX\(4px\)\s*scale\(1\.03\)/, 'immediate neighbors must scale 1.03 and translateX 4px');
    assert.match(appJs, /translateX\(1px\)/, 'next neighbors must translateX 1px');
    assert.match(appJs, /\(hover:\s*hover\)\s*and\s*\(pointer:\s*fine\)/, 'dock zoom must check for hover-capable fine pointer device');
    assert.match(appJs, /\(prefers-reduced-motion:\s*reduce\)/, 'dock zoom must check prefers-reduced-motion');

    // React component Sidebar.tsx also implements identical delegated zoom
    assert.match(sidebarTsx, /translateX\(10px\)\s*scale\(1\.06\)/);
    assert.match(sidebarTsx, /translateX\(4px\)\s*scale\(1\.03\)/);
    assert.match(sidebarTsx, /translateX\(1px\)/);
    assert.match(sidebarTsx, /onPointerMove=\{handlePointerMove\}/);
    assert.match(sidebarTsx, /onPointerLeave=\{handlePointerLeave\}/);
  });

  test('7. Footer card "Private workspace" with hover transition to #76ff03', () => {
    assert.match(stylesCss, /\.sidebar-bottom\s*\{[^}]*flex-shrink:\s*0\s*!important;/, '.sidebar-bottom must have flex-shrink: 0');
    assert.match(stylesCss, /\.sidebar-bottom a:hover[^}]*color:\s*#76ff03\s*!important;/, 'sidebar footer links must transition to #76ff03 on hover');
    assert.match(stylesCss, /\.sidebar-footer-links a:hover[^}]*color:\s*#76ff03\s*!important;/, 'sidebar footer links must transition to #76ff03 on hover');

    // Check footer card text in app.js
    assert.match(appJs, /Your gym records are scoped to your account on the server\./);
    assert.match(appJs, /data-page=["']privacy["']/);
    assert.match(appJs, /data-page=["']terms["']/);
    assert.match(appJs, /data-page=["']data-deletion["']/);
    assert.match(appJs, /data-page=["']contact["']/);
  });

  test('8. URL synchronization: updates hash on navigation and respects direct hash on load', () => {
    // Navigation updates URL hash with pushState
    assert.match(appJs, /window\.history\.pushState\(null,\s*["']["'],\s*["']\/#["']\s*\+\s*nextPage\);/);

    // Initial load checks window.location.hash
    assert.match(appJs, /const hashPage = window\.location\.hash\.replace\(\/\^#\\\/\?\/\s*,\s*["']["']\);/);

    // hashchange listener synchronizes state.page
    assert.match(appJs, /window\.addEventListener\(["']hashchange["'],\s*\(\)\s*=>/);
  });

  test('9. React component Sidebar.tsx and root re-export exist and are valid', () => {
    assert.ok(sidebarTsx.includes('export function Sidebar'), 'Sidebar.tsx must export Sidebar component');
    assert.ok(rootSidebarTsx.includes('export * from "../components/gym-sidebar/Sidebar"'), 'gym-sidebar/Sidebar.tsx must re-export component');
  });

});
