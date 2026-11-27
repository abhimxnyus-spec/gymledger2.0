# GymLedger — TV Display QR Self Check-in Setup Guide

This guide walks gym owners through setting up the **QR Self Check-in via TV Display** in their gym without requiring a PC or laptop at the front desk.

---

## 📺 How It Works

1. **Android TV Screen**: Opens your unique, secret TV display link (`/tv/checkin?key=...`).
   - Displays a large, auto-refreshing QR code (refreshes every 30, 60, or 120 seconds).
   - Shows live gym clock, gym name, and today's latest check-in list.
   - When a member checks in, the TV chimes and displays **"Welcome, [Name]! ✅"** with membership status for 3.5 seconds.
   - **Zero typing needed on the TV.**
2. **Member Phone**:
   - Member scans the TV QR with their phone camera or Google Lens.
   - Opens `https://gymledger.online/checkin?t=...`.
   - Member enters their Member ID (and last 4 digits of phone number, depending on gym settings).
   - If "Remember me on this phone" is enabled, subsequent visits allow **1-tap check-in**.

---

## ⚙️ Step 1: Enable TV Mode in Settings

1. Log in to GymLedger as the Gym Owner.
2. Go to **Settings** -> **QR Self Check-in (TV Mode)**.
3. Toggle **"Enable QR Self Check-in (TV Mode)"** to **ON**.
4. Configure your preferences:
   - **Verification Method**:
     - *Member ID + Last 4 digits of phone* (Recommended for high security)
     - *Member ID only*
     - *Phone number only*
   - **QR Token Expiry**: 30s, 60s (default), or 120s.
   - **Allow check-in once per day**: Enabled by default (prevents duplicate scans).
   - **Remember member on phone**: Enabled by default (saves an encrypted HMAC token for 1-tap check-in).
5. Click **"Save Settings"**.
6. Click **"Copy TV Link"** to copy your unique display URL.

> 🔒 **Security Notice:** The TV link contains a secret key unique to your gym. If this link is ever exposed or compromised, click **"Regenerate Secret Key"** to revoke access and generate a fresh URL.

---

## 🖥️ Step 2: Setting Up the Android TV

### Option A: Fully Kiosk Browser (Recommended for 24/7 Gyms)
If you want the TV to turn on and immediately launch your check-in display:

1. Install **Fully Kiosk Browser** on your Android TV from Google Play Store or APK sideload.
2. Open Fully Kiosk settings:
   - **Start URL**: Paste your secret TV link (`https://gymledger.online/tv/checkin?key=YOUR_SECRET_KEY`).
   - **Web Zoom**: Set to `100%` or adjust to fit your TV screen dimensions.
   - **Screen Off Timer**: Set to **Never / Keep Screen On**.
   - **Auto Restart on Crash / Boot**: Turn **ON**.
   - **Fullscreen Mode**: Turn **ON**.
3. Now whenever the TV powers on, the GymLedger check-in board is live.

### Option B: Built-in TV Browser (Android TV Chrome / JioPages / Silk)
1. Open the web browser on your Android TV.
2. Type or paste your secret TV link.
3. Press **Fullscreen** (or F11 if using a keyboard).
4. Bookmark the URL for quick access.
5. In your Android TV's system settings under *Display / Device Preferences*:
   - Set **Screen Saver** / **Sleep Mode** to **Never** (or maximum idle duration) so the screen stays active during gym hours.

---

## 📱 Step 3: Member Check-In Experience

1. Member walks in and scans the TV QR code with their phone.
2. On their mobile browser:
   - Enters their Member Number (e.g. `0015` or `GYM-0015`) and last 4 phone digits (e.g. `9823`).
   - Taps **"Confirm Check-in"**.
3. **Instant Feedback**:
   - Phone screen flashes green: **"Check-in Successful! Welcome, John Doe"**.
   - TV screen flashes green: **"Welcome John Doe ✅"** and adds John to today's check-in board.
4. If "Remember me" was selected:
   - Next time the member scans, they simply tap **"1-Tap Check In as John Doe"** without retyping!

---

## 🛡️ Built-in Security Safeguards

- **Multi-Tenant Isolation**: Only members registered to your gym can check in on your TV.
- **Dynamic Single-Use Tokens**: Every QR code expires in 30-120 seconds. Old screenshots cannot be reused.
- **Brute-Force Lockout**: 5 consecutive incorrect verification attempts automatically lock out the device for 15 minutes.
- **Rate Limiting**: Protects against automated request spamming.
- **Auto Reconnect**: If gym Wi-Fi drops temporarily, the TV automatically reconnects and resumes polling once internet is restored.
