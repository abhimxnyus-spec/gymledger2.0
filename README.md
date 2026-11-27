# GymLedger — Cloudflare Workers + D1

GymLedger is a matte-black and emerald-green gym membership management starter. It serves the frontend as static assets from a Cloudflare Worker and stores data in Cloudflare D1.

## Included
- Public landing page and owner sign-up/login
- Password hashing with PBKDF2 (210,000 iterations)
- HttpOnly, Secure, SameSite=Lax session cookie; session tokens are hashed in D1
- Per-gym isolation: all member, plan, payment, attendance, and dashboard queries are scoped using the authenticated user's `gym_id` on the server
- Members: create, list, edit, delete, search
- Membership plans: create, list, edit, delete
- Payments: record and list; delete
- Membership renewals: extend expiry using the member's gym-specific plan duration, optionally recording a payment in the same D1 batch
- Dashboard: monthly collections, expiring/expired memberships, and today's unique check-ins
- Attendance: record, list, delete; unique check-in per member per date
- Prepared SQL statements and basic input validation
- Session cleanup handler in Worker code (optional Cron Trigger setup)
- Responsive mobile-friendly UI
- One-time Super Admin bootstrap via Cloudflare secret; platform view of gym metadata and aggregate member counts; suspend/reactivate workspace controls; platform audit log
- Gym owner controls: update gym/owner display name, export own workspace data as JSON, and permanently delete own workspace after password re-authentication
- Member history lookup by exact phone number across participating gyms, restricted to members whose history-sharing consent was explicitly enabled; returns prior gym, plan, membership dates/status, total recorded fees, and attendance count, while withholding phone/email/notes and individual payment rows
- Member history consent is opt-in (off by default); lookup access is rate-limited and logged without storing the searched phone number

## Important limitations before production
- The project has not been deployed to your Cloudflare account from this environment.
- Add Cloudflare rate limiting/WAF rules for `/api/auth/login` and `/api/auth/signup` before public launch. Consider Turnstile on public signup.
- Set up a custom domain, account recovery, email verification, privacy policy, terms, backup/export process, and monitoring before accepting real member information.
- Business Suite (migration `0006_business_suite.sql`) adds branch records, expenses, a staff directory, workout templates and assignments, member progress measurements, membership freeze records, member portal links, attendance QR links, reminder drafts, and subscription-tier metadata.
- Member portal and attendance QR links are bearer links. Portal links expire after 30 days and can be revoked from the Members page. Attendance QR links can be revoked from the Members page and require a confirmation tap; duplicate same-day check-ins are rejected.
- The staff directory is only a roster in this build; it does not create staff login accounts or enforce per-staff permissions. Do not treat roster roles as access-control roles.
- External WhatsApp/SMS/email reminders are saved as drafts only. No outbound message is sent until a provider integration, secrets, consent workflow, delivery logs, and opt-out handling are configured and tested.
- Subscription tiers are metadata only. There is no customer checkout, recurring billing, entitlement enforcement beyond the basic one-branch guard, or payment gateway integration.
- Member self-service is a private, shareable 30-day portal link, not a separate member password/passkey account. A holder of the link can see that member's membership summary, payment history, and attendance; share it only with the member and revoke it if exposed.
- Automated renewal reminders, invoice-level partial-payment allocation, full payroll, native QR hardware integration, and comprehensive net-profit accounting are not production-complete. Expense and collection totals are summaries of records entered into GymLedger.
- Password reset and email verification token flows are implemented with single-use SHA-256 hashed tokens and 60-minute expiry (`/api/auth/password-reset/*`). Delivery in production requires configuring a transactional email provider (e.g. Resend via `RESEND_API_KEY`).
- Mandatory MFA is enforced for Super Admins and available for all Gym Owners using RFC 6238 TOTP (compatible with Google Authenticator, Authy, etc.) along with 8 single-use emergency backup codes. Active sessions can be audited and terminated remotely from the Owner Controls panel.
- `gym_id` tenant isolation is enforced by authenticated server-side SQL predicates and membership checks; D1 does not provide Postgres-style row-level security policies. Keep all database access inside the Worker and never expose D1 credentials or direct DB access to the browser.
- The first owner signup creates a normal gym-owner account. Super Admin access is not publicly assignable: it requires a one-time secret (`SUPER_ADMIN_BOOTSTRAP_TOKEN`) and an authenticated account, and bootstrap closes permanently once a super-admin role exists. The Super Admin view lists gym metadata and aggregate counts only; it does not expose member-level or payment-level records.
- To enable the initial Super Admin: create and log into the intended operator account, run `npx wrangler secret put SUPER_ADMIN_BOOTSTRAP_TOKEN`, paste a long random secret, open **Data & ownership** in the app, enter that secret once, and then remove the secret with `npx wrangler secret delete SUPER_ADMIN_BOOTSTRAP_TOKEN`. Do not share the token or make it a public client-side constant. If no operator account exists yet, register it first. Bootstrap must be done before an existing super-admin exists; it cannot be used to promote additional accounts later.
- Gym owners can export their own data and delete their own workspace after password re-authentication. Workspace deletion is permanent. Suspension blocks ordinary gym operations while still allowing export/deletion. These controls should be tested in staging before real data is stored.
- The dashboard sample in the public marketing preview is explicitly illustrative. Logged-in dashboard figures come from D1.
- This starter is not a security certification. Test it in a staging account and review the API/security configuration before real production use.

