'use client';

import { sendEmailVerification, type User } from 'firebase/auth';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { authErrorKey, type AuthErrorKey } from '@/features/auth/errors';
import { RequireAuth } from '@/features/auth/RequireAuth';
import { Readiness } from '@/features/exam/Readiness';
import { PartitionMap } from '@/features/course/PartitionMap';
import { useStats } from '@/features/progress/useStats';
import { Link } from '@/i18n/navigation';
import { daysUntil } from '@/lib/days';
import { formatDay } from '@/lib/format';
import { lessonHref, quizHref } from '@/lib/ids';
import { nextStep } from '@/lib/nextStep';

/** A module whose lessons are written, with titles in the current language. */
export type ReadyModule = { id: string; title: string; lessons: { id: string; title: string }[] };

export function Dashboard({ ready }: { ready: ReadyModule[] }) {
  const t = useTranslations('dashboard');
  const stats = useStats();
  const recent = Object.fromEntries(
    Object.entries(stats?.modules ?? {}).map(([id, module]) => [id, module.recent]),
  );

  return (
    <RequireAuth>
      {({ user, profile }) => (
        <div className="flex flex-col gap-10">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            {profile.displayName ? t('title', { name: profile.displayName }) : t('titleNoName')}
          </h1>
          {!user.emailVerified && <VerifyEmail user={user} />}
          <NextStep ready={ready} />
          <ExamDate date={profile.examDate} />
          <section className="panel flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
            <div className="max-w-2xl">
              <h2 className="mb-1 text-muted">{t('readyTitle')}</h2>
              <Readiness />
            </div>
            <Link href="/exam" className="btn-quiet">
              {t('toExams')}
            </Link>
          </section>
          <section>
            <h2 className="text-2xl font-semibold">{t('progressTitle')}</h2>
            <p className="mt-2 mb-8 text-muted">{t('progressLead')}</p>
            <PartitionMap recent={recent} legend />
          </section>
        </div>
      )}
    </RequireAuth>
  );
}

function NextStep({ ready }: { ready: ReadyModule[] }) {
  const t = useTranslations('dashboard');
  const stats = useStats();
  if (!stats) return null;

  const step = nextStep(ready, stats);
  const module = ready.find((item) => item.id === step?.module);
  const label =
    step?.kind === 'lesson'
      ? module?.lessons.find((lesson) => lesson.id === step.lesson)?.title
      : t(step?.kind === 'review' ? 'nextReview' : 'nextQuiz', { module: module?.title ?? '' });

  return (
    <section>
      <h2 className="text-muted">{t('nextTitle')}</h2>
      {step ? (
        <Link
          href={step.kind === 'lesson' ? lessonHref(step.lesson) : quizHref(step.module)}
          className="btn-primary mt-2"
        >
          {label}
        </Link>
      ) : (
        <>
          <p className="mt-1 text-xl font-semibold">{t('nextNone')}</p>
          <Link href="/exam" className="btn-primary mt-3">
            {t('nextExam')}
          </Link>
        </>
      )}
    </section>
  );
}

function VerifyEmail({ user }: { user: User }) {
  const t = useTranslations();
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<AuthErrorKey | null>(null);

  async function resend() {
    setError(null);
    try {
      await sendEmailVerification(user);
      setSent(true);
    } catch (failure) {
      setError(authErrorKey(failure));
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-l-4 border-primary bg-tint px-4 py-3">
      <p>{t('dashboard.verify', { email: user.email ?? '' })}</p>
      {sent ? (
        <p role="status">{t('dashboard.resent')}</p>
      ) : (
        <button type="button" className="link min-h-11" onClick={resend}>
          {t('dashboard.resend')}
        </button>
      )}
      {error && (
        <p role="alert" className="text-danger">
          {t(`auth.errors.${error}`)}
        </p>
      )}
    </div>
  );
}

function ExamDate({ date }: { date: string | null }) {
  const t = useTranslations('dashboard');
  const locale = useLocale();
  const days = date ? daysUntil(date) : null;

  return (
    <section className="panel flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
      <div>
        <h2 className="text-muted">{t('examTitle')}</h2>
        <p className="mt-1 text-xl font-semibold">
          {days === null ? t('examNone') : days < 0 ? t('examPast') : t('examDays', { days })}
        </p>
        {date && (
          <p className="text-muted">
            {formatDay(locale, date)}
          </p>
        )}
      </div>
      <Link href="/profile" className="btn-quiet">
        {t(date ? 'changeDate' : 'setDate')}
      </Link>
    </section>
  );
}
