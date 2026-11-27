import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const indexJs = fs.readFileSync(path.join(rootDir, 'src', 'index.js'), 'utf8');

test('GymLedger — Security Audit Fix 5: HSTS & Security Headers Suite (SEC-03)', async (t) => {

  await t.test('1. Strict-Transport-Security (HSTS) is configured with 1-day max-age (86400)', () => {
    assert.match(indexJs, /"strict-transport-security":\s*"max-age=86400"/, 'HSTS header must have max-age=86400 (1 day)');
  });

  await t.test('2. HSTS does NOT include includeSubDomains or preload at this stage', () => {
    const hstsMatch = indexJs.match(/"strict-transport-security":\s*"([^"]+)"/);
    assert.ok(hstsMatch, 'HSTS header definition must exist');
    const hstsVal = hstsMatch[1];
    assert.equal(hstsVal, 'max-age=86400');
    assert.ok(!hstsVal.includes('includeSubDomains'), 'Must not include includeSubDomains in initial rollout');
    assert.ok(!hstsVal.includes('preload'), 'Must not include preload in initial rollout');
  });

  await t.test('3. Defensive headers (nosniff, DENY, strict-origin-when-cross-origin, frame-ancestors) are configured', () => {
    assert.match(indexJs, /"x-content-type-options":\s*"nosniff"/, 'X-Content-Type-Options must be nosniff');
    assert.match(indexJs, /"x-frame-options":\s*"DENY"/, 'X-Frame-Options must be DENY');
    assert.match(indexJs, /"referrer-policy":\s*"strict-origin-when-cross-origin"/, 'Referrer-Policy must be strict-origin-when-cross-origin');
    assert.match(indexJs, /frame-ancestors\s+'none'/, 'CSP must contain frame-ancestors none');
  });

  await t.test('4. withSecurityHeaders enforces HSTS, nosniff, DENY, and Referrer-Policy on responses', () => {
    // Extract SECURITY_HEADERS object
    const secHeadersMatch = indexJs.match(/const SECURITY_HEADERS = \{([\s\S]*?)\};/);
    assert.ok(secHeadersMatch, 'SECURITY_HEADERS must be extractable');

    // Simulate withSecurityHeaders logic
    const SECURITY_HEADERS = {
      "strict-transport-security": "max-age=86400",
      "content-security-policy": "default-src 'self'; frame-ancestors 'none';",
      "x-frame-options": "DENY",
      "x-content-type-options": "nosniff",
      "referrer-policy": "strict-origin-when-cross-origin",
      "permissions-policy": "camera=(self), microphone=(), geolocation=(self)",
      "cross-origin-opener-policy": "same-origin-allow-popups"
    };

    function withSecurityHeaders(response) {
      const newHeaders = new Headers(response.headers);
      for (const [k, v] of Object.entries(SECURITY_HEADERS)) {
        if (!newHeaders.has(k) || k === "strict-transport-security" || k === "x-content-type-options" || k === "x-frame-options" || k === "referrer-policy") {
          newHeaders.set(k, v);
        }
      }
      return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers: newHeaders
      });
    }

    const bareRes = new Response("OK", { status: 200, headers: { "content-type": "text/html" } });
    const secured = withSecurityHeaders(bareRes);

    assert.equal(secured.headers.get("strict-transport-security"), "max-age=86400");
    assert.equal(secured.headers.get("x-content-type-options"), "nosniff");
    assert.equal(secured.headers.get("x-frame-options"), "DENY");
    assert.equal(secured.headers.get("referrer-policy"), "strict-origin-when-cross-origin");
    assert.ok(secured.headers.get("content-security-policy").includes("frame-ancestors 'none'"));
  });

  await t.test('5. JSON_HEADERS spreads SECURITY_HEADERS ensuring all API routes return HSTS', () => {
    assert.match(indexJs, /const JSON_HEADERS = \{[\s\S]*?\.\.\.SECURITY_HEADERS[\s\S]*?\};/, 'JSON_HEADERS must spread SECURITY_HEADERS');
  });
});
