# GymLedger Cloudflare D1 Backup, Verification & Recovery Guide

## Overview

GymLedger runs on **Cloudflare Workers** with **Cloudflare D1** (`gymledger-db`, database ID `53df7966-14a8-4a0b-b7b5-adda1b1e4b9c`).
This guide documents the automated, production-tested backup and recovery procedures ensuring **zero data loss**, **cryptographic integrity**, and **strict tenant isolation**.

---

## 1. Quick Commands

| Action | Command | Description |
| :--- | :--- | :--- |
| **Backup Production** | `npm run db:backup` | Exports remote D1 DB, computes SHA-256, generates metadata, and runs automatic sandbox test |
| **Backup Local DB** | `npm run db:backup:local` | Exports local D1 emulator database to `./backups` |
| **Verify Checksum** | `npm run db:verify` | Verifies latest backup SHA-256 against recorded `.meta.json` |
| **Test Recovery Sandbox** | `npm run db:test-recovery` | Restores backup into an isolated in-memory SQLite sandbox, runs PRAGMA integrity & tenant isolation checks |
| **List Backups** | `npm run db:backups` | Shows all stored SQL backup archives, timestamps, sizes, and row counts |

---

## 2. Backup Process

When `npm run db:backup` executes:
1. Ensures the target `./backups/` directory exists (avoiding Wrangler export directory failure).
2. Generates an export file with ISO timestamp: `gymledger-d1-remote-YYYY-MM-DDTHH-mm-ssZ.sql`.
3. Executes `npx wrangler d1 export gymledger-db --remote --output="<path>"`.
4. Calculates a SHA-256 cryptographic digest of the raw SQL payload.
5. Runs an immediate **in-memory recovery sandbox validation** to guarantee the dump is syntactically sound and non-corrupt before marking it verified.
6. Writes `<backup-file>.meta.json` containing:
   - Database name & environment (`remote`)
   - Exact byte size and SHA-256 hash
   - Export execution time
   - Discovered table list and row counts across all tables
   - Verification pass/fail status

---

## 3. Automated Sandbox Recovery Testing

The recovery script (`scripts/d1-backup-restore.cjs`) tests recovery without touching or mutating production:

```bash
npm run db:test-recovery
```

### What is verified:
1. **Schema & Syntax Integrity:**
   Executes the entire SQL backup inside an isolated SQLite database using `node:sqlite`.
   Runs `PRAGMA integrity_check` to verify B-trees, page allocations, and column definitions.
2. **Critical Table Whitelist Verification:**
   Validates presence of all 12 critical tables:
   - `gyms`, `users`, `members`, `plans`, `payments`, `attendance`
   - `trial_customers`, `trial_attendance`, `fee_invoices`, `branches`, `expenses`, `attendance_audit_logs`
3. **Tenant Isolation Invariant:**
   Verifies that 0 records exist with orphan `gym_id` references (foreign keys pointing to non-existent gyms).
4. **Row Count Audit:**
   Outputs per-table row counts for auditing.

---

## 4. Disaster Recovery / Restoration Workflow

To restore a verified backup file back into Cloudflare D1:

### A. Pre-flight Verification
Always verify the backup file first:
```bash
node scripts/d1-backup-restore.cjs verify backups/<backup-filename>.sql
```

### B. Dry-run Restoration to Local Emulator (Recommended First Step)
Restore to local emulator to inspect application behavior:
```bash
node scripts/d1-backup-restore.cjs restore backups/<backup-filename>.sql --target=local --confirm-restore
```

### C. Live Production Restoration
> [!CAUTION]
> Restoring directly onto production will execute the SQL script onto the live Cloudflare D1 database.
> The utility requires the explicit `--confirm-restore` flag and will automatically perform a pre-flight sandbox check first.

```bash
node scripts/d1-backup-restore.cjs restore backups/<backup-filename>.sql --target=remote --confirm-restore
```

---

## 5. Automated Backup Schedule Recommendation

For automated daily/weekly backups, a GitHub Actions workflow or recurring scheduled cron can be configured:

```yaml
name: Daily D1 Database Backup
on:
  schedule:
    - cron: '0 2 * * *' # Every day at 2:00 AM UTC
  workflow_dispatch:

jobs:
  backup:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: npm ci
      - run: npm run db:backup
        env:
          CLOUDFLARE_API_TOKEN: ${{ secrets.CLOUDFLARE_API_TOKEN }}
          CLOUDFLARE_ACCOUNT_ID: ${{ secrets.CLOUDFLARE_ACCOUNT_ID }}
      - uses: actions/upload-artifact@v4
        with:
          name: d1-database-backup
          path: backups/
          retention-days: 90
```