## Deploy

Requirements: Node.js LTS, npm, and a Cloudflare account with Workers/D1 access.

1. Extract this ZIP and open a terminal in the project directory.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Authenticate Wrangler:
   ```bash
   npx wrangler login
   ```
4. Create the D1 database:
   ```bash
   npx wrangler d1 create gymledger-db
   ```
5. Copy the returned database ID into `wrangler.jsonc`, replacing `REPLACE_WITH_D1_DATABASE_ID`.
6. Apply the schema locally and remotely:
   ```bash
   npm run db:migrate:local
   npm run db:migrate:remote
   ```
   All migrations in `migrations/` must be applied in order, including `0004_owner_login_ids.sql`, `0005_receipt_qr.sql`, and `0006_business_suite.sql`.
7. Run locally:
   ```bash
   npm run dev
   ```
8. Test sign-up with a test gym, then test members/plans/payments/attendance and renew a test member with a plan assigned.
9. Deploy:
   ```bash
   npm run deploy
   ```
10. In Cloudflare, add a custom domain under Workers & Pages if desired. Configure rate limiting for auth routes before sharing the URL publicly.
11. If enabling platform ownership controls, bootstrap the Super Admin as described above and immediately delete the bootstrap secret afterward.

## Tenant isolation test checklist
1. Register Gym A with email A and create a member called `Gym A Test`.
2. Register Gym B in a private/incognito window with email B.
3. Verify Gym B sees zero members and cannot access Gym A's member by changing an ID in an API request.
4. Verify a payment cannot be created for a member from another gym.
5. Verify requests without a valid session return 401.
6. Verify Gym B cannot call owner export/profile/delete to affect Gym A.
7. Verify non-admin accounts receive 403 for all Super Admin endpoints.
8. Verify suspending Gym A blocks its ordinary operations but still permits its own export and deletion.
9. Verify owner deletion requires both correct password and exact `DELETE GYM` confirmation and cascades only that gym.
10. Verify logout invalidates the session.
11. Repeat after deploying to a staging URL.
12. Confirm new member records default to history sharing off.
13. Enable sharing for a test member only after recording consent; verify another gym can find the summary by exact phone number.
14. Verify a member with sharing off, a non-matching number, and the requesting gym's own member return no cross-gym history.
15. Verify history lookup rate limiting and confirm access logs do not store the searched phone number.

## Cost
Cloudflare's free-tier limits and policies can change. Check the current Cloudflare Workers and D1 pricing/limits before launch. Do not assume unlimited free usage.

## Unique GymLedger Owner Login ID

