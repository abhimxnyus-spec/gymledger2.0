# Member history lookup and privacy

GymLedger includes an exact-phone-number lookup for prior membership records from other participating gyms.

## Consent rules
- History sharing is disabled by default for all existing and new member records.
- Only enable the checkbox after the member has clearly agreed to share a limited membership history with participating GymLedger gyms.
- A gym owner can turn sharing off at any time; that member record is then excluded from future lookup results.
- Do not use this feature to screen, blacklist, or make decisions about a person without their knowledge. Obtain appropriate consent and provide a privacy notice before collecting or sharing personal information.

## What a searching gym can see
- Member name
- Previous gym name
- Plan name, membership start/end dates, and status
- Total recorded fees (aggregate only)
- Attendance count (aggregate only)

The search does not return the member's phone number, email, notes, itemized payments, or attendance dates. It uses an exact normalized phone match, returns records only from other gyms, logs lookup events without storing the searched number, and limits each signed-in user to 20 lookups per rolling hour.

## Database
Apply `0003_member_history_lookup.sql` to local and remote D1 before deploying this version. Existing records remain private because `share_history` defaults to `0`.
