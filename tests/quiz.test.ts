import { describe, expect, it } from 'vitest';
import type { Question } from '@/lib/questions';
import { isRight, pickQuestions, scoreByLesson, updateHistory } from '@/lib/quiz';

const make = (id: string, ref: string, correct = ['a']): Question => ({
  id,
  ref,
  docs: '',
  text: id,
  choose: correct.length,
  options: ['a', 'b', 'c', 'd'].map((option) => ({
    id: option,
    text: option,
    code: false,
    correct: correct.includes(option),
    why: '',
  })),
});

const pool = [
  ...Array.from({ length: 9 }, (_, i) => make(`x${i}`, '1.4.1#a')),
  ...Array.from({ length: 7 }, (_, i) => make(`y${i}`, '1.4.2#b')),
  ...Array.from({ length: 4 }, (_, i) => make(`z${i}`, '1.4.3#c')),
];

describe('pickQuestions', () => {
  it('returns distinct questions and covers every lesson evenly', () => {
    for (let run = 0; run < 50; run++) {
      const picked = pickQuestions(pool, 10);
      expect(new Set(picked.map((question) => question.id)).size).toBe(10);
      const perLesson = ['x', 'y', 'z'].map((k) => picked.filter((q) => q.id.startsWith(k)).length);
      expect(Math.min(...perLesson)).toBeGreaterThanOrEqual(3);
    }
  });

  it('asks missed questions first, then new ones, then the ones already known', () => {
    const one = Array.from({ length: 6 }, (_, i) => make(`q${i}`, '1.4.1#a'));
    const history = {
      q0: { streak: 2, on: '' },
      q1: { streak: 1, on: '' },
      q2: { streak: 0, on: '' },
      q3: { streak: 0, on: '' },
    };
    const ids = (count: number) =>
      pickQuestions(one, count, history).map((question) => question.id).sort();
    expect(ids(2)).toEqual(['q2', 'q3']);
    expect(ids(4)).toEqual(['q2', 'q3', 'q4', 'q5']);
    expect(ids(5)).toEqual(['q1', 'q2', 'q3', 'q4', 'q5']);
  });

  it('copes with a pool smaller than the quiz', () => {
    expect(pickQuestions(pool.slice(0, 3), 10)).toHaveLength(3);
  });
});

describe('isRight', () => {
  const multi = make('m', '1.4.1#a', ['a', 'c']);
  it.each([
    [['a', 'c'], true],
    [['c', 'a'], true],
    [['a'], false],
    [['a', 'b', 'c'], false],
    [[], false],
  ])('%j → %s', (chosen, right) => expect(isRight(multi, chosen)).toBe(right));
});

it('updateHistory counts right answers in a row and resets on a mistake', () => {
  const before = { a: { streak: 2, on: 'old' }, b: { streak: 3, on: 'old' }, c: { streak: 1, on: 'old' } };
  const answers = [
    { id: 'a', right: true },
    { id: 'b', right: false },
    { id: 'd', right: true },
  ];
  expect(updateHistory(before, answers, 'new')).toEqual({
    a: { streak: 3, on: 'new' },
    b: { streak: 0, on: 'new' },
    c: { streak: 1, on: 'old' },
    d: { streak: 1, on: 'new' },
  });
});

it('scoreByLesson puts the weakest lesson first and lists the missed sections once', () => {
  const answer = (ref: string, right: boolean) => ({ question: make('q', ref), chosen: [], right });
  const scores = scoreByLesson([
    answer('1.4.1#billing', true),
    answer('1.4.1#sizes', true),
    answer('1.4.2#policy', false),
    answer('1.4.2#policy', false),
    answer('1.4.2#modes', true),
  ]);
  expect(scores).toEqual([
    { lesson: '1.4.2', right: 1, total: 3, missed: ['1.4.2#policy'] },
    { lesson: '1.4.1', right: 2, total: 2, missed: [] },
  ]);
});
