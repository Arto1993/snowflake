'use client';

import { sendEmailVerification, type User } from 'firebase/auth';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { authErrorKey, type AuthErrorKey } from '@/features/auth/errors';
import { RequireAuth } from '@/features/auth/RequireAuth';
import { useHistory } from '@/features/practice/useHistory';
import { Readiness } from '@/features/exam/Readiness';
import { PartitionMap } from '@/features/course/PartitionMap';
import { useStats } from '@/features/progress/useStats';
import { Link } from '@/i18n/navigation';
import { blueprint } from '@/lib/blueprint';
import { daysUntil, localDay } from '@/lib/days';
import { formatDay } from '@/lib/format';
import { domainHref, lessonHref, quizHref } from '@/lib/ids';
import { nextStep, type Step } from '@/lib/nextStep';
import { dueQuestions, nextReviewDay } from '@/lib/quiz';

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
        <div className="flex flex-col gap-6 sm:gap-10">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            {profile.displayName ? t('title', { name: profile.displayName }) : t('titleNoName')}
          </h1>
          {!user.emailVerified && <VerifyEmail user={user} />}
          <NextStep ready={ready} />
          <TodaysReview uid={user.uid} />
          <ExamDate date={profile.examDate} />
          <section className="panel flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
            <div className="max-w-2xl">
              <h2 className="mb-1 text-muted">{t('readyTitle')}</h2>
              <Readiness />
            </div>
            <Link href="/exam" className="btn-quiet w-full sm:w-auto">
              {t('toExams')}
            </Link>
          </section>
          <section>
            <h2 className="text-2xl font-semibold">{t('progressTitle')}</h2>
            <p className="mt-2 mb-8 text-muted">{t('progressLead')}</p>
            <PartitionMap recent={recent} legend />
            <Link href="/statistics" className="btn-quiet mt-8 w-full sm:w-auto">
              {t('toStatistics')}
            </Link>
          </section>
        </div>
      )}
    </RequireAuth>
  );
}

function NextStep({ ready }: { ready: ReadyModule[] }) {
  const t = useTranslations('dashboard');
  const locale = useLocale();
  const stats = useStats();
  if (!stats) return null;

  const step = nextStep(ready, stats);
  const started = Object.keys(stats.lessons).length > 0 || Object.keys(stats.modules).length > 0;

  function describe(step: Step): { href: string; label: string } {
    if (step.kind === 'domain') {
      const domain = blueprint.domains.find((item) => item.id === step.domain)!;
      return { href: domainHref(domain.id), label: t('nextDomain', { domain: domain.title[locale] }) };
    }
    const module = ready.find((item) => item.id === step.module)!;
    if (step.kind === 'lesson') {
      return { href: lessonHref(step.lesson), label: module.lessons.find(({ id }) => id === step.lesson)!.title };
    }
    return {
      href: quizHref(module.id),
      label: t(step.kind === 'review' ? 'nextReview' : 'nextQuiz', { module: module.title }),
    };
  }
  const next = step && describe(step);

  return (
    <section className="panel border-primary/40 p-5 sm:p-6">
      <h2 className="text-muted">{t('nextTitle')}</h2>
      {next ? (
        <>
          <Link href={next.href} className="btn-primary mt-2 w-full sm:w-auto">
            {next.label}
          </Link>
          {!started && (
            <p className="mt-3 max-w-2xl text-muted">
              {t('diagnosticHint')}{' '}
              <Link href="/diagnostic" className="link">
                {t('toDiagnostic')}
              </Link>
            </p>
          )}
        </>
      ) : (
        <>
          <p className="mt-1 text-xl font-semibold">{t('nextNone')}</p>
          <Link href="/exam" className="btn-primary mt-3 w-full sm:w-auto">
            {t('nextExam')}
          </Link>
        </>
      )}
    </section>
  );
}

function TodaysReview({ uid }: { uid: string }) {
  const t = useTranslations('dashboard');
  const locale = useLocale();
  const { history, failed, reload } = useHistory(uid);
  const today = localDay(new Date());
  const due = history ? dueQuestions(history, today).length : 0;
  const next = history && nextReviewDay(history, today);

  return (
    <section className="panel flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
      <div className="max-w-2xl">
        <h2 className="text-muted">{t('reviewTitle')}</h2>
        {failed ? (
          <p role="alert" className="mt-1 text-danger">
            {t('reviewError')}
          </p>
        ) : (
          history && (
            <>
              <p className="mt-1 text-xl font-semibold">{t('reviewDue', { count: due })}</p>
              <p className="mt-1 text-muted">
                {due === 0 && next ? t('reviewNext', { day: formatDay(locale, next) }) : t('reviewRule')}
              </p>
            </>
          )
        )}
      </div>
      {failed && (
        <button type="button" className="btn-quiet w-full sm:w-auto" onClick={reload}>
          {t('reviewRetry')}
        </button>
      )}
      {due > 0 && (
        <Link href="/review" className="btn-primary w-full sm:w-auto">
          {t('toReview')}
        </Link>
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
      <Link href="/profile" className="btn-quiet w-full sm:w-auto">
        {t(date ? 'changeDate' : 'setDate')}
      </Link>
    </section>
  );
}
