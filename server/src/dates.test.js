import { describe, expect, it } from 'vitest';
import { getReportRange, isDateString } from './dates.js';

describe('date helpers', () => {
  it('accepts valid calendar dates only', () => {
    expect(isDateString('2026-10-15')).toBe(true);
    expect(isDateString('2026-02-30')).toBe(false);
    expect(isDateString('15-10-2026')).toBe(false);
  });

  it('derives daily and month-to-date ranges', () => {
    expect(getReportRange('daily', '2026-10-15')).toEqual({ start: '2026-10-15', end: '2026-10-15' });
    expect(getReportRange('month-to-date', '2026-10-15')).toEqual({ start: '2026-10-01', end: '2026-10-15' });
  });

  it('derives the complete previous month, including January rollover', () => {
    expect(getReportRange('monthly', '2026-10-15')).toEqual({ start: '2026-09-01', end: '2026-09-30' });
    expect(getReportRange('monthly', '2026-01-15')).toEqual({ start: '2025-12-01', end: '2025-12-31' });
  });
});
