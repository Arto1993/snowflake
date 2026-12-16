import {
  doc,
  getDoc,
  onSnapshot,
  runTransaction,
  serverTimestamp,
  setDoc,
  type Timestamp,
} from 'firebase/firestore';
import { db } from '@/lib/firebase/client';
import { addAnswers } from '@/lib/mastery';
import { updateHistory, type QuestionHistory } from '@/lib/quiz';

/** One small document per user, so any page can show progress with a single read. */
export type UserStats = {
  /** Finished lessons and when they were finished. */
  lessons: Record<string, Timestamp>;
  modules: Record<string, { recent: string; answered: number }>;
};

export type Attempt = {
  kind: 'module';
  module: string;
  startedAt: number;
  seconds: number;
  answers: { id: string; chosen: string[]; right: boolean }[];
};

const statsRef = (uid: string) => doc(db, 'userStats', uid);
const historyRef = (uid: string) => doc(db, 'users', uid, 'review', 'questions');

const withDefaults = (data: Partial<UserStats> | undefined): UserStats => ({
  lessons: data?.lessons ?? {},
  modules: data?.modules ?? {},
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

export async function getHistory(uid: string): Promise<QuestionHistory> {
  return (await getDoc(historyRef(uid))).data()?.items ?? {};
}

const localDay = (date: Date) =>
  [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part) => String(part).padStart(2, '0'))
    .join('-');

/**
 * Stores a finished quiz and updates the statistics in one step.
 * The id comes from the start time, so saving the same quiz twice changes nothing.
 */
export function saveAttempt(uid: string, attempt: Attempt) {
  const attemptRef = doc(db, 'users', uid, 'attempts', `${attempt.module}-${attempt.startedAt}`);
  return runTransaction(db, async (transaction) => {
    const [saved, stats, history] = await Promise.all([
      transaction.get(attemptRef),
      transaction.get(statsRef(uid)),
      transaction.get(historyRef(uid)),
    ]);
    if (saved.exists()) return;

    const before = withDefaults(stats.data()).modules[attempt.module];
    const right = attempt.answers.map((answer) => answer.right);

    transaction.set(attemptRef, {
      ...attempt,
      right: right.filter(Boolean).length,
      total: right.length,
      finishedAt: serverTimestamp(),
    });
    transaction.set(
      statsRef(uid),
      {
        modules: {
          [attempt.module]: {
            recent: addAnswers(before?.recent ?? '', right),
            answered: (before?.answered ?? 0) + right.length,
          },
        },
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );
    transaction.set(historyRef(uid), {
      items: updateHistory(history.data()?.items ?? {}, attempt.answers, localDay(new Date())),
    });
  });
}
