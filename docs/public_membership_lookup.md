# GymLedger — Public Membership Status Lookup & Directory Actions Fix

## 1. Overview
This update delivers two key implementations for GymLedger:
1. **Fix for Action Buttons in Member Directory**: Resolved an issue where clicking `Profile`, `Edit`, `Renew`, `Pass`, `Pause`, and `Delete` buttons in the All Members directory table did not respond.
2. **Secure Public Membership Status Lookup**: Implemented a responsive, privacy-preserving "Check Your Membership" portal on the GymLedger homepage enabling members to verify their active validity and expiration date using their permanent Gym Member ID (`ABC-1234`) with secure OTP verification.

---

## 2. Root Cause & Fix for Highlighted Action Buttons

### Root Cause
In [public/app.js](file:///C:/Users/Yur's%20Preet/.gemini/antigravity-ide/scratch/GymLedger/public/app.js), the actions table cell in `memberRows()` was structured as:
```html
<td onclick="event.stopPropagation()">
  <div class="actions">
    <button data-member-profile="...">Profile</button>
    <button data-edit-member="...">Edit</button>
    <button data-renew-member="...">Renew</button>
    <button data-member-card="...">Pass</button>
    <button data-toggle-status="...">Pause</button>
    <button data-delete="members" data-id="...">Delete</button>
  </div>
</td>
```
Because GymLedger uses unified event delegation attached to `document.addEventListener("click", ...)`, the inline `onclick="event.stopPropagation()"` prevented any click on those buttons from ever bubbling to the document listener. Consequently, clicking any of the highlighted buttons resulted in no action.

### Fix
Removed the inline `onclick="event.stopPropagation()"` from the table cell:
```html
<td>
  <div class="actions">
    ...
  </div>
</td>
```
Clicks on action buttons now bubble properly to `document.addEventListener("click", ...)` where `e.target.closest(...)` matches the specific button attribute (`data-edit-member`, `data-renew-member`, `data-delete`, etc.), executing each modal and action reliably. Clicking anywhere else on the row continues to trigger the row's `data-member-profile` view.

---

## 3. Public Membership Status Lookup Architecture

```mermaid
sequenceDiagram
    autonumber
    actor Member as Gym Member
    participant Browser as Homepage UI
    participant Worker as Cloudflare Worker
    participant D1 as Cloudflare D1 Database

    Member->>Browser: Enters Member ID (e.g. ABC-1234)
    Browser->>Worker: POST /api/public/membership-lookup/request { memberCode }
    Note over Worker: Rate-limit IP & Member ID.<br/>Query D1 by member_code.<br/>Resolve gym & member server-side.
    alt OTP Not Configured
        Worker-->>Browser: { ok: true, fallback: true, message: "Contact gym reception..." }
        Browser-->>Member: Display safe privacy fallback notice
    else OTP Delivery Available
        Worker->>Worker: Generate 6-digit random OTP & hash with SHA-256
        Worker->>D1: INSERT INTO membership_lookup_otps (lookup_id, gym_id, member_id, otp_hash, expires_at)
        Worker-->>Browser: { ok: true, lookupId, maskedPhone: "•••••• 1234" }
        Browser-->>Member: Prompt for 6-digit verification code
        Member->>Browser: Enters OTP
        Browser->>Worker: POST /api/public/membership-lookup/verify { lookupId, otp }
        Note over Worker: Check expiry, attempts (≤ 3), replay (used_at).<br/>Verify SHA-256 hash.<br/>Mark used_at = now.
        Worker->>D1: Fetch member status, start_date, end_date, gym name
        Worker-->>Browser: { memberCode, gymName, status, expiryDate, daysRemaining, branding }
        Browser-->>Member: Displays verified white-label status card
    end
```

---

## 4. Security & Privacy Safeguards

1. **Server-Side Tenant Resolution**:
   - The member's gym is resolved exclusively server-side via `SELECT ... FROM members m JOIN gyms g ON g.id = m.gym_id WHERE UPPER(m.member_code) = ? AND g.status = 'active'`.
   - The browser cannot pass a tenant ID to spoof or access data across gyms.
2. **Account Existence Enumeration Defense**:
   - If an invalid or guessed Member ID is submitted, the endpoint returns a neutral status without confirming or denying whether the account exists.
3. **Data Minimization**:
   - Step 1 (lookup request) exposes **zero personal information** (no name, no full phone number, no address, no dates).
   - Step 2 (verified response) exposes **only**:
     - Member ID (`ABC-1234`)
     - Gym Display Name
     - Membership Status (`active`, `expiring_soon`, `expired`, `paused`)
     - Expiry Date (`YYYY-MM-DD`)
     - Days Remaining
   - Member names, full phone numbers, emails, residential addresses, staff notes, and payment histories are never returned.
4. **Short-Lived, Single-Use OTPs & Replay Protection**:
   - OTP sessions expire in **5 minutes** (`expires_at`).
   - Single-use: setting `used_at` prevents replaying an OTP even within the 5-minute window.
   - Attempt limits: maximum 3 incorrect attempts locks the session to prevent brute forcing.
5. **Rate Limiting**:
   - Request IP rate-limited to 20 lookups per minute.
   - Member ID rate-limited to 5 requests per 5 minutes.
   - Verification attempts rate-limited to 20 per minute per IP.
6. **Safe Fallback when OTP Delivery is Unavailable**:
   - If SMS delivery infrastructure is unavailable, returns a respectful fallback directing the member to visit or call their gym reception desk, leaking zero private data.

---

## 5. White-Label Branding Integration

When verification succeeds, the response includes the member's gym context:
- Gym display name (e.g. *Zenith Fitness*, *Iron House*)
- Unique 3-letter gym code prefix
- Theme tokens (`emerald-dark`, accent color `#4ade80`)

The public interface renders a verified Gym Membership Card clearly highlighting their gym's identity and membership status.

---

## 6. Verification & Test Suite

The feature is validated in [test/public_membership_lookup.test.js](file:///C:/Users/Yur's%20Preet/.gemini/antigravity-ide/scratch/GymLedger/test/public_membership_lookup.test.js):

| Test Case | Description | Result |
| :--- | :--- | :---: |
| **Acceptance Test 1** | Valid member ID with OTP verification displays correct expiry date & days remaining | **PASS** |
| **Acceptance Test 2** | Expired membership is clearly marked as `expired` with negative days | **PASS** |
| **Acceptance Test 3** | Invalid or guessed IDs return neutral responses with zero private data | **PASS** |
| **Acceptance Test 4** | 3 incorrect attempts lock session; replaying used OTP is rejected | **PASS** |
| **Acceptance Test 5** | Server-side gym resolution isolates tenants; Gym B member displays Gym B branding | **PASS** |
| **Acceptance Test 6** | Existing member data, payments, and attendance remain completely intact | **PASS** |
| **Acceptance Test 7** | Mobile (< 640px) and desktop responsive layout & input groups | **PASS** |
| **Acceptance Test 8** | Fallback mode when OTP delivery is unavailable reveals zero sensitive info | **PASS** |

**Full local suite status**: **128 / 128 tests passing across all 10 suites**.
