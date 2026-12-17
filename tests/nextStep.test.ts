import { expect, it } from 'vitest';
import { nextStep } from '@/lib/nextStep';

const ready = [
  { id: '1.1', lessons: [{ id: '1.1.1' }, { id: '1.1.2' }] },
  { id: '1.4', lessons: [{ id: '1.4.1' }] },
];
const all = { '1.1.1': 1, '1.1.2': 1, '1.4.1': 1 };
const strong = { recent: '1'.repeat(20) };
const weak = { recent: '0'.repeat(10) };
const mid = { recent: '1'.repeat(8) + '00' };

it.each([
  ['the first lesson', {}, {}, { kind: 'lesson', module: '1.1', lesson: '1.1.1' }],
  ['the quiz after the lessons', { '1.1.1': 1, '1.1.2': 1 }, {}, { kind: 'quiz', module: '1.1' }],
  ['the next module after the quiz', { '1.1.1': 1, '1.1.2': 1 }, { '1.1': weak }, { kind: 'lesson', module: '1.4', lesson: '1.4.1' }],
  ['the weakest module once all are tried', all, { '1.1': mid, '1.4': weak }, { kind: 'review', module: '1.4' }],
  ['nothing when all are solid', all, { '1.1': strong, '1.4': strong }, null],
])('suggests %s', (_, lessons, modules, step) => {
  expect(nextStep(ready, { lessons, modules, domains: { 1: 1 } })).toEqual(step);
});

it('suggests the domain test after the last module of a domain', () => {
  const two = [...ready, { id: '2.1', lessons: [{ id: '2.1.1' }] }];
  const stats = { lessons: all, modules: { '1.1': weak, '1.4': mid } };
  expect(nextStep(two, { ...stats, domains: {} })).toEqual({ kind: 'domain', domain: '1' });
  expect(nextStep(two, { ...stats, domains: { 1: 1 } })).toEqual({ kind: 'lesson', module: '2.1', lesson: '2.1.1' });
});

it('still suggests the quiz when only mock exams answered the module', () => {
  const lessons = { '1.1.1': 1, '1.1.2': 1 };
  const fromExams = { recent: '1'.repeat(12), quizzed: false };
  expect(nextStep(ready, { lessons, modules: { '1.1': fromExams }, domains: {} })).toEqual({ kind: 'quiz', module: '1.1' });
  const afterQuiz = { recent: '1'.repeat(12), quizzed: true };
  expect(nextStep(ready, { lessons, modules: { '1.1': afterQuiz }, domains: {} })).toEqual({
    kind: 'lesson',
    module: '1.4',
    lesson: '1.4.1',
  });
});
