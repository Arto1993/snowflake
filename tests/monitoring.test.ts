import { describe, expect, it } from 'vitest';
import { AGES, EVENTS, findHistory } from '@/lib/historyFinder';
import { simulate, type Setup } from '@/lib/monitorSimulator';

describe('resource monitor', () => {
  const setup: Setup = { quota: '100', suspend: '90', immediate: '110' };

  it('moves from notifications to a full stop', () => {
    expect([40, 60, 95, 150].map((demand) => simulate(demand, setup).outcome)).toEqual([
      'quiet',
      'notified',
      'suspended',
      'stopped',
    ]);
  });

  it('lets running queries finish after SUSPEND, and cuts them off with SUSPEND_IMMEDIATE', () => {
    expect(simulate(150, setup).used).toBe(110);
    // 90 at the threshold, then half of the remaining 70 from queries already running.
    expect(simulate(160, { ...setup, immediate: 'none' })).toMatchObject({ used: 125, outcome: 'suspended' });
    expect(simulate(160, { ...setup, suspend: 'none', immediate: 'none' })).toMatchObject({ used: 160, outcome: 'overrun' });
  });

  it('doesn’t stop anything without a suspend action', () => {
    const result = simulate(120, { ...setup, suspend: 'none', immediate: 'none' });
    expect(result.outcome).toBe('overrun');
    expect(result.triggers.map((trigger) => trigger.action)).toEqual(['NOTIFY', 'NOTIFY']);
  });

  it('opens the warehouses again when the quota grows', () => {
    expect(simulate(95, { ...setup, quota: '150' }).outcome).toBe('notified');
  });
});

describe('history finder', () => {
  const pair = (kind: (typeof EVENTS)[number]) =>
    AGES.map((age) => Object.values(findHistory(kind, age)).slice(1).join(' '));

  it('follows the retention and the delay of each source', () => {
    expect(pair('queries')).toEqual(['found early', 'found found', 'gone found', 'gone found', 'gone found', 'gone gone']);
    expect(pair('logins')).toEqual(pair('queries'));
    expect(pair('loads')[2]).toBe('found found');
    expect(pair('loads')[3]).toBe('gone found');
    expect(pair('credits')[3]).toBe('found found');
    expect(pair('credits')[4]).toBe('gone found');
  });
});
