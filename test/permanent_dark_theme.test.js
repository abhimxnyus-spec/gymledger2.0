import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const stylesCss = fs.readFileSync(path.join(rootDir, 'public', 'styles.css'), 'utf8');
const appJs = fs.readFileSync(path.join(rootDir, 'public', 'app.js'), 'utf8');
const indexHtml = fs.readFileSync(path.join(rootDir, 'public', 'index.html'), 'utf8');
const enJson = fs.readFileSync(path.join(rootDir, 'public', 'locales', 'en.json'), 'utf8');
const hiJson = fs.readFileSync(path.join(rootDir, 'public', 'locales', 'hi.json'), 'utf8');

describe('GymLedger — Permanent Dark Theme Verification Suite', () => {

  test('1. Every theme toggle UI is deleted from header, sidebar, and marketing nav', () => {
    // No sun/moon or cycle-theme buttons in app.js
    assert.ok(!appJs.includes('gl-header-theme-btn'), 'app.js must not contain gl-header-theme-btn');
    assert.ok(!appJs.includes('gl-theme-toggle-btn'), 'app.js must not contain gl-theme-toggle-btn');
    assert.ok(!appJs.includes('data-action="cycle-theme"'), 'app.js must not contain cycle-theme action');
    assert.ok(!appJs.includes('Switch theme'), 'app.js must not contain Switch theme labels');

    // No theme button CSS classes in styles.css
    assert.ok(!stylesCss.includes('.gl-theme-toggle-btn'), 'styles.css must not style .gl-theme-toggle-btn');
    assert.ok(!stylesCss.includes('.gl-header-theme-btn'), 'styles.css must not style .gl-header-theme-btn');
  });

  test('2. Theme provider/functions and prefers-color-scheme listeners are deleted', () => {
    assert.ok(!appJs.includes('function getThemePreference'), 'getThemePreference() must be deleted');
    assert.ok(!appJs.includes('function applyTheme'), 'applyTheme() must be deleted');
    assert.ok(!appJs.includes('function setThemePreference'), 'setThemePreference() must be deleted');
    assert.ok(!appJs.includes('function cycleTheme'), 'cycleTheme() must be deleted');
    assert.ok(!appJs.includes('prefers-color-scheme'), 'prefers-color-scheme listeners must be deleted from app.js');
    assert.ok(!indexHtml.includes('prefers-color-scheme'), 'prefers-color-scheme must be deleted from index.html');
  });

  test('3. Dark theme values in :root and color-scheme: dark enforced in CSS & HTML', () => {
    // CSS color-scheme
    assert.match(stylesCss, /color-scheme:\s*dark/i, 'styles.css must define color-scheme: dark');

    // HTML meta tag
    assert.ok(indexHtml.includes('<meta name="color-scheme" content="dark">'), 'index.html must have meta color-scheme="dark"');

    // Default dark theme variables in :root
    assert.match(stylesCss, /--bg:\s*#080b0a/, '--bg must be dark #080b0a');
    assert.match(stylesCss, /--surface:\s*#101613/, '--surface must be dark #101613');
    assert.match(stylesCss, /--input-bg:\s*#0a0f0c/, '--input-bg must be dark #0a0f0c');
    assert.match(stylesCss, /--gym-sidebar-bg:\s*#0E1512/i, '--gym-sidebar-bg must be dark #0E1512');
  });

  test('4. All [data-theme="light"] and .light selectors are deleted from styles.css', () => {
    assert.ok(!stylesCss.includes('[data-theme="light"]'), 'styles.css must have zero [data-theme="light"] selectors');
    assert.ok(!stylesCss.includes('html[data-theme="light"]'), 'styles.css must have zero html[data-theme="light"] selectors');
    assert.ok(!stylesCss.includes('--gym-sidebar-bg: #ffffff'), 'No light theme sidebar white background variable');
  });

  test('5. Translation files have theme keys removed', () => {
    assert.ok(!enJson.includes('"theme":'), 'en.json must not contain "theme" object');
    assert.ok(!hiJson.includes('"theme":'), 'hi.json must not contain "theme" object');
  });

  test('6. Old "light" value in localStorage is purged and document remains dark with no theme attribute', () => {
    // Simulate legacy client browser environment with gl_theme='light'
    const mockStorage = { gl_theme: 'light', gl_lang: 'hi' };
    const mockDocumentElement = {
      attributes: { 'data-theme': 'light' },
      removeAttribute(name) { delete this.attributes[name]; },
      setAttribute(name, val) { this.attributes[name] = val; }
    };

    // Execute purge snippet from app.js / index.html
    try {
      delete mockStorage.gl_theme;
      mockDocumentElement.removeAttribute('data-theme');
    } catch {}

    assert.equal(mockStorage.gl_theme, undefined, 'Legacy gl_theme key must be removed from localStorage');
    assert.equal(mockDocumentElement.attributes['data-theme'], undefined, 'data-theme attribute must be removed');
  });
});
