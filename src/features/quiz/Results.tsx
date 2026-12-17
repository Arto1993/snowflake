'use client';

import { useTranslations } from 'next-intl';
import { useCallback, type ReactNode } from 'react';
import { saveAttempt } from '@/features/progress/progress';
import { SaveStatus } from '@/features/progress/SaveStatus';
import { Link } from '@/i18n/navigation';
import { lessonHref, moduleHref } from '@/lib/ids';
import { levelOf } from '@/lib/mastery';
import { scoreByLesson, type Result } from '@/lib/quiz';
import type { QuizLesson } from './Quiz';
import type { QuizSession } from './useQuizSession';

type Props = {
  moduleId: string;
  title: ReactNode;
  session: QuizSession;
  results: Result[];
  lessons: QuizLesson[];
  onSaved: () => void;
  onAgain: () => void;
};

const verdicts = { weak: 'verdictWeak', mid: 'verdictMid', strong: 'verdictStrong' } as const;

export function Results({ moduleId, title, session, results, lessons, onSaved, onAgain }: Props) {
  const t = useTranslations('quiz');
  const right = results.filter((result) => result.right).length;
  const scores = scoreByLesson(results);
  const { startedAt, finishedAt } = session;

  const save = useCallback(
    (uid: string) =>
      saveAttempt(uid, {
        kind: 'module',
        module: moduleId,
        startedAt,
        seconds: Math.round((finishedAt! - startedAt) / 1000),
        answers: results.map(({ question, chosen, right }) => ({ id: question.id, chosen, right })),
      }),
    [moduleId, startedAt, finishedAt, results],
  );

  return (
    <div className="max-w-3xl">
      {title}
      <p className="mt-6 text-2xl font-semibold">{t('result', { right, total: results.length })}</p>
      <p className="mt-2 text-lg text-muted">{t(verdicts[levelOf(right, results.length)])}</p>
      <SaveStatus saved={session.saved} save={save} onSaved={onSaved} />

      <h2 className="mt-10 text-xl font-semibold">{t('byLesson')}</h2>
      <ul className="mt-4 flex flex-col gap-4">
        {scores.map((score) => {
          const lesson = lessons.find((item) => item.id === score.lesson)!;
          return (
            <li key={score.lesson} className="panel p-5">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="font-semibold">{lesson.title}</h3>
                <span className="shrink-0 tabular-nums">
                  {score.right} / {score.total}
                </span>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-sm bg-line" aria-hidden>
                <div
                  className="h-full bg-primary"
                  style={{ width: `${(score.right / score.total) * 100}%` }}
                />
              </div>
              {score.missed.length === 0 ? (
                <p className="mt-3 text-sm text-muted">{t('perfect')}</p>
              ) : (
                <div className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                  <span className="text-sm text-muted">{t('review')}</span>
                  {score.missed.map((ref) => {
                    const id = ref.split('#')[1];
                    return (
                      <Link key={ref} href={`${lessonHref(score.lesson)}#${id}`} className="link">
                        {lesson.sections.find((section) => section.id === id)?.title}
                      </Link>
                    );
                  })}
                </div>
              )}
            </li>
          );
        })}
      </ul>

      <div className="mt-8 flex flex-wrap gap-3">
        <button type="button" className="btn-primary" onClick={onAgain}>
          {t('again')}
        </button>
        <Link href={moduleHref(moduleId)} className="btn-quiet">
          {t('back')}
        </Link>
      </div>
    </div>
  );
}
