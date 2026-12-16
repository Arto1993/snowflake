import { expect, it } from 'vitest';
import { SALES, frameRows, frameSum, type Frame } from '@/lib/windowFrame';

it.each<[Frame, number[]]>([
  ['partition', [250, 250, 250, 250, 100, 100]],
  // Both rows of day 2 get the same running total, because the default frame is RANGE.
  ['default', [100, 180, 180, 250, 40, 100]],
  ['running', [100, 150, 180, 250, 40, 100]],
  ['moving', [150, 180, 150, 100, 100, 100]],
  ['rest', [250, 150, 100, 70, 100, 60]],
])('%s: the sum for each row', (frame, sums) => {
  expect(SALES.map((_, i) => frameSum(SALES, i, frame))).toEqual(sums);
});

it('never crosses into another partition', () => {
  expect(frameRows(SALES, 3, 'moving')).toEqual([2, 3]);
  expect(frameRows(SALES, 4, 'moving')).toEqual([4, 5]);
});
