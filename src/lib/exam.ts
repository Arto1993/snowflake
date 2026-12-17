import type { Locale } from '@/i18n/routing';
import { moduleOf } from './ids';
import { lessonOf, type Question } from './questions';
import { isRight, shuffle, type Result } from './quiz';

export const EXAMS = ['a', 'b', 'c'] as const;
export type ExamId = (typeof EXAMS)[number];

/** What an attempt needs to count towards "ready": overall, and in the weakest domain. */
export const PASS_PERCENT = 85;
export const DOMAIN_PERCENT = 75;

/**
 * A mock exam in progress. The clock is the start time, not a counter,
 * so closing the tab or reloading the page doesn't stop it.
 */
export type ExamSession = {
  /** Null for a visitor; the result then goes to whoever signs in to save it. */
  uid: string | null;
  /** The questions stay in this language until the end. */
  locale: Locale;
  /** The language the site was in before the start, to go back to. */
  home: Locale;
  startedAt: number;
  endsAt: number;
  finishedAt?: number;
  saved?: boolean;
  /** The question on screen, or null for the list of all questions. */
  index: number | null;
  /** When the question on screen was opened. */
  openedAt: number;
  questions: { id: string; options: string[] }[];
  chosen: Record<string, string[]>;
  flagged: string[];
  /** Milliseconds spent on each question. */
  spent: Record<string, number>;
};

export function createSession(
  questions: readonly Question[],
  who: Pick<ExamSession, 'uid' | 'locale' | 'home'>,
  minutes: number,
  now: number,
  random: () => number = Math.random,
): ExamSession {
  return {
    ...who,
    startedAt: now,
    endsAt: now + minutes * 60_000,
    index: 0,
    openedAt: now,
    questions: shuffle(questions, random).map((question) => ({
      id: question.id,
      options: shuffle(question.options.map((option) => option.id), random),
    })),
    chosen: {},
    flagged: [],
    spent: {},
  };
}

/** Adds the time since the question was opened. Nothing is counted after the end of the exam. */
function closeQuestion(session: ExamSession, now: number): ExamSession['spent'] {
  if (session.index === null) return session.spent;
  const { id } = session.questions[session.index]!;
  const time = Math.max(0, Math.min(now, session.endsAt) - session.openedAt);
  return { ...session.spent, [id]: (session.spent[id] ?? 0) + time };
}

export const openQuestion = (session: ExamSession, index: number | null, now: number): ExamSession => ({
  ...session,
  spent: closeQuestion(session, now),
  index,
  openedAt: now,
});

export const finish = (session: ExamSession, now: number): ExamSession => ({
  ...openQuestion(session, null, now),
  finishedAt: Math.min(now, session.endsAt),
});

/** A multiple-select question with only some of the answers ticked still needs attention. */
export const isAnswered = (question: Question, chosen: readonly string[] = []) =>
  chosen.length === question.choose;

export function gradeExam(session: ExamSession, byId: ReadonlyMap<string, Question>): Result[] {
  return session.questions.map(({ id }) => {
    const question = byId.get(id)!;
    const chosen = session.chosen[id] ?? [];
    return { question, chosen, right: isRight(question, chosen) };
  });
}

export type Score = { right: number; total: number };
export type ModuleScore = Score & { module: string; missed: string[] };

export const domainOf = (ref: string) => ref.slice(0, 1);

export function scoreByDomain(results: readonly Result[]): Record<string, Score> {
  const scores: Record<string, Score> = {};
  for (const { question, right } of results) {
    const score = (scores[domainOf(question.ref)] ??= { right: 0, total: 0 });
    score.total++;
    if (right) score.right++;
  }
  return scores;
}

/** Modules with mistakes, weakest first, with the sections behind the wrong answers. */
export function weakModules(results: readonly Result[]): ModuleScore[] {
  return [...Map.groupBy(results, (result) => moduleOf(lessonOf(result.question.ref)))]
    .map(([module, items]) => {
      const wrong = items.filter((item) => !item.right);
      return {
        module,
        right: items.length - wrong.length,
        total: items.length,
        missed: [...new Set(wrong.map((item) => item.question.ref))].sort(),
      };
    })
    .filter((score) => score.missed.length > 0)
    .sort((a, b) => a.right / a.total - b.right / b.total || b.total - a.total || a.module.localeCompare(b.module));
}

/** Rounded down, so 84.9% never looks like a pass. */
export const percentOf = ({ right, total }: Score) => Math.floor((right / total) * 100);

export type ExamRecord = Score & { exam: ExamId; domains: Record<string, Score> };

export const isPass = (record: Omit<ExamRecord, 'exam'>) =>
  percentOf(record) >= PASS_PERCENT &&
  Object.values(record.domains).every((score) => percentOf(score) >= DOMAIN_PERCENT);

/** Passing the same mock twice proves memory, not knowledge, so different ones are counted. */
export const passedExams = (records: readonly ExamRecord[]): ExamId[] =>
  EXAMS.filter((exam) => records.some((record) => record.exam === exam && isPass(record)));

export const isReady = (records: readonly ExamRecord[]) => passedExams(records).length >= 2;

/** 6900 → "1:55:00", and "4:05" in the last hour. */
export function formatClock(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const pad = (value: number) => String(value).padStart(2, '0');
  return hours > 0 ? `${hours}:${pad(minutes)}:${pad(totalSeconds % 60)}` : `${minutes}:${pad(totalSeconds % 60)}`;
}
