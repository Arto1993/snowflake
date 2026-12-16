import { describe, expect, it } from 'vitest';
import { daysUntil } from '@/lib/days';

describe('daysUntil', () => {
  const lateEvening = new Date(2026, 11, 16, 23, 59);

  it.each([
    ['2026-12-16', 0],
    ['2026-12-17', 1],
    ['2027-01-16', 31],
    ['2026-12-15', -1],
  ])('%s is %i days away', (date, days) => {
    expect(daysUntil(date, lateEvening)).toBe(days);
  });
});
