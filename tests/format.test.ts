import { expect, it } from 'vitest';
import { formatDay, formatNumber } from '@/lib/format';

it('writes numbers the local way', () => {
  expect(formatNumber('en', 27.55, 1)).toBe('27.6');
  expect(formatNumber('ru', 27.55, 1)).toBe('27,6');
  expect(formatNumber('hy', 1234.5)).toBe('1 234,5');
});

it('writes days the local way', () => {
  expect(formatDay('en', '2027-02-03')).toBe('February 3, 2027');
  expect(formatDay('ru', '2027-02-03')).toBe('3 февраля 2027 г.');
  expect(formatDay('hy', '2027-02-03')).toBe('2027 թ. փետրվարի 3');
});
