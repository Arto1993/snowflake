import { describe, expect, it } from 'vitest';
import { can, reduce, START as SHARED, visible, type ShareAction, type ShareState } from '@/lib/shareSimulator';
import { ORDER, pick, SHUFFLED, sideOf, START, type ShareStep, type StepsState } from '@/lib/shareSteps';

describe('share steps', () => {
  const run = (...steps: (ShareStep | 'reset')[]) => steps.reduce<StepsState>(pick, START);

  it('offers every step once', () => expect([...SHUFFLED].sort()).toEqual([...ORDER].sort()));

  it('accepts the steps only in order', () => {
    expect(run(...ORDER)).toEqual({ done: ORDER.length, early: null });
    expect(run('share', 'table')).toEqual({ done: 1, early: 'table' });
    expect(run('share', 'table', 'database')).toEqual({ done: 2, early: null });
  });

  it('ignores a step that is already in place', () => expect(run('share', 'database', 'share')).toEqual({ done: 2, early: null }));

  it('starts with the provider and ends with the consumer', () => {
    expect(ORDER.map(sideOf)).toEqual([...Array(5).fill('provider'), ...Array(2).fill('consumer')]);
  });
});

describe('share simulator', () => {
  const run = (...actions: ShareAction[]) => actions.reduce<ShareState>(reduce, SHARED);

  it('shows new rows at once', () => expect(visible(run('insert')).orders).toBe(4));

  it('shows a new table only after it is granted', () => {
    expect(visible(run('createRefunds')).refunds).toBeNull();
    expect(visible(run('createRefunds', 'grantRefunds')).refunds).toBe(2);
  });

  it('keeps the database broken until the consumer creates it again', () => {
    expect(visible(run('removeAccount'))).toEqual({ orders: null, refunds: null });
    expect(visible(run('removeAccount', 'addAccount')).orders).toBeNull();
    expect(visible(run('removeAccount', 'addAccount', 'insert', 'createDatabase')).orders).toBe(4);
  });

  it('does not let a removed account create a database', () => {
    expect(can(run('removeAccount'), 'createDatabase')).toBe(false);
    expect(run('removeAccount', 'createDatabase').database).toBe('broken');
    expect(can(SHARED, 'createDatabase')).toBe(false);
  });
});
