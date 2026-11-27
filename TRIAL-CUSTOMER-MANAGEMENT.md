# GymLedger — Trial Customer Management Feature Upgrade

## Overview
This document outlines the Trial Customer Management feature implemented for GymLedger.

### Key Capabilities
- **Walk-In Registration**: Register prospective gym visitors without requiring a paid plan or payment.
- **Trial Reference ID**: Automatically generated `TRL-PREFIX-1234` unique identifier.
- **Attendance & Check-in**:
  - Direct check-in via Trial Customers screen or unified reception desk.
  - Same-day duplicate prevention (`409 Conflict`).
  - Single-session exhaustion enforcement.
  - Labeled with `[TRIAL VISIT]` badge in attendance stream.
- **Trial Dashboard**: 5 real-time KPI metric cards (Total Trials, Today Visits, Eligible, Expired, Converted %) with search and status/date filtering.
- **Member Conversion**: Seamless workflow to assign membership plan, record payment, generate permanent Member ID `PREFIX-1234`, preserve trial history, and prevent duplicate customer/payment records.
- **Tenant Isolation**: Strictly scoped to authenticated gym workspace.
