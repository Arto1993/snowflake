'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useCallback, useState } from 'react';
import { Figures } from '@/components/Figures';
import { LevelBar } from '@/components/LevelBar';
import { LoadError } from '@/components/LoadError';
import { RequireAuth } from '@/features/auth/RequireAuth';
import { getAttempts } from '@/features/progress/progress';
import { useStats } from '@/features/progress/useStats';
import { Link } from '@/i18n/navigation';
import { blueprint, modules } from '@/lib/blueprint';
import { localDay } from '@/lib/days';
import { percentOf, type Score } from '@/lib/exam';
import { formatDay, formatNumber, formatShortDay } from '@/lib/format';
import { moduleHref } from '@/lib/ids';
import { mastery } from '@/lib/mastery';
import { byWeek, summarize, type PastAttempt } from '@/lib/statistics';
import { useLoad } from '@/lib/useLoad';

const WEEKS = 8;
const FIRST_ATTEMPTS = 20;

export function Statistics() {
  const t = useTranslations('statistics');
  return (
    <RequireAuth>
      {({ user }) => (
        <>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{t('title')}</h1>
          <Content uid={user.uid} />
        </>
      )}
    </RequireAuth>
  );
}

function Content({ uid }: { uid: string }) {
  const t = useTranslations();
  const { data: attempts, failed, reload } = useLoad(useCallback(() => getAttempts(uid), [uid]));

  if (failed) return <LoadError retry={reload}>{t('statistics.loadError')}</LoadError>;
  if (!attempts) {
    return (
      <p role="status" className="mt-4 text-muted">
        {t('common.loading')}
      </p>
    );
  }
  if (attempts.length === 0) {
    return (
      <>
        <p className="mt-4 max-w-2xl text-lg text-muted">{t('statistics.empty')}</p>
        <Link href="/course" className="btn-primary mt-8">
          {t('statistics.toCourse')}
        </Link>
      </>
    );
  }
  return (
    <div className="mt-8 flex flex-col gap-12">
      <Summary attempts={attempts} />
      <Weeks attempts={attempts} />
      <Modules />
      <History attempts={attempts} />
    </div>
  );
}

function useDuration() {
  const t = useTranslations('statistics');
  return (seconds: number) => {
    const all = Math.ceil(seconds / 60);
    return t('duration', { hours: Math.floor(all / 60), minutes: all % 60 });
  };
}

function Summary({ attempts }: { attempts: PastAttempt[] }) {
  const t = useTranslations('statistics');
  const locale = useLocale();
  const duration = useDuration();
  const { answers, seconds, days } = summarize(attempts);

  return (
    <section>
      <Figures
        items={[
          { label: t('answers'), value: formatNumber(locale, answers.total) },
          { label: t('right'), value: answers.total > 0 ? `${percentOf(answers)}%` : '—' },
          { label: t('time'), value: duration(seconds) },
          { label: t('days'), value: formatNumber(locale, days) },
        ]}
      />
      {attempts.some((attempt) => attempt.kind === 'exam') && (
        <p className="mt-4 text-sm text-muted">{t('rule')}</p>
      )}
    </section>
  );
}

