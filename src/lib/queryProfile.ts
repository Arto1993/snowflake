/** Simplified query profiles for lessons 4.1.1 and 4.1.2. Operators go from the result down to the tables. */

export type Operator = {
  id: string;
  type: string;
  detail?: string;
  /** Share of the execution time, in percent. */
  share: number;
  /** Rows that leave the operator. */
  rows: number;
  /** The operators that feed this one. */
  inputs?: readonly string[];
};

export const HEALTHY = [
  { id: 'limit', type: 'SortWithLimit', detail: 'total DESC', share: 4, rows: 5, inputs: ['aggregate'] },
  { id: 'aggregate', type: 'Aggregate', detail: 'SUM(amount)', share: 18, rows: 60, inputs: ['join'] },
  { id: 'join', type: 'Join', detail: 'c.id = o.customer_id', share: 25, rows: 2_000_000, inputs: ['customers', 'filter'] },
  { id: 'customers', type: 'TableScan', detail: 'customers', share: 6, rows: 400_000 },
  { id: 'filter', type: 'Filter', detail: 'order_date', share: 2, rows: 2_000_000, inputs: ['orders'] },
  { id: 'orders', type: 'TableScan', detail: 'orders', share: 45, rows: 2_050_000 },
] as const satisfies readonly Operator[];

export type HealthyId = (typeof HEALTHY)[number]['id'];

export const PROBLEMS = ['spilling', 'pruning', 'exploding', 'union', 'queuing'] as const;
export type Problem = (typeof PROBLEMS)[number];

export type ProfileCase = {
  id: string;
  sql: string;
  operators: readonly Operator[];
  scanned: number;
  total: number;
  localGb: number;
  remoteGb: number;
  queuedSeconds: number;
  seconds: number;
};

const quiet = { localGb: 0, remoteGb: 0, queuedSeconds: 0 };

export const CASES: readonly ProfileCase[] = [
  {
    id: 'search',
    sql: "SELECT id, text FROM reviews\nWHERE text LIKE '%refund%';",
    operators: [
      { id: 'filter', type: 'Filter', detail: 'text', share: 7, rows: 900_000, inputs: ['scan'] },
      { id: 'scan', type: 'TableScan', detail: 'reviews', share: 93, rows: 1_200_000_000 },
    ],
    ...quiet,
    scanned: 4_980,
    total: 5_000,
    seconds: 140,
  },
  {
    id: 'visits',
    sql: 'SELECT v.page, COUNT(*) FROM visits v\nJOIN clicks c ON c.day = v.day\nGROUP BY v.page;',
    operators: [
      { id: 'aggregate', type: 'Aggregate', detail: 'COUNT(*)', share: 21, rows: 300, inputs: ['join'] },
      { id: 'join', type: 'Join', detail: 'c.day = v.day', share: 76, rows: 3_100_000_000, inputs: ['visits', 'clicks'] },
      { id: 'visits', type: 'TableScan', detail: 'visits', share: 2, rows: 2_000_000 },
      { id: 'clicks', type: 'TableScan', detail: 'clicks', share: 1, rows: 1_000_000 },
    ],
    ...quiet,
    scanned: 30,
    total: 30,
    seconds: 410,
  },
  {
    id: 'dashboard',
    sql: 'SELECT region, SUM(amount)\nFROM daily_sales GROUP BY region;',
    operators: [
      { id: 'aggregate', type: 'Aggregate', detail: 'SUM(amount)', share: 45, rows: 12, inputs: ['scan'] },
      { id: 'scan', type: 'TableScan', detail: 'daily_sales', share: 55, rows: 90_000 },
    ],
    ...quiet,
    scanned: 2,
    total: 2,
    queuedSeconds: 48,
    seconds: 2,
  },
  {
    id: 'rank',
    sql: 'SELECT *, ROW_NUMBER() OVER (\n  PARTITION BY device_id ORDER BY ts) AS n\nFROM events;',
    operators: [
      { id: 'window', type: 'WindowFunction', detail: 'ROW_NUMBER()', share: 84, rows: 6_000_000_000, inputs: ['scan'] },
      { id: 'scan', type: 'TableScan', detail: 'events', share: 16, rows: 6_000_000_000 },
    ],
    ...quiet,
    scanned: 9_000,
    total: 9_000,
    localGb: 310,
    remoteGb: 190,
    seconds: 2_900,
  },
  {
    id: 'years',
    sql: 'SELECT id, amount FROM sales_2025\nUNION\nSELECT id, amount FROM sales_2026;',
    operators: [
      { id: 'aggregate', type: 'Aggregate', detail: 'id, amount', share: 71, rows: 80_000_000, inputs: ['union'] },
      { id: 'union', type: 'UnionAll', share: 1, rows: 80_000_000, inputs: ['a', 'b'] },
      { id: 'a', type: 'TableScan', detail: 'sales_2025', share: 15, rows: 42_000_000 },
      { id: 'b', type: 'TableScan', detail: 'sales_2026', share: 13, rows: 38_000_000 },
    ],
    ...quiet,
    scanned: 700,
    total: 700,
    seconds: 60,
  },
];

/** Every problem whose sign is in the numbers. The tests keep it to exactly one per case. */
export function findProblems(profile: ProfileCase): Problem[] {
  const { operators } = profile;
  const rowsOf = (id: string) => operators.find((operator) => operator.id === id)!.rows;
  const fedBy = (type: string, source?: string) =>
    operators.filter(
      (operator) =>
        operator.type === type &&
        (!source || operator.inputs?.some((id) => operators.find((o) => o.id === id)?.type === source)),
    );

  const signs: Record<Problem, boolean> = {
    spilling: profile.remoteGb > 0,
    pruning:
      profile.scanned / profile.total > 0.8 &&
      fedBy('Filter', 'TableScan').some((filter) => filter.rows < 0.1 * rowsOf(filter.inputs![0]!)),
    exploding: fedBy('Join').some(
      (join) => join.rows > 10 * join.inputs!.reduce((sum, id) => sum + rowsOf(id), 0),
    ),
    union: fedBy('Aggregate', 'UnionAll').some((step) => step.rows === rowsOf(step.inputs![0]!)),
    queuing: profile.queuedSeconds > profile.seconds,
  };
  return PROBLEMS.filter((problem) => signs[problem]);
}
