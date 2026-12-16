'use client';

import { useTranslations } from 'next-intl';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { useAuth } from '@/features/auth/AuthProvider';
import { SignInLink } from '@/features/auth/SignInLink';
import { saveAttempt } from '@/features/progress/progress';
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

  return (
    <div className="max-w-3xl">
      {title}
      <p className="mt-6 text-2xl font-semibold">{t('result', { right, total: results.length })}</p>
      <p className="mt-2 text-lg text-muted">{t(verdicts[levelOf(right, results.length)])}</p>
      <SaveStatus moduleId={moduleId} session={session} results={results} onSaved={onSaved} />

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

function SaveStatus({
  moduleId,
  session,
  results,
  onSaved,
}: Pick<Props, 'moduleId' | 'session' | 'results' | 'onSaved'>) {
  const t = useTranslations('quiz');
  const { user, status } = useAuth();
  const [failed, setFailed] = useState(false);
  const saving = useRef(false);
  const uid = user?.uid;
  const { startedAt, finishedAt, saved } = session;

  const save = useCallback(async () => {
    if (!uid || saving.current) return;
    saving.current = true;
    setFailed(false);
    try {
      await saveAttempt(uid, {
        kind: 'module',
        module: moduleId,
        startedAt,
        seconds: Math.round((finishedAt! - startedAt) / 1000),
        answers: results.map(({ question, chosen, right }) => ({ id: question.id, chosen, right })),
      });
      onSaved();
    } catch (error) {
      console.error('Could not save the quiz', error);
      setFailed(true);
    } finally {
      saving.current = false;
    }
  }, [uid, moduleId, startedAt, finishedAt, results, onSaved]);

  // Runs when the quiz ends, and again when a visitor comes back signed in.
  const pending = Boolean(uid) && !saved && !failed;
  useEffect(() => {
    if (pending) void save();
  }, [pending, save]);

  if (saved) return <p className="mt-4 text-sm text-muted">{t('saved')}</p>;
  if (status === 'signedOut') {
    return (
      <p className="mt-4">
        <SignInLink>{t('signIn')}</SignInLink>
      </p>
    );
  }
  if (!failed) return <p className="mt-4 text-sm text-muted">{t('saving')}</p>;
  return (
    <p role="alert" className="mt-4 flex items-center gap-3 text-danger">
      {t('saveError')}
      <button type="button" className="link min-h-11" onClick={save}>
        {t('retry')}
      </button>
    </p>
  );
}
