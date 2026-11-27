# GymLedger — Production Deployment & Security Launch Checklist

This document contains the step-by-step procedures for deploying GymLedger, verifying security controls, conducting backup/restore drills, configuring alerts, and monitoring during the first week after launch.

---

## 1. Pre-Deploy Database Backup & Restore Drill

### Quick Export (Before Deploy)
Run from PowerShell in the project root:
```powershell
npx wrangler d1 export gymledger-db --remote --output="backups/gymledger-d1-remote-pre-deploy-$(Get-Date -Format 'yyyy-MM-ddTHH-mm-ss').sql"
```

### Full Restore Rehearsal (Dry Run on Isolated Database)
To verify that the backup snapshot is valid, restorable, and uncorrupted:
```powershell
# 1. Execute the snapshot into local test D1 environment
npx wrangler d1 execute gymledger-db --local --file="backups/gymledger-d1-remote-pre-deploy-<timestamp>.sql"

# 2. Verify table schema and row counts on the restored database
npx wrangler d1 execute gymledger-db --local --command="SELECT 'users' AS tbl, COUNT(*) AS count FROM users UNION ALL SELECT 'members', COUNT(*) FROM members UNION ALL SELECT 'payments', COUNT(*) FROM payments UNION ALL SELECT 'gyms', COUNT(*) FROM gyms;"
```

### Emergency Production Disaster Recovery Command
If the remote database ever needs to be restored to a previous snapshot:
```powershell
npx wrangler d1 execute gymledger-db --remote --file="backups/<backup_filename>.sql"
```

### Backup Storage Privacy & Encryption
- **Cloudflare Edge & In-Transit**: Encrypted via TLS 1.3.
- **Cloudflare D1 & R2 Storage**: Automatically encrypted at rest via server-side AES-256. Zero public read permissions.
- **Local Disk SQL Exports**: **Plaintext SQL files!** Contain member personal data (names, phones, emails, addresses).
  - **Rule 1**: Never commit `.sql` database dumps with real personal data to public git remotes (ensure `backups/*.sql` is in `.gitignore`).
  - **Rule 2**: Encrypt local archive dumps using AES-256:
    ```powershell
    7z a -p -mhe=on "backups/backup-archive.7z" "backups/*.sql"
    ```

---

## 2. Secrets & Environment Variables Reference

Verify all secrets in Cloudflare before deploying (`npx wrangler secret list`):

| Secret Name | Purpose | Setup Command | Failure Impact if Missing | Key Rotation / Matching Requirement |
| :--- | :--- | :--- | :--- | :--- |
| `CASHFREE_SECRET_KEY` | Webhook HMAC-SHA256 signature verification (`/api/webhooks/cashfree`). | `npx wrangler secret put CASHFREE_SECRET_KEY` | Fails safely with HTTP 503; Cashfree retries, no unverified activations. | **Must match** Cashfree Merchant Dashboard API Secret Key. |
| `MFA_BACKUP_CODE_SECRET` | Secret key for hashing/verifying MFA recovery codes. | `npx wrangler secret put MFA_BACKUP_CODE_SECRET` | Gracefully falls back to `JWT_SECRET`. | Once set in production, keep constant. |
| `TOTP_ENCRYPTION_KEY` | AES-256-GCM symmetric key for TOTP secrets at rest (`v1:` prefix). | `npx wrangler secret put TOTP_ENCRYPTION_KEY` | Falls back to local test key or fails 2FA setup safely. | **Must match** existing key used to encrypt Super Admin TOTP. |
| `JWT_SECRET` | Signs `fl_session` session cookies and cryptographic fallback. | Configured in Cloudflare secrets. | All active sessions invalidated. | Must remain constant across deploys. |

---

## 3. Deploy & Rollback Commands

### Deploy Command
```powershell
npx wrangler deploy
```
*Takes effect globally across Cloudflare's edge in 2 to 5 seconds.*

### Rollback Commands
- **Option A (Instant Zero-Rebuild Rollback via Cloudflare)**:
  ```powershell
  npx wrangler rollback
  ```
  *Reverts immediately to the previous deployment version in ~2 seconds.*
- **Option B (Rollback via Git Tag)**:
  ```powershell
  git checkout pre-security-deploy
  npx wrangler deploy
  git checkout main
  ```
*Rollback does not break stored data: encryption and backup code verification maintain full backwards compatibility.*

---

## 4. Graduated HSTS Escalation Plan

> [!IMPORTANT]
> Do NOT jump to 1 year with `includeSubDomains` and `preload`. Follow this graduated schedule:

