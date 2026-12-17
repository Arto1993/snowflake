import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  type Timestamp,
  where,
} from 'firebase/firestore';
import { localDay } from '@/lib/days';
import type { ExamId, ExamRecord, Score } from '@/lib/exam';
import { db } from '@/lib/firebase/client';
import { addAnswers } from '@/lib/mastery';
import { updateHistory, type QuestionHistory } from '@/lib/quiz';
import type { PastAttempt } from '@/lib/statistics';

/** One small document per user, so any page can show progress with a single read. */
export type UserStats = {
  /** Finished lessons and when they were finished. */
  lessons: Record<string, Timestamp>;
  modules: Record<string, { recent: string; answered: number }>;
  /** Domains whose test was finished, and when for the last time. */
  domains: Record<string, Timestamp>;
};

type Finished = { startedAt: number; seconds: number };
type Answer = { id: string; chosen: string[]; right: boolean };

/** A finished test with practice questions. */
export type Attempt = Finished & { answers: Answer[] } & (
    | { kind: 'module'; module: string }
    | { kind: 'domain'; domain: string }
    | { kind: 'diagnostic' | 'review' }
  );

export type ExamAttempt = Finished & {
  kind: 'exam';
  exam: ExamId;
  /** `module` is only for the statistics; it isn't stored with the answer. */
  answers: (Answer & { module: string; seconds: number })[];
  domains: Record<string, Score>;
};

export type PastExam = ExamRecord & Finished;

const statsRef = (uid: string) => doc(db, 'userStats', uid);
const historyRef = (uid: string) => doc(db, 'users', uid, 'review', 'questions');

export const withDefaults = (data: Partial<UserStats> | undefined): UserStats => ({
  lessons: data?.lessons ?? {},
  modules: data?.modules ?? {},
  domains: data?.domains ?? {},
});

export function watchStats(uid: string, onChange: (stats: UserStats) => void) {
  return onSnapshot(
    statsRef(uid),
    (snapshot) => onChange(withDefaults(snapshot.data())),
    (error) => console.error('Could not load progress', error),
  );
}

export function completeLesson(uid: string, lessonId: string) {
  return setDoc(
    statsRef(uid),
    { lessons: { [lessonId]: serverTimestamp() }, updatedAt: serverTimestamp() },
    { merge: true },
  );
}

/** The review plan, live: it changes as soon as a test is saved. */
export function watchHistory(uid: string, onChange: (history: QuestionHistory) => void) {
  return onSnapshot(
    historyRef(uid),
    (snapshot) => onChange(snapshot.data()?.items ?? {}),
    (error) => console.error('Could not load the review plan', error),
  );
}

export async function getHistory(uid: string): Promise<QuestionHistory> {
  return (await getDoc(historyRef(uid))).data()?.items ?? {};
}

/** "1.4-07" is a question of module "1.4". */
const moduleOfQuestion = (id: string) => id.slice(0, id.indexOf('-'));

/** The statistics of every module that got new answers. */
function addToModules(before: UserStats['modules'], answers: { module: string; right: boolean }[]): UserStats['modules'] {
  return Object.fromEntries(
    [...Map.groupBy(answers, (answer) => answer.module)].map(([module, items]) => [
      module,
      {
        recent: addAnswers(before[module]?.recent ?? '', items.map((item) => item.right)),
        answered: (before[module]?.answered ?? 0) + items.length,
      },
    ]),
  );
}

const attemptId = (attempt: Attempt) => {
  const about = attempt.kind === 'module' ? attempt.module : attempt.kind === 'domain' ? `domain-${attempt.domain}` : attempt.kind;
  return `${about}-${attempt.startedAt}`;
};

const closing = (answers: Answer[]) => ({
  right: answers.filter((answer) => answer.right).length,
  total: answers.length,
  finishedAt: serverTimestamp(),
});

/**
 * Stores a finished test, and updates the statistics and the review plan in one step.
 * The id comes from the start time, so saving the same test twice changes nothing.
 */
export function saveAttempt(uid: string, attempt: Attempt) {
  const attemptRef = doc(db, 'users', uid, 'attempts', attemptId(attempt));
  return runTransaction(db, async (transaction) => {
    const [saved, stats, history] = await Promise.all([
      transaction.get(attemptRef),
      transaction.get(statsRef(uid)),
      transaction.get(historyRef(uid)),
    ]);
    if (saved.exists()) return;

    const answers = attempt.answers.map(({ id, right }) => ({ module: moduleOfQuestion(id), right }));
    transaction.set(attemptRef, { ...attempt, ...closing(attempt.answers) });
    transaction.set(
      statsRef(uid),
      {
        modules: addToModules(withDefaults(stats.data()).modules, answers),
        ...(attempt.kind === 'domain' && { domains: { [attempt.domain]: serverTimestamp() } }),
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );
    transaction.set(historyRef(uid), {
      items: updateHistory(history.data()?.items ?? {}, attempt.answers, localDay(new Date())),
    });
  });
}

/**
 * Stores a finished mock exam. Its answers count towards the mastery of every module,
 * but its questions stay out of the practice history: they must not turn up in quizzes.
 */
export function saveExam(uid: string, exam: ExamAttempt) {
  const attemptRef = doc(db, 'users', uid, 'attempts', `exam-${exam.exam}-${exam.startedAt}`);
  return runTransaction(db, async (transaction) => {
    const [saved, stats] = await Promise.all([transaction.get(attemptRef), transaction.get(statsRef(uid))]);
    if (saved.exists()) return;

    // A skipped question costs a point in the exam, but says nothing about what the learner knows.
    const attempted = exam.answers.filter((answer) => answer.chosen.length > 0);
    transaction.set(attemptRef, {
      ...exam,
      answers: exam.answers.map(({ module: _, ...answer }) => answer),
      ...closing(exam.answers),
    });
    transaction.set(
      statsRef(uid),
      { modules: addToModules(withDefaults(stats.data()).modules, attempted), updatedAt: serverTimestamp() },
      { merge: true },
    );
  });
}

/** Every finished test of any kind, the latest first. */
export async function getAttempts(uid: string): Promise<PastAttempt[]> {
  const found = await getDocs(query(collection(db, 'users', uid, 'attempts'), orderBy('startedAt', 'desc')));
  return found.docs.map((item) => item.data() as PastAttempt);
}

/** Every finished mock exam, the latest first. */
export async function getExams(uid: string): Promise<PastExam[]> {
  const found = await getDocs(query(collection(db, 'users', uid, 'attempts'), where('kind', '==', 'exam')));
  return found.docs.map((item) => item.data() as PastExam).sort((a, b) => b.startedAt - a.startedAt);
}
