import type { Attempt, ExamAttempt } from '@/features/progress/progress';
import { modules } from './blueprint';
import { addDays, localDay } from './days';
import type { Score } from './exam';
import { mastery } from './mastery';

/** A stored attempt as the statistics see it. */
export type PastAttempt = { kind: (Attempt | ExamAttempt)['kind']; startedAt: number; seconds: number } & Score & {
    module?: string;
    domain?: string;
    exam?: string;
    answers: { chosen: string[]; right: boolean }[];
  };

/**
 * Answers that say something about the learner's knowledge. A question left blank in a mock exam
 * costs a point there, but doesn't count here or in the mastery of its module.
 */
export function counted({ kind, answers }: Pick<PastAttempt, 'kind' | 'answers'>): Score {
  const items = kind === 'exam' ? answers.filter((answer) => answer.chosen.length > 0) : answers;
  return { right: items.filter((answer) => answer.right).length, total: items.length };
}

const add = (a: Score, b: Score): Score => ({ right: a.right + b.right, total: a.total + b.total });
const none: Score = { right: 0, total: 0 };
const dayOf = (attempt: PastAttempt) => localDay(new Date(attempt.startedAt));

export function summarize(attempts: readonly PastAttempt[]) {
  return {
    answers: attempts.map(counted).reduce(add, none),
    seconds: attempts.reduce((sum, attempt) => sum + attempt.seconds, 0),
    days: new Set(attempts.map(dayOf)).size,
  };
}

/** Monday of the week a day belongs to. */
export function weekOf(day: string): string {
  const weekday = new Date(`${day}T00:00:00Z`).getUTCDay();
  return addDays(day, -((weekday + 6) % 7));
}

/** The last `count` weeks up to today, oldest first. Weeks without answers stay in, as gaps. */
export function byWeek(attempts: readonly PastAttempt[], today: string, count: number): ({ week: string } & Score)[] {
  const groups = Map.groupBy(attempts, (attempt) => weekOf(dayOf(attempt)));
  return Array.from({ length: count }, (_, i) => {
    const week = addDays(weekOf(today), 7 * (i + 1 - count));
    return { week, ...(groups.get(week) ?? []).map(counted).reduce(add, none) };
  });
}

type Progress = { lessons: Record<string, unknown>; modules: Record<string, { recent: string; answered: number }> };

/** The latest answers of one or many people, as a score. */
const latest = (items: readonly { recent: string }[]): Score =>
  items
    .map(({ recent }) => ({ right: recent.split('1').length - 1, total: recent.length }))
    .reduce(add, none);

export function learnerSummary({ lessons, modules: own }: Progress) {
  const items = Object.values(own);
  return {
    lessons: Object.keys(lessons).length,
    answered: items.reduce((sum, item) => sum + item.answered, 0),
    /** Over the latest answers of every module, like the mastery. */
    latest: latest(items),
  };
}

/** How everyone together does in each module, weakest first. Modules with too few answers are left out. */
export function weakestModules(people: readonly Progress[]) {
  return modules
    .map(({ id }) => {
      const items = people.flatMap((person) => person.modules[id] ?? []);
      return { id, people: items.length, ...mastery(items.map((item) => item.recent).join('')) };
    })
    .flatMap((item) => (item.percent === null ? [] : [{ ...item, percent: item.percent }]))
    .sort((a, b) => a.percent - b.percent || a.id.localeCompare(b.id));
}
