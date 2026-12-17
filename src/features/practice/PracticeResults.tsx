'use client';

import { useTranslations } from 'next-intl';
import { useCallback, type ReactNode } from 'react';
import { saveAttempt, type Attempt } from '@/features/progress/progress';
import { SaveStatus } from '@/features/progress/SaveStatus';
import type { Finished } from '@/features/quiz/QuizRunner';
import { AnswerReview } from './AnswerReview';

/** What makes one attempt different from another, such as `{ kind: 'domain', domain: '1' }`. */
export type About = { kind: 'domain'; domain: string } | { kind: 'diagnostic' } | { kind: 'review' };

type Props = Finished & {
  about: About;
  title: string;
  sections: Record<string, string>;
  /** Between the score and the list of mistakes. */
  children: ReactNode;
  /** Buttons at the end. */
  actions: ReactNode;
};

/** The frame every practice result shares: the score, saving, and the mistakes with explanations. */
export function PracticeResults({ about, title, session, results, sections, onSaved, children, actions }: Props) {
  const t = useTranslations();
  const { startedAt, finishedAt } = session;
  const right = results.filter((result) => result.right).length;
  const mistakes = results.map((result, i) => ({ ...result, i })).filter((result) => !result.right);
  const { kind } = about;
  const domain = about.kind === 'domain' ? about.domain : null;

  const save = useCallback(
    (uid: string) => {
      const common = {
        startedAt,
        seconds: Math.round((finishedAt! - startedAt) / 1000),
        answers: results.map(({ question, chosen, right }) => ({ id: question.id, chosen, right })),
      };
      const attempt: Attempt =
        domain !== null ? { ...common, kind: 'domain', domain } : { ...common, kind: kind as 'diagnostic' | 'review' };
      return saveAttempt(uid, attempt);
    },
    [kind, domain, startedAt, finishedAt, results],
  );

  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
      <p className="mt-6 text-2xl font-semibold">{t('quiz.result', { right, total: results.length })}</p>
      <SaveStatus saved={session.saved} save={save} onSaved={onSaved} />
      {children}
      {mistakes.length > 0 && (
        <section>
          <h2 className="mt-12 text-2xl font-semibold">{t('practice.mistakes')}</h2>
          <ul className="mt-5 flex flex-col gap-3">
            {mistakes.map(({ question, chosen, i }) => (
              <li key={question.id}>
                <AnswerReview
                  number={i + 1}
                  question={question}
                  order={session.questions[i]!.options}
                  chosen={chosen}
                  right={false}
                  section={sections[question.ref]!}
                />
              </li>
            ))}
          </ul>
        </section>
      )}
      <div className="mt-10 flex flex-wrap gap-3">{actions}</div>
    </div>
  );
}
