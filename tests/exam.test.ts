import { describe, expect, it } from 'vitest';
import {
  createSession, finish, formatClock, gradeExam, isPass, isReady, openQuestion, passedExams,
  scoreByDomain, weakModules, type ExamRecord,
} from '@/lib/exam';
import type { Question } from '@/lib/questions';

const make = (id: string, ref: string, correct = ['a']): Question => ({
  id, ref, docs: '', text: id, choose: correct.length,
  options: ['a', 'b', 'c', 'd'].map((option) => ({
    id: option, text: option, code: false, correct: correct.includes(option), why: '',
  })),
});
const bank = [make('a-001', '1.1.1#x'), make('a-002', '1.1.2#y'), make('a-003', '2.1.1#z', ['a', 'b']), make('a-004', '2.2.1#w')];
const byId = new Map(bank.map((question) => [question.id, question]));
const who = { uid: 'ani', locale: 'en', home: 'hy' } as const;
const START = 1_000_000;
const MINUTE = 60_000;
const begin = () => createSession(bank, who, 115, START);

describe('the clock', () => {
  it('counts time per question, also when one is opened twice', () => {
    let session = begin();
    const [first, second] = session.questions.map((item) => item.id) as [string, string];
    session = openQuestion(session, 1, START + MINUTE);
    session = openQuestion(session, 0, START + 3 * MINUTE);
    session = openQuestion(session, null, START + 4 * MINUTE);
    session = openQuestion(session, 1, START + 10 * MINUTE);
    expect(session.spent).toEqual({ [first]: 2 * MINUTE, [second]: 2 * MINUTE });
  });

  it('ends on time even when the page was closed', () => {
    const session = finish(begin(), START + 500 * MINUTE);
    expect(session.finishedAt).toBe(START + 115 * MINUTE);
    expect(Object.values(session.spent)).toEqual([115 * MINUTE]);
  });

  it('is easy to read', () => {
    expect([6900, 3600, 3599, 65, 0].map(formatClock)).toEqual(['1:55:00', '1:00:00', '59:59', '1:05', '0:00']);
  });
});

it('shuffles the questions and their options without losing any', () => {
  const session = begin();
  expect(session.questions.map((item) => item.id).sort()).toEqual([...byId.keys()]);
  for (const item of session.questions) expect([...item.options].sort()).toEqual(['a', 'b', 'c', 'd']);
});

it('gives no points for empty or half-right answers', () => {
  const session = { ...begin(), chosen: { 'a-001': ['a'], 'a-003': ['a'] } };
  const results = gradeExam(session, byId);
  expect(results.filter((result) => result.right).map((result) => result.question.id)).toEqual(['a-001']);
  expect(scoreByDomain(results)).toEqual({ 1: { right: 1, total: 2 }, 2: { right: 0, total: 2 } });
  expect(weakModules(results).map(({ module, missed }) => [module, missed])).toEqual([
    ['2.1', ['2.1.1#z']],
    ['2.2', ['2.2.1#w']],
    ['1.1', ['1.1.2#y']],
  ]);
});

describe('being ready', () => {
  const record = (exam: ExamRecord['exam'], right: number, weakest = 9): ExamRecord => ({
    exam, right, total: 100, domains: { 1: { right: 30, total: 31 }, 5: { right: weakest, total: 10 } },
  });

  it('needs 85% overall and 75% in every domain', () => {
    expect(isPass(record('a', 85, 8))).toBe(true);
    expect(isPass(record('a', 84))).toBe(false);
    expect(isPass(record('a', 95, 7))).toBe(false);
  });

  it('needs two different exams', () => {
    expect(isReady([record('a', 90), record('a', 95)])).toBe(false);
    expect(isReady([record('a', 90), record('b', 80)])).toBe(false);
    expect(isReady([record('a', 90), record('c', 86), record('c', 40)])).toBe(true);
    expect(passedExams([record('c', 86), record('a', 90)])).toEqual(['a', 'c']);
  });
});

it('rounds percentages without floating-point slips', async () => {
  const { percentOf } = await import('@/lib/exam');
  expect([29, 57, 58].map((right) => percentOf({ right, total: 100 }))).toEqual([29, 57, 58]);
});
