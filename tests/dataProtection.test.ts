import { describe, expect, it } from 'vitest';
import { copied, reduce, START, stored, type CloneAction, type CloneState } from '@/lib/cloneStorage';
import { failSafeDays, retentionChoices, stageOn } from '@/lib/retention';

describe('retention', () => {
  it('allows more than one day only for permanent tables in Enterprise', () => {
    expect(retentionChoices('enterprise', 'permanent')).toEqual([0, 1, 7, 30, 90]);
    expect(retentionChoices('standard', 'permanent')).toEqual([0, 1]);
    expect(retentionChoices('enterprise', 'transient')).toEqual([0, 1]);
    expect(retentionChoices('enterprise', 'temporary')).toEqual([0, 1]);
  });

  it('goes from Time Travel to Fail-safe and then loses the data', () => {
    expect([0, 1, 7, 8].map((day) => stageOn(day, 1, 'permanent'))).toEqual(['travel', 'failsafe', 'failsafe', 'gone']);
    expect([89, 90, 96, 97].map((day) => stageOn(day, 90, 'permanent'))).toEqual(['travel', 'failsafe', 'failsafe', 'gone']);
  });

  it('starts Fail-safe at once when Time Travel is off', () => expect(stageOn(0, 0, 'permanent')).toBe('failsafe'));

  it('has no Fail-safe for transient and temporary tables', () => {
    expect(failSafeDays('transient')).toBe(0);
    expect([0, 1].map((day) => stageOn(day, 1, 'transient'))).toEqual(['travel', 'gone']);
    expect(stageOn(1, 1, 'temporary')).toBe('gone');
  });
});

describe('clone storage', () => {
  const run = (...actions: CloneAction[]) => actions.reduce<CloneState>(reduce, START);

  it('takes no space at first', () => {
    expect(stored(run('clone'))).toBe(4);
    expect(copied(run('clone'))).toBe(8);
  });

  it('pays only for new micro-partitions, and changes stay in one table', () => {
    const state = run('clone', 'changeClone', 'changeSource');
    expect(state.source).toEqual([1, 2, 6, 4]);
    expect(state.clone).toEqual([5, 2, 3, 4]);
    expect(stored(state)).toBe(6);
  });

  it('keeps the clone when the source is dropped', () => {
    const state = run('clone', 'changeSource', 'dropSource');
    expect(state.clone).toEqual([1, 2, 3, 4]);
    expect(stored(state)).toBe(4);
  });

  it('never takes more than two full tables', () => {
    const many = Array.from({ length: 20 }, (_, i): CloneAction => (i % 2 ? 'changeClone' : 'changeSource'));
    expect(stored(run('clone', ...many))).toBeLessThanOrEqual(8);
  });
});
