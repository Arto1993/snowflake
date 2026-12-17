/** Where the answer to a repeated query comes from, for lesson 4.3.1. */

export const REPEATS = ['same', 'case', 'other', 'random', 'count'] as const;
export type Repeat = (typeof REPEATS)[number];

export const EVENTS = ['user', 'changed', 'suspended', 'warehouse', 'late', 'disabled'] as const;
export type Event = (typeof EVENTS)[number];

export type Source = 'result' | 'metadata' | 'disk' | 'mixed' | 'storage';
/** Why the saved result can’t be used. */
export type Blocker = 'text' | 'random' | 'changed' | 'late' | 'disabled';

export const FIRST_QUERY = 'SELECT region, SUM(amount)\nFROM orders GROUP BY region;';

export const NEXT_QUERY: Record<Repeat, string> = {
  same: FIRST_QUERY,
  case: 'select region, sum(amount)\nfrom orders group by region;',
  other: 'SELECT region, MAX(amount)\nFROM orders GROUP BY region;',
  random: 'SELECT region, amount, RANDOM()\nFROM orders;',
  count: 'SELECT COUNT(*) FROM orders;',
};

export function answerFrom(repeat: Repeat, events: ReadonlySet<Event>): { source: Source; blockers: Blocker[] } {
  if (repeat === 'count') return { source: 'metadata', blockers: [] };

  const blockers: Blocker[] = [];
  if (repeat === 'random') blockers.push('random');
  else if (repeat !== 'same') blockers.push('text');
  for (const event of ['changed', 'late', 'disabled'] as const) if (events.has(event)) blockers.push(event);
  if (!blockers.length) return { source: 'result', blockers };

  // All the queries read the same columns, so only the state of the warehouse matters.
  if (events.has('suspended') || events.has('warehouse')) return { source: 'storage', blockers };
  return { source: events.has('changed') ? 'mixed' : 'disk', blockers };
}
