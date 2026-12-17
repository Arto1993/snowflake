'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useMemo, useState } from 'react';
import { RequireAuth } from '@/features/auth/RequireAuth';
import { forgetQuestions } from '@/features/progress/progress';
import { QuizRunner } from '@/features/quiz/QuizRunner';
import { loadQuiz } from '@/features/quiz/useQuizSession';
import { Link } from '@/i18n/navigation';
import { localDay } from '@/lib/days';
import { weakModules } from '@/lib/exam';
import { formatDay } from '@/lib/format';
import { dueQuestions, nextReviewDay, type QuestionHistory } from '@/lib/quiz';
import { BankStatus } from './BankStatus';
import { REVIEW_LENGTH } from './length';
import { PracticeResults } from './PracticeResults';
import { useBank } from './useBank';
import { useHistory } from './useHistory';
import { WeakModules } from './WeakModules';

type Sections = Record<string, string>;

/** Missed questions that are due today. */
export function Review({ sections }: { sections: Sections }) {
  return <RequireAuth>{({ user }) => <ReviewPlan key={user.uid} uid={user.uid} sections={sections} />}</RequireAuth>;
}

function ReviewPlan({ uid, sections }: { uid: string; sections: Sections }) {
  const t = useTranslations('practice');
  const { history, failed, reload } = useHistory(uid);
  if (!history) return <BankStatus title={t('reviewTitle')} failed={failed} retry={reload} />;
  return <ReviewTest uid={uid} history={history} sections={sections} reload={reload} />;
}

function ReviewTest({
  uid,
  history,
  sections,
  reload,
}: {
  uid: string;
  history: QuestionHistory;
  sections: Sections;
  reload: () => void;
}) {
  const t = useTranslations('practice');
  const quizId = `review:${uid}`;
  // A review already under way in this tab goes on with its own questions.
  const [underWay] = useState(() => loadQuiz(quizId)?.questions.map((item) => item.id) ?? null);
  const today = localDay(new Date());
  const planned = useMemo(() => dueQuestions(history, today), [history, today]);
  // Every module with something due, so that questions removed from the course can be told apart.
  const moduleIds = useMemo(
    () => [...new Set([...planned, ...(underWay ?? [])].map((id) => id.slice(0, id.indexOf('-'))))].sort(),
    [planned, underWay],
  );
  const bank = useBank(moduleIds);
  const byId = useMemo(() => new Map(bank.questions?.map((question) => [question.id, question])), [bank.questions]);
  const gone = useMemo(
    () => (bank.questions ? Object.keys(history).filter((id) => !byId.has(id) && moduleIds.includes(id.slice(0, id.indexOf('-')))) : []),
    [bank.questions, byId, history, moduleIds],
  );
  // A question that left the course is never answered again, so it would stay due forever.
  useEffect(() => {
    if (gone.length > 0) forgetQuestions(uid, gone).catch((error) => console.error('Could not tidy the review plan', error));
  }, [uid, gone]);
  const due = useMemo(() => planned.filter((id) => byId.has(id)), [planned, byId]);
  const ids = useMemo(() => underWay?.filter((id) => byId.has(id)) ?? due.slice(0, REVIEW_LENGTH), [underWay, due, byId]);
  const questions = useMemo(() => ids.flatMap((id) => byId.get(id) ?? []), [byId, ids]);
  const title = t('reviewTitle');

  if (planned.length === 0 && !underWay) return <NothingDue title={title} next={nextReviewDay(history, today)} />;
  if (!bank.questions) return <BankStatus title={title} failed={bank.failed} retry={bank.retry} />;
  if (questions.length === 0) return <NothingDue title={title} next={nextReviewDay(history, today)} />;

  return (
    <QuizRunner
      quizId={quizId}
      title={title}
      lead={t('reviewLead', { count: questions.length, due: due.length })}
      questions={questions}
      pick={(all) => all}
    >
      {(finished) => {
        const weak = weakModules(finished.results);
        return (
          <PracticeResults
            {...finished}
            about={{ kind: 'review' }}
            title={title}
            sections={sections}
            actions={
              <>
                <Link href="/dashboard" className="btn-primary">
                  {t('toDashboard')}
                </Link>
                <button
                  type="button"
                  className="btn-quiet"
                  onClick={() => {
                    finished.onAgain();
                    reload();
                  }}
                >
                  {t('reviewMore')}
                </button>
              </>
            }
          >
            <p className="mt-4 text-lg text-muted">{t(weak.length > 0 ? 'reviewMissed' : 'reviewClean')}</p>
            {weak.length > 0 && <WeakModules scores={weak} sections={sections} />}
          </PracticeResults>
        );
      }}
    </QuizRunner>
  );
}

function NothingDue({ title, next }: { title: string; next: string | null }) {
  const t = useTranslations('practice');
  const locale = useLocale();
  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
      <p className="mt-4 text-xl font-semibold">{t('reviewNone')}</p>
      <p className="mt-1 max-w-2xl text-muted">
        {next ? t('reviewNext', { day: formatDay(locale, next) }) : t('reviewEmpty')}
      </p>
      <Link href="/dashboard" className="btn-primary mt-8">
        {t('toDashboard')}
      </Link>
    </>
  );
}
