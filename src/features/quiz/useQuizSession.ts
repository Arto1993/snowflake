'use client';

import { useCallback, useEffect, useState } from 'react';
import type { Question } from '@/lib/questions';
import { shuffle } from '@/lib/quiz';

/**
 * A quiz in progress. It keeps ids, not texts, so switching the language or
 * reloading the page continues from the same question.
 */
export type QuizSession = {
  startedAt: number;
  finishedAt?: number;
  saved?: boolean;
  index: number;
  /** Ticked options of the current question, before the answer is checked. */
  draft: string[];
  questions: { id: string; options: string[] }[];
  /** Checked answers; `answers[index]` exists once the current question is checked. */
  answers: string[][];
};

const storageKey = (quizId: string) => `quiz:${quizId}`;

export function loadQuiz(quizId: string): QuizSession | null {
  try {
    return JSON.parse(sessionStorage.getItem(storageKey(quizId)) ?? 'null');
  } catch {
    return null;
  }
}

/** `questions` are all the questions the quiz could have asked. */
export function useQuizSession(quizId: string, questions: Question[]) {
  const [session, setSession] = useState<QuizSession | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const saved = loadQuiz(quizId);
    const known = new Set(questions.map((question) => question.id));
    // Drop a session that refers to questions which no longer exist.
    setSession(saved?.questions.every((item) => known.has(item.id)) ? saved : null);
    setReady(true);
  }, [quizId, questions]);

  const update = useCallback(
    (change: Partial<QuizSession>, startedAt?: number) =>
      setSession((current) => {
        if (!current || (startedAt !== undefined && current.startedAt !== startedAt)) return current;
        const next = { ...current, ...change };
        sessionStorage.setItem(storageKey(quizId), JSON.stringify(next));
        return next;
      }),
    [quizId],
  );

  const start = useCallback(
    (picked: Question[]) => {
      const next: QuizSession = {
        startedAt: Date.now(),
        index: 0,
        draft: [],
        answers: [],
        questions: picked.map((question) => ({
          id: question.id,
          options: shuffle(question.options.map((option) => option.id)),
        })),
      };
      sessionStorage.setItem(storageKey(quizId), JSON.stringify(next));
      setSession(next);
    },
    [quizId],
  );

  const clear = useCallback(() => {
    sessionStorage.removeItem(storageKey(quizId));
    setSession(null);
  }, [quizId]);

  return { session, ready, start, update, clear };
}
