/** Which rows enter the window frame of the current row, for lesson 4.4.1. */

export type SalesRow = { region: string; day: number; amount: number };

/** Sorted by region and day, as `PARTITION BY region ORDER BY day` sees them. */
export const SALES: SalesRow[] = [
  { region: 'East', day: 1, amount: 100 },
  { region: 'East', day: 2, amount: 50 },
  { region: 'East', day: 2, amount: 30 },
  { region: 'East', day: 3, amount: 70 },
  { region: 'West', day: 1, amount: 40 },
  { region: 'West', day: 2, amount: 60 },
];

/** What goes inside `OVER`, line by line. Short lines fit a phone screen without scrolling. */
export const FRAMES = {
  partition: ['PARTITION BY region'],
  default: ['PARTITION BY region', 'ORDER BY day'],
  running: ['PARTITION BY region', 'ORDER BY day', 'ROWS BETWEEN', '  UNBOUNDED PRECEDING', '  AND CURRENT ROW'],
  moving: ['PARTITION BY region', 'ORDER BY day', 'ROWS BETWEEN', '  1 PRECEDING', '  AND 1 FOLLOWING'],
  rest: ['PARTITION BY region', 'ORDER BY day', 'ROWS BETWEEN', '  CURRENT ROW', '  AND UNBOUNDED FOLLOWING'],
};
export type Frame = keyof typeof FRAMES;

/** Indexes of the rows in the frame when row `current` is the current one. */
export function frameRows(rows: readonly SalesRow[], current: number, frame: Frame): number[] {
  const now = rows[current];
  if (!now) return [];
  const inFrame: Record<Frame, (row: SalesRow, i: number) => boolean> = {
    partition: () => true,
    // Without a frame, ORDER BY means RANGE up to the current row, so rows with the same day come in together.
    default: (row) => row.day <= now.day,
    running: (_, i) => i <= current,
    moving: (_, i) => Math.abs(i - current) <= 1,
    rest: (_, i) => i >= current,
  };
  return rows.flatMap((row, i) => (row.region === now.region && inFrame[frame](row, i) ? [i] : []));
}

export function frameSum(rows: readonly SalesRow[], current: number, frame: Frame): number {
  const inFrame = frameRows(rows, current, frame);
  return rows.reduce((sum, row, i) => (inFrame.includes(i) ? sum + row.amount : sum), 0);
}
