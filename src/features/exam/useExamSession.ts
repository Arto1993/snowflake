'use client';

import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/features/auth/AuthProvider';
import type { ExamId, ExamSession } from '@/lib/exam';

const storageKey = (exam: ExamId) => `exam:${exam}`;

/** Local storage, not session storage: closing the tab must not cost a two-hour exam. */
export function loadExam(exam: ExamId, uid: string | null): ExamSession | null {
  try {
    const session: ExamSession | null = JSON.parse(localStorage.getItem(storageKey(exam)) ?? 'null');
    // Someone else's exam on a shared computer stays out of sight.
    return session && (session.uid === null || session.uid === uid) ? session : null;
  } catch {
    return null;
  }
}

export function useExamSession(exam: ExamId, knownIds: ReadonlySet<string>) {
  const { user, status } = useAuth();
  const uid = user?.uid ?? null;
  const [session, setSession] = useState<ExamSession | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (status === 'loading') return;
    const read = () => {
      const saved = loadExam(exam, uid);
      // Drop a session that refers to questions which no longer exist.
      setSession(saved?.questions.every((item) => knownIds.has(item.id)) ? saved : null);
      setReady(true);
    };
    read();
    // Keeps two tabs with the same exam in step.
    const onStorage = (event: StorageEvent) => event.key === storageKey(exam) && read();
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [exam, uid, status, knownIds]);

  const store = useCallback(
    (next: ExamSession | null) => {
      if (next) localStorage.setItem(storageKey(exam), JSON.stringify(next));
      else localStorage.removeItem(storageKey(exam));
      setSession(next);
    },
    [exam],
  );

  /** Marks one attempt as saved, if it is still the one in this browser. */
  const markSaved = useCallback(
    (startedAt: number) => {
      let current: ExamSession | null = null;
      try {
        current = JSON.parse(localStorage.getItem(storageKey(exam)) ?? 'null');
      } catch {}
      if (current?.startedAt === startedAt) store({ ...current, saved: true });
    },
    [exam, store],
  );

  return { session, ready, uid, store, markSaved };
}
