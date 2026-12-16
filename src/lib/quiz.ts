import { lessonOf, type Question } from './questions';

/** What is remembered about each question: right answers in a row, and the day of the last answer. */
export type QuestionHistory = Record<string, { streak: number; on: string }>;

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
    next[id] = { streak: right ? (next[id]?.streak ?? 0) + 1 : 0, on: today };
  }
  return next;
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
