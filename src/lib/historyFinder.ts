/** Which source still (or already) has an event, for lesson 2.3.2. Limits from docs.snowflake.com, checked 2026-12-17. */

const HOUR = 1;
const DAY = 24 * HOUR;

export const EVENTS = ['queries', 'logins', 'loads', 'credits'] as const;
export type EventKind = (typeof EVENTS)[number];

export const AGES = ['minutes', 'days5', 'days10', 'months2', 'months10', 'years2'] as const;
export type Age = (typeof AGES)[number];

const hours: Record<Age, number> = {
  minutes: HOUR / 6,
  days5: 5 * DAY,
  days10: 10 * DAY,
  months2: 60 * DAY,
  months10: 300 * DAY,
  years2: 730 * DAY,
};

/** INFORMATION_SCHEMA has no delay; ACCOUNT_USAGE keeps everything here for a year. */
const limits: Record<EventKind, { name: string; kept: number; delay: number }> = {
  queries: { name: 'QUERY_HISTORY', kept: 7 * DAY, delay: 0.75 * HOUR },
  logins: { name: 'LOGIN_HISTORY', kept: 7 * DAY, delay: 2 * HOUR },
  loads: { name: 'COPY_HISTORY', kept: 14 * DAY, delay: 2 * HOUR },
  credits: { name: 'WAREHOUSE_METERING_HISTORY', kept: 180 * DAY, delay: 3 * HOUR },
};

export type Verdict = 'found' | 'early' | 'gone';

export function findHistory(kind: EventKind, age: Age) {
  const { name, kept, delay } = limits[kind];
  const passed = hours[age];
  const schema: Verdict = passed <= kept ? 'found' : 'gone';
  const usage: Verdict = passed > 365 * DAY ? 'gone' : passed < delay ? 'early' : 'found';
  return { name, schema, usage };
}
