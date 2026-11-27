import { describe, it } from "node:test";
import assert from "node:assert/strict";

describe("GymLedger — Date Math, Overdue Warning & Timezone Unit Tests", () => {
  function addCalendarMonths(dateStr, months = 1) {
    const [y, m, d] = dateStr.split("-").map(Number);
    const targetMonth = m - 1 + months;
    const targetYear = y + Math.floor(targetMonth / 12);
    const normalizedMonth = ((targetMonth % 12) + 12) % 12;
    const maxDays = new Date(Date.UTC(targetYear, normalizedMonth + 1, 0)).getUTCDate();
    const clampedDay = Math.min(d, maxDays);
    return `${targetYear}-${String(normalizedMonth + 1).padStart(2, "0")}-${String(clampedDay).padStart(2, "0")}`;
  }

  function getIstDateStr(dateObj) {
    return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(dateObj);
  }

  it("1. Month-end clamping: Jan 31 + 1 month correctly clamps to Feb 28 on a non-leap year", () => {
    const result = addCalendarMonths("2025-01-31", 1);
    assert.equal(result, "2025-02-28", "January 31 + 1 month must clamp to February 28, 2025");
  });

  it("2. Month-end clamping: Jan 31 + 1 month correctly clamps to Feb 29 on a leap year", () => {
    const result = addCalendarMonths("2024-01-31", 1);
    assert.equal(result, "2024-02-29", "January 31 + 1 month must clamp to February 29 on leap year 2024");
  });

  it("3. Month-end clamping: March 31 + 1 month clamps to April 30", () => {
    const result = addCalendarMonths("2025-03-31", 1);
    assert.equal(result, "2025-04-30", "March 31 + 1 month must clamp to April 30");
  });

  it("4. Multi-month addition: Jan 31 + 3 months clamps to April 30", () => {
    const result = addCalendarMonths("2025-01-31", 3);
    assert.equal(result, "2025-04-30", "January 31 + 3 months must clamp to April 30");
  });

  it("5. Annual plan addition: Feb 29, 2024 + 12 months clamps to Feb 28, 2025", () => {
    const result = addCalendarMonths("2024-02-29", 12);
    assert.equal(result, "2025-02-28", "Leap day + 12 months must clamp to Feb 28");
  });

  it("6. Timezone test: 11:30 PM IST (18:00 UTC) belongs to the same IST date", () => {
    // 2026-10-14 18:00 UTC = 2026-10-14 23:30 IST
    const dateUtc = new Date("2026-10-14T18:00:00.000Z");
    assert.equal(getIstDateStr(dateUtc), "2026-10-14", "11:30 PM IST must remain 2026-10-14");
  });

  it("7. Timezone test: 1:00 AM IST (19:30 UTC previous day) belongs to the next IST date", () => {
    // 2026-10-14 19:30 UTC = 2026-10-15 01:00 IST
    const dateUtc = new Date("2026-10-14T19:30:00.000Z");
    assert.equal(getIstDateStr(dateUtc), "2026-10-15", "1:00 AM IST must correctly evaluate to 2026-10-15 in IST");
  });
});
