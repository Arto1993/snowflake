import { describe, expect, it } from 'vitest';
import { runWorkload, TOTAL } from '@/lib/clusterWorkload';
import { accelerationLimit, follow, TOOLS, TREE, type Answers, type Question } from '@/lib/optimizationChoice';

const counts = (...args: Parameters<typeof runWorkload>) => {
  const { read, rewritten } = runWorkload(...args);
  return [read.day.partitions, read.countryDay.partitions, read.customer.partitions, rewritten];
};

describe('clustering for a workload', () => {
  it('helps one team at the cost of another', () => {
    const [none, country, customer] = [counts('none', false), counts('country', false), counts('customer', false)];
    expect(none[0]).toBe(2);
    expect(country[1]).toBe(1);
    expect(country[0]).toBeGreaterThan(none[0]!);
    expect(customer[2]).toBe(1);
    expect(customer[0]).toBeGreaterThan(TOTAL / 2);
    expect(none[3]).toBe(0);
    expect(customer[3]).toBeGreaterThan(country[3]!);
  });

  it('a view gives a second order, but has to be maintained', () => {
    const [day, countryDay, customer, rewritten] = counts('none', true);
    expect([day, countryDay, customer]).toEqual([...counts('none', false).slice(0, 2), 1]);
    expect(rewritten).toBe(counts('customer', false)[3]);
    expect(runWorkload('none', true).read.customer.fromView).toBe(true);
    expect(runWorkload('customer', true).read.customer.fromView).toBe(false);
  });
});

describe('choice of a tool', () => {
  it('reaches every tool', () => {
    const reached = new Set<string>();
    const walk = (answers: Answers) => {
      const { asked, tool } = follow(answers);
      if (tool) return void reached.add(tool);
      const question = asked.at(-1)!;
      for (const answer of Object.keys(TREE[question])) walk({ ...answers, [question]: answer } as Answers);
    };
    walk({});
    expect([...reached].sort()).toEqual([...TOOLS].sort());
  });

  it('drops later questions when an earlier answer changes', () => {
    const answers: Answers = { symptom: 'waits', search_for: 'few' };
    expect(follow(answers)).toEqual({ asked: ['symptom'] satisfies Question[], tool: 'clusters' });
  });

  it('limits acceleration as in the documentation', () => {
    expect(accelerationLimit('MEDIUM', 5)).toBe(20);
    expect(accelerationLimit('MEDIUM', 0)).toBeNull();
  });
});
