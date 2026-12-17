/** How one clustering key treats three different queries, for lesson 4.2.1. */

export const KEYS = ['none', 'country', 'customer'] as const;
export type Key = (typeof KEYS)[number];

export const QUERIES = ['day', 'countryDay', 'customer'] as const;
export type Query = (typeof QUERIES)[number];

type Row = { day: number; country: number; customer: number };

const PER_PARTITION = 4;
const COUNTRIES = 4;
const PER_DAY = 8;
const LOADED_DAYS = 8;

/** Orders of one day: two from each country, every order from another customer. */
const loadDay = (day: number): Row[] =>
  Array.from({ length: PER_DAY }, (_, i) => ({
    day,
    country: i % COUNTRIES,
    customer: (((day - 1) * PER_DAY + i) * 37 + 11) % (PER_DAY * LOADED_DAYS),
  }));

const ROWS = Array.from({ length: LOADED_DAYS }, (_, i) => loadDay(i + 1)).flat();
const NEW_ROWS: Row[] = Array.from({ length: PER_DAY }, (_, i) => ({
  day: LOADED_DAYS + 1,
  country: i % COUNTRIES,
  customer: i * PER_DAY + 3,
}));

/** One number per row, so that rows can be ordered by the key. */
const RANK: Record<Key, (row: Row) => number> = {
  none: (row) => row.day,
  country: (row) => row.country * 100 + row.day,
  customer: (row) => row.customer,
};

const FILTER: Record<Query, Partial<Row>> = {
  day: { day: 5 },
  countryDay: { day: 5, country: 1 },
  customer: { customer: 42 },
};

function partitions(key: Key): Row[][] {
  const rows = [...ROWS].sort((a, b) => RANK[key](a) - RANK[key](b));
  return Array.from({ length: rows.length / PER_PARTITION }, (_, i) =>
    rows.slice(i * PER_PARTITION, (i + 1) * PER_PARTITION),
  );
}

export const TOTAL = ROWS.length / PER_PARTITION;

/** Micro-partitions whose min and max can’t rule the filter out. */
function partitionsRead(key: Key, query: Query): number {
  const wanted = Object.entries(FILTER[query]) as [keyof Row, number][];
  return partitions(key).filter((rows) =>
    wanted.every(([column, value]) => {
      const values = rows.map((row) => row[column]);
      return Math.min(...values) <= value && value <= Math.max(...values);
    }),
  ).length;
}

/** Existing micro-partitions that get rows of the next day and so have to be rewritten. */
function rewritten(key: Key): number {
  const starts = partitions(key).map((rows) => RANK[key](rows[0]!));
  if (key === 'none') return 0;
  return new Set(NEW_ROWS.map((row) => starts.findLastIndex((start) => start <= RANK[key](row)))).size;
}

/** With `view`, the same rows are also kept in a materialized view ordered by customer. */
export function runWorkload(key: Key, view: boolean) {
  const read = Object.fromEntries(
    QUERIES.map((query) => {
      const table = partitionsRead(key, query);
      const other = view ? partitionsRead('customer', query) : Infinity;
      return [query, { partitions: Math.min(table, other), fromView: other < table }];
    }),
  ) as Record<Query, { partitions: number; fromView: boolean }>;
  return { read, rewritten: rewritten(key) + (view ? rewritten('customer') : 0) };
}
