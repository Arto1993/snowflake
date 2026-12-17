'use client';

import { useLocale, useTranslations } from 'next-intl';
import { Figures } from '@/components/Figures';
import { LevelBar } from '@/components/LevelBar';
import { LoadError } from '@/components/LoadError';
import { RequireAuth } from '@/features/auth/RequireAuth';
import { lessonCount, modules } from '@/lib/blueprint';
import { addDays, localDay } from '@/lib/days';
import { percentOf, type Score } from '@/lib/exam';
import { formatDay, formatNumber } from '@/lib/format';
import { learnerSummary, weakestModules } from '@/lib/statistics';
import { useLoad } from '@/lib/useLoad';
import { getLearners, type Learner } from './admin';
import { useIsAdmin } from './useIsAdmin';

const WEAKEST = 5;

export function Admin() {
  const t = useTranslations();
  const admin = useIsAdmin();
  return (
    <RequireAuth>
      {() => (
        <>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{t('admin.title')}</h1>
          {admin === null && (
            <p role="status" className="mt-4 text-muted">
              {t('common.loading')}
            </p>
          )}
          {admin === false && <p className="mt-4 text-lg text-muted">{t('admin.denied')}</p>}
          {admin && <Overview />}
        </>
      )}
    </RequireAuth>
  );
}

const percentText = (score: Score) => (score.total > 0 ? `${percentOf(score)}%` : '—');

function Overview() {
  const t = useTranslations();
  const locale = useLocale();
  const { data: learners, failed, reload } = useLoad(getLearners);

  if (failed) return <LoadError retry={reload}>{t('admin.loadError')}</LoadError>;
  if (!learners) {
    return (
      <p role="status" className="mt-4 text-muted">
        {t('common.loading')}
      </p>
    );
  }

  const summaries = learners.map(({ stats }) => learnerSummary(stats));
  const latest = summaries.reduce<Score>(
    (sum, item) => ({ right: sum.right + item.latest.right, total: sum.total + item.latest.total }),
    { right: 0, total: 0 },
  );
  // Today and the six days before it.
  const since = addDays(localDay(new Date()), -6);
  const active = learners.filter(({ profile }) => localDay(profile.lastActiveAt.toDate()) >= since).length;
  const weakest = weakestModules(learners.map(({ stats }) => stats)).slice(0, WEAKEST);

  return (
    <div className="mt-8 flex flex-col gap-12">
      <section>
        <Figures
          items={[
            { label: t('admin.users'), value: formatNumber(locale, learners.length) },
            { label: t('admin.active'), value: formatNumber(locale, active) },
            {
              label: t('admin.answers'),
              value: formatNumber(locale, summaries.reduce((sum, item) => sum + item.answered, 0)),
            },
            { label: t('admin.average'), value: percentText(latest) },
          ]}
        />
        <p className="mt-4 text-sm text-muted">{t('admin.averageRule')}</p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold">{t('admin.weakest')}</h2>
        {weakest.length === 0 && <p className="mt-2 text-muted">{t('admin.weakestNone')}</p>}
        <ul className="mt-5 flex max-w-2xl flex-col gap-5">
          {weakest.map(({ id, percent, level, people }) => (
            <li key={id}>
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="min-w-0">
                  <span className="mr-2 text-muted tabular-nums">{id}</span>
                  {modules.find((module) => module.id === id)!.title[locale]}
                </h3>
                <strong className="shrink-0 tabular-nums">{percent}%</strong>
              </div>
              <LevelBar percent={percent} level={level} />
              <p className="mt-1 text-sm text-muted">{t('admin.people', { count: people })}</p>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="text-2xl font-semibold">{t('admin.list')}</h2>
        <LearnerTable learners={learners} />
      </section>
    </div>
  );
}

function LearnerTable({ learners }: { learners: Learner[] }) {
  const t = useTranslations('admin');
  const locale = useLocale();
  const number = 'py-3 pl-5 text-right tabular-nums';
  return (
    <div className="mt-4 overflow-x-auto" tabIndex={0} role="region" aria-label={t('list')}>
      <table className="w-full text-left whitespace-nowrap">
        <thead className="border-b-2 border-line text-sm">
          <tr>
            <th scope="col" className="py-2 font-semibold">{t('name')}</th>
            <th scope="col" className="py-2 pl-5 font-semibold">{t('lastActive')}</th>
            <th scope="col" className="py-2 pl-5 text-right font-semibold">{t('lessons')}</th>
            <th scope="col" className="py-2 pl-5 text-right font-semibold">{t('answers')}</th>
            <th scope="col" className="py-2 pl-5 text-right font-semibold">{t('result')}</th>
            <th scope="col" className="py-2 pl-5 font-semibold">{t('examDate')}</th>
          </tr>
        </thead>
        <tbody>
          {learners.map(({ uid, profile, stats }) => {
            const summary = learnerSummary(stats);
            return (
              <tr key={uid} className="border-b border-line">
                <th scope="row" className="max-w-52 truncate py-3 font-medium">
                  {profile.displayName || t('noName')}
                </th>
                <td className="py-3 pl-5">{formatDay(locale, localDay(profile.lastActiveAt.toDate()))}</td>
                <td className={number}>
                  {summary.lessons} / {lessonCount}
                </td>
                <td className={number}>{formatNumber(locale, summary.answered)}</td>
                <td className={number}>{percentText(summary.latest)}</td>
                <td className="py-3 pl-5">{profile.examDate ? formatDay(locale, profile.examDate) : '—'}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