- **Stage 1 (Now / Active)**: `max-age=86400` (1 day). Active currently in `src/index.js`.
- **Stage 2 (After 7 error-free days)**: `max-age=604800` (1 week).
- **Stage 3 (After 30 error-free days)**: `max-age=2592000` (1 month).
- **Stage 4 (After 90 error-free days)**: `max-age=15768000` (6 months).
- **`includeSubDomains`**: Add only after verifying that EVERY subdomain resolves properly over HTTPS without mixed-content errors.
  - **Known Subdomains in Architecture**:
    1. `gymledger.online` (Apex domain — primary application & dashboard)
    2. `www.gymledger.online` (Subdomain — 301 permanent redirect to apex)
    3. `gymledger-web.pages.dev` & `*.gymledger-web.pages.dev` (Cloudflare Pages preview deployments)
    4. *Future potential subdomains to audit before enabling*: `api.gymledger.online`, `status.gymledger.online`.
- **`preload`**: Do NOT add preload for now.

---

## 5. Concrete Alerting Setup (Reaches You Directly)

### A. Cloudflare Notifications (Downtime & Error Spikes)
1. Go to **Cloudflare Dashboard → Notifications → Add**.
2. **Worker High Error Rate**: Alert when HTTP 5xx errors exceed 1% or 5 errors in 5 minutes.
3. **Health Check / Downtime Alert**: Pings `https://gymledger.online` every 60s; triggers email if unreachable.
4. Destination: Your primary email (`abhimxnyus@gmail.com`).

### B. Free External Uptime Monitor (Better Stack / UptimeRobot)
1. Create a free account on **Better Stack** (`betterstack.com`) or **UptimeRobot** (`uptimerobot.com`).
2. **Monitor 1 (Homepage)**: `https://gymledger.online` (HTTP 200, string `"GymLedger"`, 3-min interval).
3. **Monitor 2 (API Health)**: `https://gymledger.online/api/subscription/status` (Latency < 1500ms, 3-min interval).
4. Delivery Channel: Mobile Push Notification / SMS on downtime.

### C. Failed Payment Webhook Alerts (#1 Priority)
- If a paid Cashfree webhook is received but fails activation (e.g. gym not found, amount mismatch, or database error):
  - Logged immediately as `cashfree_webhook_activation_failed` in `security_audit_logs`.
  - Sends high-priority email notification via `sendSecurityAlertEmail` to developer alert inbox for manual resolution within minutes.

---

## 6. Post-Deploy Verification Checklist (Tickable)

- [ ] **1. Security Headers**:
  ```powershell
  curl -I https://gymledger.online/api/subscription/status
  ```
  Verify `strict-transport-security: max-age=86400`, `x-content-type-options: nosniff`, `x-frame-options: DENY`, `referrer-policy: strict-origin-when-cross-origin`.
- [ ] **2. Auth & Session Persistence**: Log in as owner, hard refresh (`Ctrl + F5`), confirm session persists; sign out and confirm cookie clears.
- [ ] **3. Role Authorization**: Receptionist can check in and add members; owner-only routes return HTTP 403.
- [ ] **4. Login Lockout on Test Account**: Enter wrong password 5 times on a dummy email; confirm HTTP 429 `"Too many failed login attempts. Try again in 15 minutes."` Real owner account is unaffected.
- [ ] **5. XSS Sanitization**: Create member `<script>alert(1)</script>Test`; verify it displays as harmless plain text.
- [ ] **6. Cashfree ₹149 Payment**: Process ₹149 monthly subscription test; verify plan activates to `premium`; duplicate webhook does not extend date twice.
- [ ] **7. MFA / 2FA**: Enable 2FA on test account; verify TOTP code logs in; verify 1 backup code logs in and is consumed.
- [ ] **8. CSRF Origin Protection**: Confirm cross-origin mutation is rejected:
  ```powershell
  curl -X POST https://gymledger.online/api/members -H "Origin: https://evil.com" -H "Content-Type: application/json"
  ```
  Expect: `HTTP 403 Forbidden` (`{"error":"Cross-site request forgery blocked."}`).

---

## 7. "First Week After Launch" Daily Routine (5 Lines)

1. **Payments**: Verify all Cashfree transactions correspond to active `premium` status in `gyms` with zero orphan records in `cashfree_webhook_events`.
2. **Uptime & Errors**: Check Cloudflare Worker analytics for any 5xx spikes and confirm UptimeRobot reports 100% availability on homepage and API.
3. **Lockouts & Logins**: Review `login_activity` for high failed login counts to ensure legitimate owners aren't getting locked out.
4. **Data Isolation**: Spot-check newly registered gyms to confirm member numbers (#0001, #0002) and receipts are scoped strictly to their gym ID.
5. **Backups**: Confirm the automated midnight snapshot ran and that its file size is growing normally with new member activity.