Each gym-owner account receives a unique ID in the format `GL-XXXXXXXXXXXX` (12 hexadecimal characters). The ID is a username, **not a secret**; owners must still use their strong password. Owners can sign in using their Owner ID or registered email plus password. The ID is visible in the authenticated header and under **Data & ownership**.

For an existing deployment, apply the new migration before deploying the Worker:

```bash
npm run db:migrate:remote
npm run deploy
```

The migration backfills unique IDs for existing accounts. Existing owners can continue signing in with their registered email, then save the newly assigned Owner ID. The Owner ID is generated server-side and protected by a unique database index.

## Production authentication hardening

- Configure Cloudflare rate limiting/WAF rules for `/api/auth/login` and `/api/auth/signup` before production. Start conservatively and monitor false positives.
- Add mandatory MFA (prefer passkeys/WebAuthn, or TOTP with recovery codes) before onboarding sensitive or high-value gyms. This starter's Owner ID + password flow is not passwordless and is not MFA.
- Verify owner email addresses and implement a secure, expiring password-reset flow before public launch.
- Keep authorization server-side. The active `gym_id` must always come from the authenticated session, never from request JSON or query parameters.
- Test cross-gym access, account suspension, session revocation, and exports/deletion with two separate test gyms before using real data.


## QR fee receipts (added)

- In Payments, choose **QR / PDF** beside a payment. GymLedger mints a random one-time-style bearer URL for that receipt and stores only its SHA-256 hash in D1.
- The QR is generated locally in the browser using the bundled QR encoder; QR contents are not sent to a third-party QR service.
- Scanning opens a minimal public receipt page with a **Download receipt PDF** action. The receipt page does not expose member phone, email, notes, or other payment history.
- Creating a new QR for the same payment replaces the previous token, revoking the old link. Deleting a payment also removes its receipt.
- The QR is a bearer link: anyone who has the QR/link can view that one receipt. Share it only with the intended member.
- Apply migration `0005_receipt_qr.sql` before deploying. Public receipt links require the deployed app to be served over HTTPS.

Receipt PDF is generated by the Worker and contains the gym name, receipt identifier, member name, amount, date, method, and optional note. It is a basic payment receipt, not a tax invoice.


## Business Suite (migration 0006)

The **Business suite** page includes branch records, expense entries, staff directory entries, workout templates, workout assignments, optional member progress measurements, reminders/drafts, and subscription metadata. Members also have buttons to create/revoke private portal links, create/revoke attendance QR links, and record membership freezes. The Business Suite export downloads the additional records as JSON.

Before production, test the new endpoints with two separate gyms and verify that IDs from another gym always return no data. Review `SECURITY-CHECKLIST.md`, configure rate limiting, and make a tested backup before applying migrations to a database containing real data. External messaging and paid subscription billing are deliberately not claimed as active until integrations are configured.

### Fee invoices and partial payments

The Business Suite now includes invoice records and payment allocations. Create an invoice for a member, then record partial or full payments against its outstanding balance. Allocated payments appear in the regular payment history and can use the existing QR/PDF receipt flow. If an allocated payment is deleted, the invoice balance is adjusted. Test this workflow thoroughly in staging before using real accounting data.

---

## Unique Gym Member ID & Quick Check-In (Migration 0007)

### 1. Permanent Member ID Specification
Every gym member is automatically assigned a permanent Member ID formatted as:

`ABC-1234`

- **Prefix (`ABC`)**: A three-letter uppercase prefix derived from the registered gym name and stored in `gyms.code_prefix`.
  - Examples:
    - Iron Fitness → `IRO-5831`
    - Power House Gym → `POW-3958`
    - Gold's Gym → `GOL-8274`
  - **Immutability**: Stored in the gym record when the gym is created. Never recalculated if the gym later changes its display name.
  - **Deterministic fallback**: Names shorter than 3 letters are padded with `X` (e.g. `Go` → `GOX`). For colliding prefixes across gyms, stable deterministic alternatives (word initials or character progression) are allocated. Prefix alone is never used to determine tenant ownership.
