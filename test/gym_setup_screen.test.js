import { test, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

describe('GymLedger — First-Time Gym Setup Screen Acceptance Suite', () => {
  const componentPath = path.join(rootDir, 'components', 'onboarding', 'GymSetupScreen.tsx');
  const routePagePath = path.join(rootDir, 'app', 'onboarding', 'gym', 'page.tsx');
  const publicHtmlPath = path.join(rootDir, 'public', 'onboarding', 'gym', 'index.html');
  const tailwindTsPath = path.join(rootDir, 'tailwind.config.ts');
  const tailwindJsPath = path.join(rootDir, 'tailwind.config.js');
  const globalsCssPath = path.join(rootDir, 'globals.css');
  const stylesCssPath = path.join(rootDir, 'public', 'styles.css');
  const indexJsPath = path.join(rootDir, 'src', 'index.js');
  const appJsPath = path.join(rootDir, 'public', 'app.js');

  const componentTsx = fs.readFileSync(componentPath, 'utf8');
  const routePageTsx = fs.readFileSync(routePagePath, 'utf8');
  const publicHtml = fs.readFileSync(publicHtmlPath, 'utf8');
  const tailwindTs = fs.readFileSync(tailwindTsPath, 'utf8');
  const globalsCss = fs.readFileSync(globalsCssPath, 'utf8');
  const stylesCss = fs.readFileSync(stylesCssPath, 'utf8');
  const indexJs = fs.readFileSync(indexJsPath, 'utf8');
  const appJs = fs.readFileSync(appJsPath, 'utf8');

  it('1. Component exists at components/onboarding/GymSetupScreen.tsx with correct exports and props', () => {
    assert.match(componentTsx, /export\s+const\s+GymSetupScreen/);
    assert.match(componentTsx, /export\s+default\s+GymSetupScreen/);
    assert.match(componentTsx, /export\s+interface\s+GymSetupData/);
    assert.match(componentTsx, /currency\s*=\s*['"]₹['"]/);
    assert.match(componentTsx, /logoSrc\s*=\s*['"]https:\/\/gymledger\.online\/logo\.png['"]/);
  });

  it('2. Route page exists at app/onboarding/gym/page.tsx and renders GymSetupScreen on bg-bg-canvas', () => {
    assert.match(routePageTsx, /GymSetupScreen/);
    assert.match(routePageTsx, /bg-bg-canvas/);
    assert.match(routePageTsx, /min-h-screen/);
    assert.match(routePageTsx, /\/api\/owner\/onboarding/);
  });

  it('3. Public route exists at /onboarding/gym/index.html loading dark theme and logo', () => {
    assert.match(publicHtml, /onboarding-gym\.js/);
    assert.match(publicHtml, /styles\.css/);
    assert.match(publicHtml, /bg-bg-canvas/);
  });

  it('4. Tailwind config defines the exact GymLedger design tokens', () => {
    assert.match(tailwindTs, /brand:\s*\{\s*DEFAULT:\s*['"]#8dfa04['"]/);
    assert.match(tailwindTs, /canvas:\s*['"]#080b0a['"]/);
    assert.match(tailwindTs, /surface:\s*['"]#101613['"]/);
    assert.match(tailwindTs, /card:\s*['"]18px['"]/);
    assert.match(tailwindTs, /panel:\s*['"]24px['"]/);
    assert.match(tailwindTs, /mono:\s*\[['"]DM Mono['"]/);
  });

  it('5. globals.css and styles.css define all required CSS variables and utility classes', () => {
    assert.match(globalsCss, /--accent:\s*#8dfa04/);
    assert.match(globalsCss, /--bg:\s*#080b0a/);
    assert.match(stylesCss, /\.bg-brand\s*\{/);
    assert.match(stylesCss, /\.text-brand-dark\s*\{/);
    assert.match(stylesCss, /\.rounded-card\s*\{/);
    assert.match(stylesCss, /\.rounded-panel\s*\{/);
    assert.match(stylesCss, /\.font-mono\s*\{/);
  });

  it('6. Backend PUT /api/owner/onboarding handles GymSetupData with legalName, hours, capacity, and plans', () => {
    assert.match(indexJs, /isGymSetup/);
    assert.match(indexJs, /legal_name\s*=\s*\?,\s*open_time\s*=\s*\?,\s*close_time\s*=\s*\?,\s*capacity\s*=\s*\?/);
    assert.match(indexJs, /INSERT\s+INTO\s+plans/);
    assert.match(indexJs, /pricePaise/);
  });

  it('7. Frontend app.js wires /onboarding/gym routing and redirects completed users', () => {
    assert.match(appJs, /isOnboardingGym/);
    assert.match(appJs, /state\.page\s*===\s*["']onboarding-gym["']/);
    assert.match(appJs, /mountGymSetup/);
  });
});
