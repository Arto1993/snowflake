import { addDays } from './days';
import { lessonOf, type Question } from './questions';

/** Days between the repetitions of a missed question. After the last one it is considered learned. */
export const REVIEW_STEPS = [1, 3, 7, 14] as const;

/** What is remembered about a question: right answers in a row, and the day of the last answer. */
type PastAnswers = {
  streak: number;
  on: string;
  /** Only for a missed question until it is learned: its place in REVIEW_STEPS and the day to repeat it. */
  step?: number;
  due?: string;
};
export type QuestionHistory = Record<string, PastAnswers>;

export type Result = { question: Question; chosen: string[]; right: boolean };

export function shuffle<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j]!, result[i]!];
  }
  return result;
}

/** Missed last time first, then never seen, then the ones answered right the fewest times in a row. */
const priority = (question: Question, history: QuestionHistory) => {
  const past = history[question.id];
  if (!past) return 1;
  return past.streak === 0 ? 0 : 1 + past.streak;
};

/**
 * Picks questions for a quiz, taking turns between the module's lessons.
 * Without that, a short quiz could skip a lesson and say nothing about it.
 */
export function pickQuestions(
  questions: readonly Question[],
  count: number,
  history: QuestionHistory = {},
  random: () => number = Math.random,
): Question[] {
  const byLesson = Map.groupBy(shuffle(questions, random), (question) => lessonOf(question.ref));
  const queues = shuffle([...byLesson.values()], random).map((queue) =>
    queue.sort((a, b) => priority(a, history) - priority(b, history)),
  );
  const picked: Question[] = [];
  while (picked.length < count && queues.some((queue) => queue.length > 0)) {
    for (const queue of queues) {
      const next = queue.shift();
      if (next && picked.length < count) picked.push(next);
    }
  }
  return shuffle(picked, random);
}

/** As in the exam, a multiple-select answer counts only when it is completely right. */
export function isRight(question: Question, chosen: readonly string[]): boolean {
  return question.options.every((option) => option.correct === chosen.includes(option.id));
}

export function updateHistory(
  history: QuestionHistory,
  answers: { id: string; right: boolean }[],
  today: string,
): QuestionHistory {
  const next = { ...history };
  for (const { id, right } of answers) {
    const past = next[id];
    next[id] = { streak: right ? (past?.streak ?? 0) + 1 : 0, on: today, ...nextReview(past, right, today) };
  }
  return next;
}

function nextReview(past: PastAnswers | undefined, right: boolean, today: string): Pick<PastAnswers, 'step' | 'due'> {
  if (!right) return { step: 0, due: addDays(today, REVIEW_STEPS[0]) };
  if (past?.due === undefined) return {};
  const { step = 0, due } = past;
  // A right answer too soon after the mistake shows short-term memory, so the plan stays as it was.
  if (today < due) return { step, due };
  const days = REVIEW_STEPS[step + 1];
  return days === undefined ? {} : { step: step + 1, due: addDays(today, days) };
}

/** Ids of the questions to repeat today, the longest waiting first. */
export function dueQuestions(history: QuestionHistory, today: string): string[] {
  return Object.entries(history)
    .filter(([, { due }]) => due !== undefined && due <= today)
    .sort(([a, x], [b, y]) => x.due!.localeCompare(y.due!) || a.localeCompare(b))
    .map(([id]) => id);
}

/** The next day with something to repeat, if any question is waiting. */
export function nextReviewDay(history: QuestionHistory, today: string): string | null {
  const days = Object.values(history).flatMap(({ due }) => (due !== undefined && due > today ? [due] : []));
  return days.sort()[0] ?? null;
}

export type LessonScore = { lesson: string; right: number; total: number; missed: string[] };

/** Result per lesson, weakest first, with the sections (`ref`) behind the wrong answers. */
export function scoreByLesson(results: readonly Result[]): LessonScore[] {
  return [...Map.groupBy(results, (result) => lessonOf(result.question.ref))]
    .map(([lesson, items]) => {
      const wrong = items.filter((item) => !item.right);
      return {
        lesson,
        right: items.length - wrong.length,
        total: items.length,
        missed: [...new Set(wrong.map((item) => item.question.ref))],
      };
    })
    .sort((a, b) => a.right / a.total - b.right / b.total || a.lesson.localeCompare(b.lesson));
}