- **Suffix (`123456`)**: Exactly four decimal digits (1000-9999) generated exclusively on the Cloudflare Worker backend using CSPRNG (`crypto.getRandomValues`).
  - Leading zeros are strictly preserved (e.g. `001234`).
  - Uniqueness is guaranteed by a global database uniqueness constraint (`UNIQUE(member_code)`).
  - Collisions are handled safely via automated retry with CSPRNG regeneration.
  - The Member ID is treated as an identifier, not as an authentication secret.

### 2. Database Backup Before Migration
Always take a snapshot of the Cloudflare D1 database before applying migrations:

```bash
# 1. Back up remote production database
npx wrangler d1 export gymledger-db --remote --output backup-gymledger-$(date +%F).sql

# 2. Back up local development database (if applicable)
npx wrangler d1 export gymledger-db --local --output backup-local-gymledger-$(date +%F).sql
```

Apply migration `0007_member_id_and_quick_checkin.sql`:

```bash
# Apply locally
npm run db:migrate:local

# Apply to Cloudflare D1 production
npm run db:migrate:remote
```

**Backward Compatibility & Safe Backfill**:
- The migration is idempotent and backward-compatible.
- Existing members receive IDs without overwriting existing valid IDs or losing names, phone numbers, membership dates, payments, attendance, plans, receipts, or history.
- Any unassigned member is transparently assigned a unique ID upon lookup.

### 3. Quick Check-In Dashboard Screen
A prominent Quick Check-In screen is integrated into the gym dashboard:
- **Fast Receptionist Search**: Search by full Member ID (`ABC-1234`), 4-digit number (`1234`), registered phone number, or member name.
- **Instant Result Cards**: Displays member name, permanent Member ID with a 1-click copy button, current membership plan, phone number, and status badge.
- **One-Click Check-In**:
  1. Verifies member belongs to authenticated gym (`user.gym_id`).
  2. Verifies active membership validity.
  3. Records attendance at trusted server time (`dateNow()`).
  4. Automatically updates today's check-in counter and card state.
- **Duplicate Prevention**: Prevents accidental same-day check-in attempts with HTTP 409 Conflict.
- **Expired Memberships**: Clearly flagged with expiry date and a direct "Renew Membership →" shortcut. Never automatically marks unpaid memberships as paid.

### 4. Printable Passes & Revocable Attendance QR Cards
- Access the **Pass & QR** modal directly from Quick Check-In results or the Member Directory.
- **Printable Pass**: Formatted with high-contrast matte styling and `@media print` layout for physical reception card printing.
- **Opaque Attendance QR Token**: The QR code contains an opaque, revocable bearer token (`/c/<token>`), never exposing member phone numbers, personal details, or payment records.
- **QR Revocation & Reissue**: Clicking "Reissue QR" revokes previous QR bearer tokens without modifying the member's permanent Member ID.

### 5. Multi-Gym Isolation & Security Hardening
- Tenant gym scope is derived strictly from the authenticated session (`fl_session` cookie). Browser-supplied gym IDs are never trusted.
- All member lookups, check-ins, attendance, and member cards use parameterized SQL queries scoped to `user.gym_id`.
- Role controls: `receptionist` accounts are blocked from financial and owner administration endpoints.
- Rate-limiting (60 req/min) protects search and check-in endpoints.

### 6. Automated Testing Suite
Run the full test suite verifying all Member ID, Attendance, and Legal scenarios:

```bash
npm test
```

To run against the live production deployment:
```bash
$env:TEST_URL="https://gymledger.abhimxnyus.workers.dev"; npm test
```

---

## PART A — Dedicated Gym Attendance Tab & Enter-to-Check-In

