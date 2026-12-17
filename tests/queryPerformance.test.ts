import { describe, expect, it } from 'vitest';
import { adviseLoad, type Load } from '@/lib/loadAdvice';
import { CASES, findProblems, HEALTHY, PROBLEMS, type Operator } from '@/lib/queryProfile';

describe('query profiles', () => {
  const trees: (readonly Operator[])[] = [HEALTHY, ...CASES.map(({ operators }) => operators)];

  it('add up to 100% and have one result', () => {
    for (const operators of trees) {
      expect(operators.reduce((sum, { share }) => sum + share, 0)).toBe(100);
      const fed = operators.flatMap(({ inputs }) => inputs ?? []);
      expect([...fed].sort()).toEqual(operators.slice(1).map(({ id }) => id).sort());
    }
  });

  it('each show exactly one problem, and all of them are covered', () => {
    for (const profile of CASES) expect(findProblems(profile), profile.id).toHaveLength(1);
    expect(CASES.flatMap(findProblems).sort()).toEqual([...PROBLEMS].sort());
  });
});

describe('load advice', () => {
  const calm: Load = { running: 5, queued: 0, provisioning: false, blocked: false, slow: false };

  it('separates overload, locks and size', () => {
    expect(adviseLoad(calm)).toEqual(['fine']);
    expect(adviseLoad({ ...calm, queued: 2, slow: true })).toEqual(['queued']);
    expect(adviseLoad({ ...calm, blocked: true })).toEqual(['blocked']);
    expect(adviseLoad({ ...calm, running: 1, slow: true })).toEqual(['resize']);
    expect(adviseLoad({ ...calm, running: 0.5 })).toEqual(['shrink']);
  });
});
