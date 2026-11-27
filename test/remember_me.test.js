import test, { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");

describe("GymLedger — Remember Me on Login Page Suite", () => {
  const appJsPath = path.join(rootDir, "public", "app.js");
  const stylesCssPath = path.join(rootDir, "public", "styles.css");
  const serverJsPath = path.join(rootDir, "src", "index.js");

  const appJs = fs.readFileSync(appJsPath, "utf8");
  const stylesCss = fs.readFileSync(stylesCssPath, "utf8");
  const serverJs = fs.readFileSync(serverJsPath, "utf8");

  it("1. Login page template includes 'Remember me' checkbox with correct IDs and attributes", () => {
    assert.match(appJs, /id="rememberMe"/, "Must contain input with id='rememberMe'");
    assert.match(appJs, /name="rememberMe"/, "Must contain input with name='rememberMe'");
    assert.match(appJs, /class="wm-checkbox-input"/, "Must use wm-checkbox-input class");
    assert.match(appJs, /for="rememberMe"/, "Must have label associated with rememberMe");
    assert.match(appJs, />Remember me<\/span>/, "Must display 'Remember me' label text");
    assert.match(appJs, /wm-auth-options/, "Must be wrapped inside wm-auth-options container");
  });

  it("2. Login page checks and restores remembered login identifier from localStorage", () => {
    assert.match(appJs, /gymledger_remember_login/, "Must store and read gymledger_remember_login from localStorage");
    assert.match(appJs, /gymledger_remember_me/, "Must store and read gymledger_remember_me from localStorage");
    assert.match(appJs, /value="\${esc\(rememberedLogin\)}"/, "Must pre-fill loginIdentifier input with remembered login");
  });

  it("3. Stylesheet includes custom neon/dark checkbox styles and micro-animations", () => {
    assert.match(stylesCss, /\.wm-auth-options\s*\{/, "Must style .wm-auth-options flex container");
    assert.match(stylesCss, /\.wm-remember-label\s*\{/, "Must style .wm-remember-label");
    assert.match(stylesCss, /\.wm-checkbox-box\s*\{/, "Must style .wm-checkbox-box custom checkbox");
    assert.match(stylesCss, /\.wm-checkbox-input:checked\s*\+\s*\.wm-checkbox-box\s*\{/, "Must style checked state");
    assert.match(stylesCss, /#8dfa04/, "Must use GymLedger brand neon green accent");
  });

  it("4. Form submit handler records or clears rememberMe preferences based on user choice", () => {
    assert.match(appJs, /const rememberCheckbox = f\.querySelector\("#rememberMe"\)/, "Submit handler must read #rememberMe checkbox");
    assert.match(appJs, /b\.rememberMe = isRemembered/, "Submit handler must pass rememberMe in request payload");
  });

  it("5. Server /api/auth/login calculates session duration based on rememberMe parameter", () => {
    assert.match(serverJs, /const rememberMe = body\.rememberMe !== undefined/, "Server must inspect body.rememberMe");
    assert.match(serverJs, /const sessionDuration = rememberMe \? SESSION_SECONDS :/, "Server must adjust sessionDuration based on rememberMe");
    assert.match(serverJs, /sessionCookie\(token, sessionDuration/, "Server must set cookie with computed session duration");
  });
});