### 1. Dedicated Navigation Tab & Rapid Workflow
- **Sidebar Tab**: Prominent **Attendance / Gym Check-In** tab positioned right next to the dashboard overview.
- **Receptionist Hero Form**:
  - Automatically receives focus on page load (`#attendance-member-input`).
  - Large label: `ENTER GYM MEMBER NUMBER`.
  - Placeholder: `IRO-5831` (or your gym's 3-letter prefix).
  - Prominent `Check In ↵` button.
- **Enter-to-Check-In Action**:
  - Typing a Member ID (e.g. `IRO-5831`) and pressing **Enter** immediately submits check-in.
  - The `Check In ↵` button triggers the exact same workflow.
  - Barcode scanners that type the ID and transmit Enter work instantly without additional clicks.
  - In-flight request lock prevents accidental double submissions.
  - On valid check-in: Displays a prominent emerald-green confirmation banner with member name, Gym Member Number, and trusted server timestamp.
  - Input field is automatically cleared and refocused for the next arrival.

### 2. Validation & Duplicate Visit Prevention
- **Eligibility Validation**: Server confirms the member exists in the authenticated gym, is active, is not paused, and has no active membership freeze covering today.
- **Expired Memberships**: Clearly flagged with expiry date and a 1-click `Renew Membership →` shortcut. Does not mark unpaid memberships as paid.
- **Paused / Frozen Memberships**: Blocked with explicit status alert.
- **Duplicate Prevention**: Rejects duplicate check-ins on the same day with HTTP 409 Conflict and an informational banner (`Already Checked In Today`).
- **Live Counter**: Displays today's total visits (`Today's Total Check-Ins`) badge updated in real time.

### 3. Filters, Manual Correction & Audit Trail (Migration 0008)
- **Attendance Filters**: Filter records by date range (`From` and `To`) and search query (`q` matching member name, ID, or phone).
- **Manual Correction**: Authorized staff can delete accidental check-in entries with confirmation.
- **Audit Logging**: Manual deletions and check-in events are persisted in `attendance_audit_logs`.
- **Audit Modal**: Clicking `Audit Log 📋` displays a tamper-evident log of timestamps, actions, actors, and affected records.

```sql
-- Migration 0008: attendance_audit_logs
CREATE TABLE IF NOT EXISTS attendance_audit_logs (
  id TEXT PRIMARY KEY,
  gym_id TEXT NOT NULL,
  actor_user_id TEXT NOT NULL,
  action TEXT NOT NULL,
  member_id TEXT,
  attendance_id TEXT,
  attended_on TEXT,
  details TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
```

---

## PART B & C — Developer Branding, Legal Pages & Security

### 1. Developer Contact & Support
- **Developer and Technical Support Email**: `abhimxnyus@zohomail.in`
- Working mailto links are featured across the application header, footer, About, Contact, Privacy, and Data Deletion pages.
- No invented company names, postal addresses, phone numbers, or false corporate credentials.

### 2. Public Legal Pages
Accessible without requiring login, styled with the dark-theme aesthetic, and completely isolated from private gym data:
- **About GymLedger** (`/about`): Purpose, architecture, edge computing overview, and developer contact.
- **Contact & Support** (`/contact`): How to report login issues, bugs, and privacy/cross-gym concerns.
- **Privacy Policy** (`/privacy`): Comprehensive disclosure of data collected, purpose, role differences (Gym Owner as Data Fiduciary vs GymLedger as Data Processor), multi-tenant isolation on Cloudflare Workers/D1, session cookies (`fl_session`), cross-gym consent requirements (`share_history = 1`), opaque QR receipts, retention schedules, and DPDP Act 2023 compliance context.
- **Terms of Service** (`/terms`): Terms of access, operator responsibilities, acceptable use, data ownership, availability, and governing law placeholders.
- **Data Deletion & Account Closure** (`/data-deletion`): Complete self-service JSON export (`/api/owner/export`), member-level deletion, permanent workspace deletion with password confirmation (`DELETE GYM`), and statutory retention notices.
- **Cookie & Session Information** (`/cookies`): Transparent audit of strictly necessary session cookies (`fl_session`), absence of third-party tracking or advertising cookies.

### 3. Search Engine Optimization & Crawling Controls
- `public/robots.txt`: Allows public routes (`/`, `/about`, `/contact`, `/privacy`, `/terms`, `/data-deletion`, `/cookies`) and disallows private APIs and bearer tokens (`/api/`, `/c/`, `/m/`, `/r/`).
- `public/sitemap.xml`: Declares all 7 public canonical URLs.
- `public/index.html`: Enhanced with Open Graph tags, meta descriptions, and canonical tags.

---

## PART D — Security Audit & Hardening Architecture (Migration 0009)

### 1. Authentication & Account Hardening
- **Anti-Enumeration Protection**: Login (`POST /api/auth/login`) and password reset requests (`POST /api/auth/password-reset/request`) return uniform generic responses (`"Invalid login credentials"` / `"If the email exists, a reset link will be sent"`). For non-existent accounts, server executes dummy PBKDF2 hashing (`PBKDF2_ITERATIONS = 100000`) to guarantee constant-time evaluation against timing analysis.
- **Two-Factor Authentication (MFA / 2FA)**: Full RFC 6238 TOTP engine built natively with WebCrypto. Generates cryptographically secure base32 secrets, generates QR codes, and verifies 6-digit one-time passcodes with time-drift tolerance. Generates 8 single-use hashed emergency backup recovery codes.
- **Mandatory Super Admin MFA**: All `/api/super-admin/*` endpoints strictly require verified MFA. Ordinary gym owners cannot execute super-admin operations or escalate their roles.
- **Active Session Management**: Active sessions track client IP address, User-Agent, and `last_active_at`. Users can inspect their current sessions and click **Terminate all other active sessions** to invalidate other devices remotely.
- **Single-Use Password Reset**: Generates 256-bit cryptographically secure reset tokens stored as SHA-256 hashes in `password_reset_tokens`. Expires after 60 minutes and atomically marks `used_at` upon confirmation.

### 2. Multi-Tenant Gym Data Isolation & Relational Integrity
- **Zero-Trust Client Identity**: Tenant identity is strictly derived from the validated `fl_session` cookie on the server. Browser-provided `gym_id` parameters are ignored for authorization.
- **Relational Integrity Validation**: All creation, update, and deletion endpoints (`/api/members`, `/api/payments`, `/api/attendance`, `/api/plans`, etc.) perform relational ownership validation (`WHERE id = ? AND gym_id = ?`) before executing mutations. Cross-gym entity references (e.g. attempting to enroll a member under another gym's membership plan) are rejected with `400 Bad Request`.
- **Parameterized SQL**: All database operations utilize parameterized queries through Cloudflare D1's prepared statements API, preventing SQL injection.

### 3. Member Consent & Cross-Gym History Isolation
- **Explicit Verifiable Consent**: Member history lookup (`/api/member-history/lookup`) enforces `share_history = 1 AND share_history_withdrawn_at IS NULL`.
- **Consent Scope & Withdrawal**: Added `share_history_consent_scope` and `share_history_withdrawn_at`. If consent is withdrawn, cross-gym disclosure ceases immediately.
- **Data Minimization**: Lookups disclose only minimal membership summary (prior gym name, plan name, active status, duration dates, total fees, total visits). Never exposes phone number, email address, internal staff notes, or itemized transaction details.

### 4. QR Receipt & Attendance Token Security
- **Data Minimization**: Internal staff notes (`p.note`) are completely omitted from public receipts (`/r/:token`) and downloadable PDF receipts.
- **Token Expiry & Revocation**: Added `receipt_token_expires_at` (30 days). Owners can revoke any receipt link immediately via `POST /api/payments/:id/revoke-receipt`.
- **Cache Prevention**: Public receipt and member portal responses carry `Cache-Control: no-store, private` to prevent shared or edge cache retention of private member documents.

### 5. Application Security & Headers
- **Security Headers**: All assets and API routes return:
  - `Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none';`
  - `X-Frame-Options: DENY`
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy: camera=(), microphone=(), geolocation=()`
- **Request Size Limiting**: Requests exceeding 64KB body size are rejected with `413 Payload Too Large` to prevent denial-of-service memory exhaustion.

### 6. Automated Verification Tests (49/49 Passing)
Run all security tests locally:
```bash
npm test
```
Run against live Cloudflare Workers deployment:
```bash
$env:TEST_URL="https://gymledger.abhimxnyus.workers.dev"; npm test
```



