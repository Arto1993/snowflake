import { describe, expect, it } from 'vitest';
import { byWeek, counted, learnerSummary, summarize, weakestModules, weekOf, type PastAttempt } from '@/lib/statistics';

const attempt = (day: string, marks: string, changes: Partial<PastAttempt> = {}): PastAttempt => {
  const answers = [...marks].map((mark) => ({ chosen: mark === '-' ? [] : ['a'], right: mark === '1' }));
  return {
    kind: 'module',
    startedAt: new Date(`${day}T12:00:00`).getTime(),
    seconds: 60,
    right: answers.filter((answer) => answer.right).length,
    total: answers.length,
    answers,
    ...changes,
  };
};

it('leaves out questions skipped in an exam, but not “I don’t know” in the diagnostic test', () => {
  expect(counted(attempt('2026-12-01', '10--', { kind: 'exam' }))).toEqual({ right: 1, total: 2 });
  expect(counted(attempt('2026-12-01', '10--', { kind: 'diagnostic' }))).toEqual({ right: 1, total: 4 });
});

it('adds up answers, time and active days', () => {
  expect(summarize([attempt('2026-12-01', '110'), attempt('2026-12-01', '1'), attempt('2026-12-03', '0')])).toEqual({
    answers: { right: 3, total: 5 },
    seconds: 180,
    days: 2,
  });
});

describe('weeks', () => {
  it.each([
    ['2026-12-14', '2026-12-14'],
    ['2026-12-17', '2026-12-14'],
    ['2026-12-20', '2026-12-14'],
    ['2027-01-01', '2026-12-28'],
  ])('%s is in the week of %s', (day, week) => expect(weekOf(day)).toBe(week));

  it('keeps empty weeks and drops older ones', () => {
    const attempts = [attempt('2026-11-01', '1'), attempt('2026-12-01', '10'), attempt('2026-12-17', '11'), attempt('2026-12-14', '0')];
    expect(byWeek(attempts, '2026-12-17', 3)).toEqual([
      { week: '2026-11-30', right: 1, total: 2 },
      { week: '2026-12-07', right: 0, total: 0 },
      { week: '2026-12-14', right: 2, total: 3 },
    ]);
  });
});

describe('for the admin', () => {
  const person = (modules: Record<string, string>) => ({
    lessons: { '1.1.1': 1 },
    modules: Object.fromEntries(Object.entries(modules).map(([id, recent]) => [id, { recent, answered: recent.length + 5 }])),
  });

  it('sums up one learner', () => {
    expect(learnerSummary(person({ '1.1': '1100', '1.2': '11' }))).toEqual({
      lessons: 1,
      answered: 16,
      latest: { right: 4, total: 6 },
    });
  });

  it('puts the weakest module first and skips those with few answers', () => {
    const people = [person({ '1.1': '111111', '2.1': '000000', '3.1': '0' }), person({ '1.1': '11110', '2.1': '11111' })];
    expect(weakestModules(people)).toEqual([
      { id: '2.1', people: 2, level: 'weak', percent: 45 },
      { id: '1.1', people: 2, level: 'strong', percent: 90 },
    ]);
  });
});
