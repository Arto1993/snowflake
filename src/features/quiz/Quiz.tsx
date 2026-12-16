'use client';

import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';
import { useAuth } from '@/features/auth/AuthProvider';
import { getHistory } from '@/features/progress/progress';
import type { Question } from '@/lib/questions';
import { isRight, type Result } from '@/lib/quiz';
import type { Section } from '@/lib/sections';
import { QUIZ_LENGTH } from './length';
import { QuestionCard } from './QuestionCard';
import { Results } from './Results';
import { useQuizSession } from './useQuizSession';

export type QuizLesson = { id: string; title: string; sections: Section[] };

type Props = {
  moduleId: string;
  moduleTitle: string;
  questions: Question[];
  lessons: QuizLesson[];
};

export function Quiz({ moduleId, moduleTitle, questions, lessons }: Props) {
  const t = useTranslations('quiz');
  const { user, status } = useAuth();
  const { session, ready, start, update, clear } = useQuizSession(moduleId, questions);
  const [starting, setStarting] = useState(false);

  const byId = useMemo(() => new Map(questions.map((question) => [question.id, question])), [questions]);

  async function begin() {
    setStarting(true);
    // Without the history the quiz still works; it just cannot bring back missed questions first.
    start(user ? await getHistory(user.uid).catch(() => ({})) : {});
    setStarting(false);
  }

  const title = (
    <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
      {t('title', { module: moduleTitle })}
    </h1>
  );

  if (!ready) return title;

  if (!session) {
    return (
      <>
        {title}
        <p className="mt-4 max-w-2xl text-lg text-muted">{t('lead', { count: QUIZ_LENGTH })}</p>
        <button
          type="button"
          className="btn-primary mt-8"
          onClick={begin}
          disabled={starting || status === 'loading'}
        >
          {t('start')}
        </button>
      </>
    );
  }

  if (session.finishedAt) {
    const results: Result[] = session.questions.map((item, i) => {
      const question = byId.get(item.id)!;
      const chosen = session.answers[i] ?? [];
      return { question, chosen, right: isRight(question, chosen) };
    });
    return (
      <Results
        moduleId={moduleId}
        title={title}
        session={session}
        results={results}
        lessons={lessons}
        onSaved={() => update({ saved: true })}
        onAgain={clear}
      />
    );
  }

  const current = session.questions[session.index]!;
  const question = byId.get(current.id)!;
  const answer = session.answers[session.index];
  const last = session.index === session.questions.length - 1;

  return (
    <QuestionCard
      key={question.id}
      question={question}
      order={current.options}
      position={session.index + 1}
      total={session.questions.length}
      chosen={answer ?? session.draft}
      checked={answer !== undefined}
      last={last}
      onChoose={(draft) => update({ draft })}
      onCheck={() => update({ answers: [...session.answers, session.draft], draft: [] })}
      onNext={() => update(last ? { finishedAt: Date.now() } : { index: session.index + 1 })}
    />
  );
}
