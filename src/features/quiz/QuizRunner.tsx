'use client';

import { useTranslations } from 'next-intl';
import { useMemo, useState, type ReactNode } from 'react';
import { Screen } from '@/components/Screen';
import { useAuth } from '@/features/auth/AuthProvider';
import { getHistory } from '@/features/progress/progress';
import type { Question } from '@/lib/questions';
import { isRight, type QuestionHistory, type Result } from '@/lib/quiz';
import { QuestionCard } from './QuestionCard';
import { useQuizSession, type QuizSession } from './useQuizSession';

export type Finished = {
  session: QuizSession;
  results: Result[];
  onSaved: () => void;
  onAgain: () => void;
};

type Props = {
  /** Names the session in this browser tab. */
  quizId: string;
  title: string;
  /** Shown above the start button. */
  lead: ReactNode;
  /** Every question that may be asked. */
  questions: Question[];
  pick: (questions: Question[], history: QuestionHistory) => Question[];
  /** Explain each answer at once, or only show everything at the end. */
  explain?: boolean;
  /** Offer “I don’t know”, so that a lucky guess doesn't pass for knowledge. */
  unknown?: boolean;
  children: (finished: Finished) => ReactNode;
};

/** Start, questions one by one, and then whatever result page the test has. */
export function QuizRunner({ quizId, title, lead, questions, pick, explain = true, unknown = false, children }: Props) {
  const t = useTranslations('quiz');
  const { user, status } = useAuth();
  const { session, ready, start, update, clear } = useQuizSession(quizId, questions);
  const [starting, setStarting] = useState(false);
  const byId = useMemo(() => new Map(questions.map((question) => [question.id, question])), [questions]);

  const results = useMemo<Result[]>(
    () =>
      session?.finishedAt
        ? session.questions.map((item, i) => {
            const question = byId.get(item.id)!;
            const chosen = session.answers[i] ?? [];
            return { question, chosen, right: isRight(question, chosen) };
          })
        : [],
    [session, byId],
  );

  async function begin() {
    setStarting(true);
    // Without the history the quiz still works; it just cannot bring back missed questions first.
    start(pick(questions, user ? await getHistory(user.uid).catch(() => ({})) : {}));
    setStarting(false);
  }

  if (!ready || !session) {
    return (
      <Screen key="start">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
        {ready && (
          <>
            <div className="mt-4 max-w-2xl text-lg text-muted">{lead}</div>
            <button
              type="button"
              className="btn-primary mt-8 w-full sm:w-auto"
              onClick={begin}
              disabled={starting || status === 'loading'}
            >
              {t('start')}
            </button>
          </>
        )}
      </Screen>
    );
  }

  if (session.finishedAt) {
    const { startedAt } = session;
    // Only this attempt is marked as saved, never one started after it.
    const onSaved = () => update({ saved: true }, startedAt);
    return <Screen key="done">{children({ session, results, onSaved, onAgain: clear })}</Screen>;
  }

  const { index, draft, answers } = session;
  const current = session.questions[index]!;
  const answer = answers[index];
  const last = index === session.questions.length - 1;
  const forward = () => (last ? { finishedAt: Date.now() } : { index: index + 1 });
  const accept = (chosen: string[]) =>
    update({ answers: [...answers, chosen], draft: [], ...(explain ? {} : forward()) });

  return (
    <QuestionCard
      key={current.id}
      question={byId.get(current.id)!}
      order={current.options}
      position={index + 1}
      total={session.questions.length}
      chosen={answer ?? draft}
      checked={answer !== undefined}
      last={last}
      explain={explain}
      onChoose={(chosen) => update({ draft: chosen })}
      onAnswer={() => accept(draft)}
      onNext={() => update(forward())}
      onUnknown={unknown ? () => accept([]) : undefined}
    />
  );
}
