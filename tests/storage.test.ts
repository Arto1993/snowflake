import { describe, expect, it } from 'vitest';
import { depth, LAYOUTS, scan } from '@/lib/pruning';
import { choose, CHOICES, NEEDS, SQL } from '@/lib/tableChooser';
import { ACTIONS, expose, READERS } from '@/lib/viewExposure';

describe('pruning', () => {
  const read = (...args: Parameters<typeof scan>) => scan(...args).filter((part) => part.state !== 'skipped').length;

  it('skips best by the column the table is ordered by', () => {
    expect(read('loaded', 'day')).toBe(1);
    expect(read('loaded', 'range')).toBe(2);
    expect(read('loaded', 'country')).toBe(8);
    expect(read('clustered', 'country')).toBe(2);
    expect(read('clustered', 'day')).toBe(4);
    expect(read('clustered', 'both')).toBe(1);
  });

  it('reads some micro-partitions in vain when the rows are mixed', () => {
    const states = scan('mixed', 'day').map((part) => part.state);
    expect(states).toContain('vain');
    expect(states.filter((state) => state === 'read').length).toBeGreaterThan(1);
  });

  it('never skips a micro-partition that has a suitable row', () => {
    for (const layout of LAYOUTS) {
      expect(scan(layout, 'both').some((part) => part.state === 'read')).toBe(true);
      expect(read(layout, 'subquery')).toBe(8);
    }
  });

  it('gives depth 1 when ranges do not overlap', () => {
    expect(depth('loaded', 'day')).toBe(1);
    expect(depth('loaded', 'country')).toBe(8);
    expect(depth('clustered', 'country')).toBe(2);
    expect(depth('clustered', 'day')).toBe(4);
    expect(depth('mixed', 'day')).toBeGreaterThan(depth('clustered', 'day'));
  });
});

describe('table chooser', () => {
  it('reaches every table type', () => {
    const reached = new Set(
      NEEDS.flatMap((need) => (CHOICES[need].length ? CHOICES[need].map((d) => choose(need, d)) : [choose(need)])),
    );
    expect(reached).toEqual(new Set(Object.keys(SQL)));
  });

  it('ignores an answer that belongs to another question', () => {
    expect(choose('engines', 'session')).toBe('icebergSnowflake');
    expect(choose('rows', 'session')).toBe('hybrid');
  });
});

describe('view exposure', () => {
  it('a secure view gives nothing away', () => {
    for (const reader of READERS) {
      for (const action of ACTIONS) expect(expose('secure', reader, action).leak).toBe(false);
    }
  });

  it('an ordinary view gives away everything except hidden rows themselves', () => {
    expect(ACTIONS.filter((action) => expose('ordinary', 'analyst', action).leak)).toEqual(['trick', 'ddl', 'profile']);
  });

  it('shows the text of a secure view only to the owner', () => {
    expect(expose('secure', 'analyst', 'ddl').output).toBeNull();
    expect(expose('secure', 'owner', 'ddl').output).toContain('secure view');
    expect(expose('secure', 'owner', 'profile').output).toBeNull();
  });
});
