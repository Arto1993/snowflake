import { describe, expect, it } from 'vitest';
import { applyDml, changes, consume, initialTable, type Dml } from '@/lib/stream';
import { lagResult } from '@/lib/targetLag';

const run = (...steps: Dml[]) => steps.reduce((state, step) => applyDml(state, step).state, initialTable);

describe('stream', () => {
  it('shows an update as a pair of rows', () => {
    expect(changes(run('update'), 'standard')).toEqual([
      { id: 2, amount: 80, action: 'DELETE', isUpdate: true },
      { id: 2, amount: 85, action: 'INSERT', isUpdate: true },
    ]);
    expect(changes(run('update'), 'appendOnly')).toEqual([]);
  });

  it('shows the net difference', () => {
    expect(changes(run('insert', 'update'), 'standard')).toEqual([
      { id: 3, amount: 35, action: 'INSERT', isUpdate: false },
    ]);
    expect(changes(run('insert', 'delete'), 'standard')).toEqual([]);
    expect(changes(run('insert', 'delete'), 'appendOnly')).toHaveLength(1);
  });

  it('shows a deleted row only when it existed at the offset', () => {
    expect(changes(run('delete'), 'standard')).toEqual([{ id: 2, amount: 80, action: 'DELETE', isUpdate: false }]);
  });

  it('is empty after it has been consumed', () => {
    const state = consume(run('insert', 'update'));
    expect(state).toMatchObject({ version: 3, offset: 3 });
    expect(changes(state, 'standard')).toEqual([]);
    expect(changes(state, 'appendOnly')).toEqual([]);
    expect(changes(applyDml(state, 'update').state, 'standard')).toHaveLength(2);
  });
});

it.each([
  ['DOWNSTREAM', '10 minutes', 'recommended'],
  ['5 minutes', '10 minutes', 'works'],
  ['10 minutes', '10 minutes', 'works'],
  ['1 hour', '10 minutes', 'invalid'],
  ['10 minutes', 'DOWNSTREAM', 'stuck'],
  ['DOWNSTREAM', 'DOWNSTREAM', 'idle'],
] as const)('target lags %s and %s: %s', (first, last, result) => {
  expect(lagResult(first, last)).toBe(result);
});
