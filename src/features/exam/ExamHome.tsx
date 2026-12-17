'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { useAuth } from '@/features/auth/AuthProvider';
import { SignInLink } from '@/features/auth/SignInLink';
import type { PastExam } from '@/features/progress/progress';
import { Link } from '@/i18n/navigation';
import { localDay } from '@/lib/days';
import { EXAMS, formatClock, isPass, percentOf, type ExamId } from '@/lib/exam';
import { formatDay } from '@/lib/format';
import { Readiness } from './Readiness';
import { useExams } from './useExams';
import { loadExam } from './useExamSession';

/** The mock exams to choose from, and how the earlier ones went. */
export function ExamHome() {
  const t = useTranslations('exam');
  const { user, status } = useAuth();
  const past = useExams();
  const uid = user?.uid ?? null;
  const [running, setRunning] = useState<ExamId[]>([]);

  useEffect(() => {
    setRunning(
      EXAMS.filter((exam) => {
        const session = loadExam(exam, uid);
        return session !== null && !session.finishedAt;
      }),
    );
  }, [uid]);

  return (
    <>
      <ul className="mt-8 grid gap-4 sm:grid-cols-3">
        {EXAMS.map((exam) => {
          const tries = past?.filter((item) => item.exam === exam) ?? [];
          const best = tries.length > 0 ? Math.max(...tries.map(percentOf)) : null;
          return (
            <li key={exam} className="panel flex flex-col items-start p-5">
              <h2 className="text-xl font-semibold">{t('name', { exam: exam.toUpperCase() })}</h2>
              <p className="mt-1 mb-5 grow text-muted">
                {running.includes(exam) ? t('running') : best === null ? t('notTried') : t('best', { percent: best })}
              </p>
              <Link href={`/exam/${exam}`} className={running.includes(exam) ? 'btn-primary' : 'btn-quiet'}>
                {t(running.includes(exam) ? 'continue' : 'choose')}
              </Link>
            </li>
          );
        })}
      </ul>

      {status === 'signedOut' && (
        <p className="mt-8">
          {t('guest')} <SignInLink>{t('guestSignIn')}</SignInLink>
        </p>
      )}
      {past && (
        <section className="mt-12">
          <h2 className="mb-3 text-2xl font-semibold">{t('readyTitle')}</h2>
          <Readiness />
          {past.length > 0 && <History past={past} />}
        </section>
      )}
    </>
  );
}

function History({ past }: { past: PastExam[] }) {
  const t = useTranslations('exam');
  const locale = useLocale();
  return (
    <>
      <h2 className="mt-12 text-2xl font-semibold">{t('history')}</h2>
      <ul className="mt-4 max-w-3xl divide-y divide-line border-y border-line">
        {past.map((item) => (
          <li key={item.startedAt} className="flex flex-wrap items-baseline gap-x-5 gap-y-1 py-3">
            <span className="font-medium">{t('name', { exam: item.exam.toUpperCase() })}</span>
            <span className="text-muted">{formatDay(locale, localDay(new Date(item.startedAt)))}</span>
            <span className="grow text-muted tabular-nums">{formatClock(item.seconds)}</span>
            {isPass(item) && <span className="text-sm text-muted">✓ {t('passedShort')}</span>}
            <strong className="tabular-nums">{percentOf(item)}%</strong>
          </li>
        ))}
      </ul>
    </>
  );
}
