'use client';

import { useCallback, useEffect, useState } from 'react';
import type { Question } from '@/lib/questions';
import { pickQuestions, shuffle, type QuestionHistory } from '@/lib/quiz';
import { QUIZ_LENGTH } from './length';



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

const storageKey = (moduleId: string) => `quiz:${moduleId}`;

function load(moduleId: string, questions: Question[]): QuizSession | null {
  try {
    const session = JSON.parse(sessionStorage.getItem(storageKey(moduleId)) ?? 'null');
    const known = new Set(questions.map((question) => question.id));
    // Drop a session that refers to questions which no longer exist.
    return session?.questions.every((item: { id: string }) => known.has(item.id)) ? session : null;
  } catch {
    return null;
  }
}

export function useQuizSession(moduleId: string, questions: Question[]) {
  const [session, setSession] = useState<QuizSession | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setSession(load(moduleId, questions));
    setReady(true);
  }, [moduleId, questions]);

  const update = useCallback(
    (change: Partial<QuizSession>) =>
      setSession((current) => {
        if (!current) return current;
        const next = { ...current, ...change };
        sessionStorage.setItem(storageKey(moduleId), JSON.stringify(next));
        return next;
      }),
    [moduleId],
  );

  const start = useCallback(
    (history: QuestionHistory) => {
      const next: QuizSession = {
        startedAt: Date.now(),
        index: 0,
        draft: [],
        answers: [],
        questions: pickQuestions(questions, QUIZ_LENGTH, history).map((question) => ({
          id: question.id,
          options: shuffle(question.options.map((option) => option.id)),
        })),
      };
      sessionStorage.setItem(storageKey(moduleId), JSON.stringify(next));
      setSession(next);
    },
    [moduleId, questions],
  );

  const clear = useCallback(() => {
    sessionStorage.removeItem(storageKey(moduleId));
    setSession(null);
  }, [moduleId]);

  return { session, ready, start, update, clear };
}
