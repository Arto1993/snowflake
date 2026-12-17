'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useCallback, useState } from 'react';
import { saveExam } from '@/features/progress/progress';
import { SaveStatus } from '@/features/progress/SaveStatus';
import { OptionList } from '@/features/quiz/OptionList';
import { Link } from '@/i18n/navigation';
import { modules } from '@/lib/blueprint';
import {
  DOMAIN_PERCENT,
  formatClock,
  isPass,
  PASS_PERCENT,
  percentOf,
  scoreByDomain,
  weakModules,
  type ExamId,
  type ExamSession,
} from '@/lib/exam';
import { lessonHref, moduleOf } from '@/lib/ids';
import { lessonOf } from '@/lib/questions';
import type { Result } from '@/lib/quiz';
import { DomainScores } from './DomainScores';

type Props = {
  exam: ExamId;
  session: ExamSession;
  results: Result[];
  sections: Record<string, string>;
  onSaved: () => void;
  onAgain: () => void;
};

const refHref = (ref: string) => `${lessonHref(lessonOf(ref))}#${ref.split('#')[1]}`;
const seconds = (milliseconds = 0) => Math.round(milliseconds / 1000);

export function ExamResults({ exam, session, results, sections, onSaved, onAgain }: Props) {
  const t = useTranslations('exam');
  const locale = useLocale();
  const { startedAt, finishedAt, spent } = session;
  const total = results.length;
  const right = results.filter((result) => result.right).length;
  const domains = scoreByDomain(results);
  const percent = percentOf({ right, total });
  const weak = weakModules(results);
  const used = seconds(finishedAt! - startedAt);
  const passed = isPass({ right, total, domains });
  const empty = results.every((result) => result.chosen.length === 0);

  const save = useCallback(
    (uid: string) =>
      saveExam(uid, {
        kind: 'exam',
        exam,
        startedAt,
        seconds: seconds(finishedAt! - startedAt),
        domains: scoreByDomain(results),
        answers: results.map(({ question, chosen, right }) => ({
          id: question.id,
          module: moduleOf(lessonOf(question.ref)),
          chosen,
          right,
          seconds: seconds(spent[question.id]),
        })),
      }),
    [exam, startedAt, finishedAt, results, spent],
  );

  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
        {t('resultTitle', { exam: exam.toUpperCase() })}
      </h1>
      <p className="mt-6 text-5xl font-semibold tabular-nums">{percent}%</p>
      <p className="mt-2 text-lg">{t('score', { right, total })}</p>
      <p className="mt-2 text-lg text-muted">
        {passed
          ? t('passed', { percent: PASS_PERCENT, domain: DOMAIN_PERCENT })
          : percent >= PASS_PERCENT
            ? t('weakDomain', { domain: DOMAIN_PERCENT })
            : t('notYet', { percent: PASS_PERCENT })}
      </p>
      <p className="mt-2 text-muted">
        {t('time', { used: formatClock(used), average: formatClock(Math.round(used / total)) })}
      </p>
      {empty ? (
        <p className="mt-4 text-sm text-muted">{t('empty')}</p>
      ) : (
        <SaveStatus saved={session.saved} save={save} onSaved={onSaved} />
      )}

      <h2 className="mt-12 text-2xl font-semibold">{t('byDomain')}</h2>
      <DomainScores domains={domains} />

      {weak.length > 0 && (
        <>
          <h2 className="mt-12 text-2xl font-semibold">{t('toReview')}</h2>
          <p className="mt-2 text-muted">{t('toReviewLead')}</p>
          <ul className="mt-5 flex flex-col gap-4">
            {weak.map((score) => (
              <li key={score.module} className="panel p-5">
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="font-semibold">
                    {modules.find((module) => module.id === score.module)!.title[locale]}
                  </h3>
                  <span className="shrink-0 tabular-nums">
                    {score.right} / {score.total}
                  </span>
                </div>
                <ul className="mt-2 flex flex-col">
                  {score.missed.map((ref) => (
                    <li key={ref}>
                      <Link href={refHref(ref)} className="link inline-block py-1">
                        {sections[ref]}
                      </Link>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </>
      )}

      <Review session={session} results={results} sections={sections} />

      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/exam" className="btn-primary">
          {t('allExams')}
        </Link>
        <button type="button" className="btn-quiet" onClick={onAgain}>
          {t('again')}
        </button>
      </div>
    </div>
  );
}

const filters = ['wrong', 'flagged', 'slow', 'all'] as const;
type Filter = (typeof filters)[number];
const SLOWEST = 10;

function Review({ session, results, sections }: Pick<Props, 'session' | 'results' | 'sections'>) {
  const t = useTranslations();
  const items = results.map((result, i) => ({
    ...result,
    number: i + 1,
    order: session.questions[i]!.options,
    flagged: session.flagged.includes(result.question.id),
    time: session.spent[result.question.id] ?? 0,
  }));
  const lists: Record<Filter, typeof items> = {
    wrong: items.filter((item) => !item.right),
    flagged: items.filter((item) => item.flagged),
    slow: items.toSorted((a, b) => b.time - a.time).slice(0, SLOWEST),
    all: items,
  };
  const [filter, setFilter] = useState<Filter>(lists.wrong.length > 0 ? 'wrong' : 'all');

  return (
    <section>
      <h2 className="mt-12 text-2xl font-semibold">{t('exam.review')}</h2>
      <div className="mt-4 flex flex-wrap gap-2">
        {filters.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={item === filter}
            onClick={() => setFilter(item)}
            className="btn-quiet px-4 aria-pressed:border-primary aria-pressed:bg-tint"
          >
            {t(`exam.filters.${item}`)} <span className="ml-2 text-muted tabular-nums">{lists[item].length}</span>
          </button>
        ))}
      </div>
      <ul className="mt-5 flex flex-col gap-3">
        {lists[filter].map(({ question, chosen, right, number, order, time }) => (
          <li key={question.id}>
            <details className="panel">
              <summary className="cursor-pointer px-5 py-4 marker:text-muted">
                <span id={`text-${question.id}`} className="font-medium">
                  {number}. {question.text}
                </span>
                <span className="mt-1 block text-sm text-muted">
                  {t(right ? 'quiz.right' : chosen.length === 0 ? 'exam.skipped' : 'quiz.wrong')} ·{' '}
                  {formatClock(seconds(time))}
                </span>
              </summary>
              <div className="px-5 pb-5">
                <OptionList
                  question={question}
                  order={order}
                  chosen={chosen}
                  checked
                  labelledBy={`text-${question.id}`}
                />
                <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1">
                  <Link href={refHref(question.ref)} className="link">
                    {sections[question.ref]}
                  </Link>
                  <a href={question.docs} target="_blank" rel="noreferrer" className="link">
                    {t('quiz.readMore')}
                  </a>
                </p>
              </div>
            </details>
          </li>
        ))}
      </ul>
    </section>
  );
}
