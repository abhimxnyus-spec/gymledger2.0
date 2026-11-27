# GymLedger — 18-Point Web Application Security Verification Matrix

Yeh document GymLedger codebase (`src/index.js`, Cloudflare D1/R2, Edge Runtime) mein implemented sabhi 18 security best practices ki verification status aur architecture ko document karta hai.

---

| # | Rule | Status | Implementation Details in GymLedger |
|---|------|:------:|--------------------------------------|
| **01** | **Login tries limit karo** | ✅ Enforced | 5 consecutive wrong attempts par 15-minute account lockout (`failed_login_attempts`, `lockout_until` in D1 `users` table) + per-IP sliding window throttle (`checkIpLoginLockout`). Successful login clears attempt counter. |
| **02** | **Server side validation** | ✅ Enforced | 64KB strict request body payload cap (`bodyJson()`), sanitized phone numbers (`cleanPhone()`), normalized email addresses, strict parameter length limits (`str()`), and state-checking guards on every endpoint. Client-side checks are UX-only. |
| **03** | **Password hash karo** | ✅ Enforced | Stored using PBKDF2 with 100,000 iterations (Cloudflare Workers Web Crypto `crypto.subtle.deriveBits` maximum cap) and cryptographically secure random 16-byte salt per user (`passwordHash()`). No plaintext passwords stored. |
| **04** | **Generic error messages** | ✅ Enforced | Generic constant-time failure response `"Login ID or password is incorrect."` used across all authentication failures. Password reset returns `"If an account matches that email..."` preventing account enumeration attacks. |
| **05** | **Trusted auth provider** | ✅ Enforced | Dual authentication architecture: Built-in hardened session/PBKDF2 auth for gym staff + Google OAuth 2.0 Integration (`/api/auth/google`) for single-click federated sign-in with Google token verification. |
| **06** | **HTTPS everywhere** | ✅ Enforced | Cloudflare edge SSL/TLS termination, automated 301 Permanent Redirect from `http://` to `https://` (`x-forwarded-proto`), canonical redirect to apex domain, and active `Strict-Transport-Security` (HSTS). |
| **07** | **Secrets frontend mein nahi** | ✅ Enforced | Zero secrets in client-side HTML/JS bundles. Database credentials, Cashfree private keys, Turnstile secrets, and Google OAuth secrets reside solely in Cloudflare environment bindings (`.dev.vars` / Wrangler secrets). `.env` and `.dev.vars` strictly ignored in `.gitignore`. |
| **08** | **SQL injection se bacho** | ✅ Enforced | 100% of Cloudflare D1 queries use parameterized SQL prepared statements via `env.DB.prepare(...).bind(...)`. Zero string concatenation/interpolation in query execution. |
| **09** | **XSS se bacho** | ✅ Enforced | All dynamic strings escaped via `esc()` before rendering (`&`, `<`, `>`, `"`, `'`). External URLs validated with `safeHttpUrl()` preventing `javascript:` and `data:` schemes. Public gym pages bind click events via standard event listeners without inline `onclick`. |
| **10** | **Secure cookies** | ✅ Enforced | Session cookies (`fl_session`) enforce `HttpOnly; Secure; SameSite=Lax` (and `Strict` for super admins) scoped to domain `.gymledger.online`. Tokens are not stored in vulnerable browser `localStorage`. |
| **11** | **CSRF protection** | ✅ Enforced | Server-side origin enforcement via `sameOrigin()`: All state-changing mutation requests (`POST`, `PUT`, `PATCH`, `DELETE`) require `Sec-Fetch-Site: same-origin` or matching `Origin`/`Referer` against whitelisted hosts. Untrusted mutations return HTTP 403. |
| **12** | **Har API pe authorization (IDOR)** | ✅ Enforced | Multi-tenant isolation: Every single query is strictly scoped to `user.gym_id`. Gym A cannot read, edit, or delete Gym B's members, plans, payments, attendance, or receipts. Role whitelist rejects front-desk receptionists from owner endpoints with HTTP 403. |
| **13** | **CORS limit karo** | ✅ Enforced | Strict origin whitelisting: No wildcard `*` in production. Dedicated `OPTIONS` preflight handler validates caller against allowed domains (`gymledger.online`, `*.gymledger-web.pages.dev`, `localhost`), returning explicit `Access-Control-Allow-Origin`, `Access-Control-Allow-Credentials: true`, and `Vary: Origin`. |
| **14** | **Dependencies update** | ✅ Audited | Regular security scans with `npm audit`. Zero high/critical vulnerabilities on runtime server dependencies; all packages kept updated. |
| **15** | **File upload check** | ✅ Enforced | Member photo uploads enforce strict 150 KB limit, magic byte signature sniffing (JPEG, PNG, WebP validation), UUID-based unique filenames, and direct storage in Cloudflare R2 bucket (`gymledger-member-photos`) with execution disabled. |
| **16** | **Security headers** | ✅ Enforced | Comprehensive OWASP headers applied to all responses: `Strict-Transport-Security`, `Content-Security-Policy` (CSP), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `X-DNS-Prefetch-Control: off`, and `X-Permitted-Cross-Domain-Policies: none`. |
| **17** | **Backup rakho** | ✅ Enforced | Automated D1 database backup and verification suite configured via `scripts/d1-backup-restore.cjs` (`npm run db:backup`, `npm run db:verify`, `npm run db:test-recovery`). Daily backups and automated restore testing. |
| **18** | **Admin pe 2FA + alerts** | ✅ Enforced | RFC 6238 TOTP Two-Factor Authentication with AES-256-GCM encrypted secrets at rest (`totp_secret_encrypted`), HMAC-SHA256 hashed single-use recovery codes, 5-attempt 2FA lockout, and real-time security alerts dispatched for account lockouts / brute-force incidents (`logSecurityEvent` + `SECURITY_ALERT_WEBHOOK`). |

---

## Verification Test Commands

```bash
# 1. Run full security hardening verification test suite
npm run test test/security_hardening.test.js

# 2. Dependency vulnerability check
npm audit

# 3. Database backup verification
npm run db:verify
```
