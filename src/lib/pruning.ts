/** Which micro-partitions of a small table a filter reads, for lesson 1.5.1. */

export const LAYOUTS = ['loaded', 'mixed', 'clustered'] as const;
export type Layout = (typeof LAYOUTS)[number];

export const FILTERS = ['day', 'range', 'country', 'both', 'subquery'] as const;
export type Filter = (typeof FILTERS)[number];

type Row = { day: number; country: string };
type Column = keyof Row;
export type Scan = {
  days: [number, number];
  countries: [string, string];
  /** `vain`: the range matches the filter, but no row does. */
  state: 'skipped' | 'read' | 'vain';
};

const DAYS = [1, 2, 3, 4, 5, 6, 7, 8];
const COUNTRIES = ['AM', 'FR', 'JP', 'US'];
const PER_PARTITION = 4;

const byDate: Row[] = DAYS.flatMap((day) => COUNTRIES.map((country) => ({ day, country })));

const ORDER: Record<Layout, Row[]> = {
  loaded: byDate,
  // A fixed shuffle, so that the picture is the same every time.
  mixed: byDate.map((_, i) => byDate[(i * 13 + 5) % byDate.length]!),
  clustered: COUNTRIES.flatMap((country) => DAYS.map((day) => ({ day, country }))),
};

/** The values each filter looks for. A filter with a subquery gives Snowflake nothing to prune by. */
const WANTED: Record<Filter, { day?: [number, number]; country?: [string, string]; prunes: boolean }> = {
  day: { day: [5, 5], prunes: true },
  range: { day: [7, 8], prunes: true },
  country: { country: ['FR', 'FR'], prunes: true },
  both: { day: [5, 5], country: ['FR', 'FR'], prunes: true },
  subquery: { day: [8, 8], prunes: false },
};

function partitions(layout: Layout): Row[][] {
  const rows = ORDER[layout];
  return Array.from({ length: rows.length / PER_PARTITION }, (_, i) =>
    rows.slice(i * PER_PARTITION, (i + 1) * PER_PARTITION),
  );
}

function range<C extends Column>(rows: Row[], column: C): [Row[C], Row[C]] {
  const values = rows.map((row) => row[column]).sort();
  return [values[0]!, values[values.length - 1]!];
}

const overlap = <T extends string | number>(a: [T, T], b: [T, T] | undefined) => !b || (a[0] <= b[1] && b[0] <= a[1]);

export function scan(layout: Layout, filter: Filter): Scan[] {
  const { day, country, prunes } = WANTED[filter];
  return partitions(layout).map((rows) => {
    const days = range(rows, 'day');
    const countries = range(rows, 'country');
    const skipped = prunes && !(overlap(days, day) && overlap(countries, country));
    const found = rows.some((row) => overlap([row.day, row.day], day) && overlap([row.country, row.country], country));
    return { days, countries, state: skipped ? 'skipped' : found ? 'read' : 'vain' };
  });
}

/** Average number of micro-partitions that overlap at the busiest point of each one’s range. */
export function depth(layout: Layout, column: Column): number {
  const ranges = partitions(layout).map((rows) => range(rows, column) as [number | string, number | string]);
  const points: (number | string)[] = column === 'day' ? DAYS : COUNTRIES;
  const covering = (point: number | string) => ranges.filter((r) => r[0] <= point && point <= r[1]).length;
  const depths = ranges.map((r) => Math.max(...points.filter((p) => r[0] <= p && p <= r[1]).map(covering)));
  return depths.reduce((sum, d) => sum + d, 0) / depths.length;
}

const WHERE: Record<Filter, string> = {
  day: "order_date = '2026-12-05'",
  range: "order_date >= '2026-12-07'",
  country: "country = 'FR'",
  both: "country = 'FR'\n  AND order_date = '2026-12-05'",
  subquery: 'order_date =\n  (SELECT MAX(order_date) FROM orders)',
};

export const query = (filter: Filter) => `SELECT SUM(price) FROM orders\nWHERE ${WHERE[filter]};`;
