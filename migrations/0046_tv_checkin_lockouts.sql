-- Migration: 0046_tv_checkin_lockouts.sql
-- Description: Create tv_checkin_lockouts table for D1-persisted rate limiting and lockout counters across all Worker isolates

CREATE TABLE IF NOT EXISTS tv_checkin_lockouts (
  key TEXT PRIMARY KEY,
  attempt_count INTEGER NOT NULL DEFAULT 1,
  locked_until INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_tv_lockouts_expires ON tv_checkin_lockouts(expires_at);
