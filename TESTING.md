# GymLedger — Operations & Reliability Verification Checklist (TESTING.md)

Run this checklist after making changes to verify end-to-end reliability across core gym operations.

---

### Pre-requisites
1. Dev server running: `npx wrangler dev --port 8787`
2. Log in to gym owner workspace (e.g. `owner@ironcore.in` / `IronCore2026!`).

---

### 1. Add Member
- [ ] Go to **All Members** (`/` or click "All Members" in sidebar).
- [ ] Click **+ Add member** button.
- [ ] Verify modal opens with 4-digit Gym Number, name, phone, plan, dates, and initial fee section.
- [ ] Fill required fields (Name, 10-digit phone, plan) and submit.
- [ ] **Expect:** Button enters disabled loading state ("Saving..."), transitions to checkmark ("Member Saved ✓"), closes modal, shows success toast `"Member added successfully."`, and new member appears in table.
- [ ] **Failure Check:** Submit with blank name or invalid phone -> Expect red alert box in modal and error toast (no silent failure).

---

### 2. Edit Member
- [ ] Open member actions dropdown (⋮) on any member row -> Click **Edit**.
- [ ] Update any detail (e.g. notes or street address).
- [ ] Click **Save changes**.
- [ ] **Expect:** Button shows loading spinner, transitions to `"Changes Saved ✓"`, modal closes, success toast `"Member and address updated."` displays, and table reflects new data.
- [ ] **Failure Check:** Clear required name/phone and submit -> Expect visible error alert and toast.

---

### 3. Delete Member
- [ ] Open member actions dropdown (⋮) -> Click **Delete member**.
- [ ] Confirmation prompt appears (`Delete [Name]? This can't be undone.`).
- [ ] Click **OK**.
- [ ] **Expect:** Button displays spinner `"Deleting…"`, disabled state prevents double submit, row is removed, and success toast `"Member deleted successfully."` appears.

---

### 4. Renew Membership
- [ ] Open member actions dropdown (⋮) -> Click **Renew**.
- [ ] Verify modal opens prefilled with member's plan fee, payment method, and current date.
- [ ] Click **Renew membership**.
- [ ] **Expect:** Button displays loading state, transitions to `"Renewed ✓"`, closes modal, shows success toast `"Membership renewed until [Date]..."`, and expiry date advances.
- [ ] **Failure Check:** Disconnect network or test invalid member -> Expect modal error alert and toast.

---

### 5. Pause / Resume Membership
- [ ] Open member actions dropdown (⋮) -> Click **Pause membership** (or **Reactivate**).
- [ ] Confirm alert dialog.
- [ ] **Expect:** Action button displays loading spinner (`"Pausing…"` or `"Activating…"`) and disabled state, status toggles between `paused` and `active`, and success toast `"Member status set to [status]."` is displayed.

---

### 6. Trainers (Add, Edit, Delete)
- [ ] Go to **Trainers** page (`#trainers`).
- [ ] **Add Trainer:** Click **+ Add trainer**. Fill full name and Instagram handle. Click **Save trainer**.
  - *Expect:* Button shows spinner, transitions to `"Trainer Added ✓"`, modal closes, success toast `"Trainer added successfully."` appears, trainer added to list.
- [ ] **Edit Trainer:** Click **Edit** on trainer row. Modify name/specialty. Click **Save changes**.
  - *Expect:* Button transitions to `"Trainer Updated ✓"`, toast `"Trainer updated successfully."` appears.
- [ ] **Delete Trainer:** Click **Delete** on trainer row. Confirm prompt.
  - *Expect:* Button displays `"Deleting…"`, is disabled, removes trainer from list, toast `"Trainer deleted successfully."` appears.

---

### 7. Membership Plans (Add, Edit, Delete)
- [ ] Go to **Plans** page (`#plans`).
- [ ] **Add Plan:** Click **+ Add plan**. Enter Plan Name (e.g. "Quarterly Pro"), Duration (90 days), Price (₹3,000). Click **Save plan**.
  - *Expect:* Button enters loading state, transitions to `"Plan Saved ✓"`, closes modal, toast `"Plan created."` displays.
- [ ] **Edit Plan:** Click **Edit** on plan row. Change price or duration. Click **Save changes**.
  - *Expect:* Button transitions to `"Plan Updated ✓"`, toast `"Plan updated."` displays.
- [ ] **Delete Plan:** Click **Delete** on plan row. Confirm prompt.
  - *Expect:* Button displays `"Deleting…"`, disabled state, row removed, toast `"Record deleted successfully."` displays.

---

### 8. Receptionist Quick Check-In & Modal Check-In
- [ ] Go to **Attendance** page (`#attendance`).
- [ ] In the top check-in box, enter a Member Number (e.g. `0001` or full code `IRO-0001`). Press Enter or click **Check In ↵**.
- [ ] **Expect:** Check In button displays loading state and checkmark `"Checked In ✓"`, today's check-in counter increments, banner displays member name with green checkmark, toast `"Check-in recorded for [Name]!"` appears.
- [ ] **Duplicate / Error Check:** Submit the same member again -> Banner displays already checked in notice with visible error toast.
- [ ] **Modal Check-In:** Click **+ Record attendance** -> Select member -> Click **Record attendance** -> Expect `"Recorded ✓"`, modal closes, toast `"Attendance recorded."`.

---

### 9. Check-Out & Live Gym Presence
- [ ] While a member is currently checked in, enter their Gym Number in the Attendance box and click **Check Out ↗**.
- [ ] **Expect:** Button disables with `"Checking Out…"`, currently inside count decreases, banner shows check-out timestamp, and toast `"Check-out recorded for [Name]!"` displays.
- [ ] Alternatively, click **Check Out ↗** directly on the active check-in row in the attendance table.

---

### 10. Record Payment
- [ ] Go to **Payments** page (`#payments`) or click **+ Record payment** in header.
- [ ] Select Member, Amount (₹), Method (UPI / Cash / Bank Transfer), and Date.
- [ ] Click **Save payment**.
- [ ] **Expect:** Button enters loading state, transitions to `"Recorded ✓"`, closes modal, shows success toast `"Payment recorded."`, and payment row appears in monthly ledger.
- [ ] **Duplicate Protection:** Submit identical payment immediately -> Warning displays `"Duplicate payment warning..."` with explicit "Confirm & Proceed Anyway" button.

---

### 11. Trial Customer to Member Conversion
- [ ] Go to **Trials** page (`#trials`).
- [ ] Find an eligible trial visitor and click **Convert to Member →**.
- [ ] Modal opens prefilling visitor's name, phone, and trial reference ID. Select a plan and fee amount.
- [ ] Click **Complete Conversion & Activate Membership →**.
- [ ] **Expect:** Button transitions to `"Converted ✓"`, closes modal, shows success toast `"Successfully converted! Permanent Member ID: [Code] · [Name]"`, and updates trial status to Converted.

---

### 12. Global Error Boundary Screen
- [ ] If any JavaScript exception occurs or state fails to render:
- [ ] **Expect:** Clean centered card displays:
  - ⚠️ Icon
  - Heading: `"Something went wrong, try again"`
  - Subtitle: `"We encountered an unexpected display issue. Your gym records are safe on the server."`
  - Two working action buttons: **Try Again ↻** and **Go to Dashboard**.
  - No blank white or dark screen.