function Weeks({ attempts }: { attempts: PastAttempt[] }) {
  const t = useTranslations('statistics');
  const locale = useLocale();
  const weeks = byWeek(attempts, localDay(new Date()), WEEKS);

  const describe = ({ week, right, total }: { week: string } & Score) => {
    const day = formatShortDay(locale, week);
    return total > 0 ? t('week', { day, right, total }) : t('weekNone', { day });
  };

  return (
    <section>
      <h2 className="text-2xl font-semibold">{t('weeksTitle')}</h2>
      <p className="mt-2 text-muted">{t('weeksLead')}</p>
      <ol className="mt-6 flex max-w-2xl gap-0.5">
        {weeks.map((week) => {
          const percent = week.total > 0 ? percentOf(week) : null;
          return (
            <li key={week.week} tabIndex={0} aria-label={describe(week)} className="group relative min-w-0 grow basis-0">
              <div aria-hidden>
                <div className="flex h-44 flex-col items-center justify-end border-b border-line group-hover:bg-tint">
                  {percent !== null && (
                    <>
                      <span className="mb-1 text-sm tabular-nums">{percent}%</span>
                      <span
                        className="w-5 rounded-t-sm bg-primary sm:w-6"
                        // The label above the tallest column needs its own room.
                        style={{ height: `${percent * 0.84}%` }}
                      />
                    </>
                  )}
                </div>
                <p className="mt-2 text-center text-xs text-muted tabular-nums">{formatShortDay(locale, week.week)}</p>
              </div>
              <span
                aria-hidden
                className="panel pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden w-36 -translate-x-1/2 px-3 py-2 text-center text-sm group-first:left-0 group-first:translate-x-0 group-last:right-0 group-last:left-auto group-last:translate-x-0 group-hover:block group-focus:block"
              >
                {describe(week)}
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function Modules() {
  const t = useTranslations();
  const locale = useLocale();
  const stats = useStats();
  if (!stats) return null;

  return (
    <section>
      <h2 className="text-2xl font-semibold">{t('statistics.modulesTitle')}</h2>
      <p className="mt-2 text-muted">{t('statistics.modulesLead')}</p>
      <ul className="mt-6 grid gap-x-10 gap-y-5 md:grid-cols-2">
        {modules.map(({ id, title }) => {
          const { level, percent } = mastery(stats.modules[id]?.recent);
          return (
            <li key={id}>
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="min-w-0">
                  <span className="mr-2 text-muted tabular-nums">{id}</span>
                  <Link href={moduleHref(id)} className="link">
                    {title[locale]}
                  </Link>
                </h3>
                {percent !== null && <strong className="shrink-0 tabular-nums">{percent}%</strong>}
              </div>
              <LevelBar percent={percent ?? 0} level={level} />
              <p className="mt-1 text-sm text-muted">
                {t(`mastery.${level}`)} · {t('statistics.answered', { count: stats.modules[id]?.answered ?? 0 })}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function History({ attempts }: { attempts: PastAttempt[] }) {
  const t = useTranslations('statistics');
  const locale = useLocale();
  const duration = useDuration();
  const [all, setAll] = useState(false);

  const nameOf = (attempt: PastAttempt) =>
    modules.find(({ id }) => id === attempt.module)?.title[locale] ??
    blueprint.domains.find(({ id }) => id === attempt.domain)?.title[locale] ??
    attempt.exam?.toUpperCase() ??
    '';

  return (
    <section>
      <h2 className="text-2xl font-semibold">{t('historyTitle')}</h2>
      <ul className="mt-4 max-w-3xl">
        {(all ? attempts : attempts.slice(0, FIRST_ATTEMPTS)).map((attempt) => {
          const start = new Date(attempt.startedAt);
          const time = `${start.getHours()}`.padStart(2, '0') + ':' + `${start.getMinutes()}`.padStart(2, '0');
          return (
            <li key={`${attempt.kind}-${attempt.startedAt}`} className="flex justify-between gap-4 border-b border-line py-3">
              <div className="min-w-0">
                <p>{t(`kinds.${attempt.kind}`, { name: nameOf(attempt) })}</p>
                <p className="text-sm text-muted">
                  {formatDay(locale, localDay(start))}, {time} · {duration(attempt.seconds)}
                </p>
              </div>
              <p className="shrink-0 text-right tabular-nums">
                <strong>{percentOf(attempt)}%</strong>
                <span className="block text-sm text-muted">
                  {attempt.right} / {attempt.total}
                </span>
              </p>
            </li>
          );
        })}
      </ul>
      {!all && attempts.length > FIRST_ATTEMPTS && (
        <button type="button" className="btn-quiet mt-5" onClick={() => setAll(true)}>
          {t('showAll', { count: attempts.length })}
        </button>
      )}
    </section>
  );
}
