'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';
import { OptionList } from '@/features/quiz/OptionList';
import { formatClock, isAnswered, openQuestion, type ExamId, type ExamSession } from '@/lib/exam';
import type { Question } from '@/lib/questions';

type Props = {
  exam: ExamId;
  session: ExamSession;
  byId: ReadonlyMap<string, Question>;
  onChange: (session: ExamSession) => void;
  onFinish: () => void;
};

export function ExamRoom({ exam, session, byId, onChange, onFinish }: Props) {
  const t = useTranslations('exam');
  const { index, questions, chosen, flagged } = session;
  const open = (next: number | null) => onChange(openQuestion(session, next, Date.now()));
  const current = index === null ? null : questions[index]!;
  const marked = current !== null && flagged.includes(current.id);

  return (
    <div data-exam-running className="max-w-3xl">
      <div className="sticky top-0 z-10 -mx-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-line bg-bg px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 sm:mx-0 sm:px-0">
        <Clock endsAt={session.endsAt} onEnd={onFinish} />
        <p className="grow text-muted tabular-nums">
          {index === null
            ? t('name', { exam: exam.toUpperCase() })
            : t('position', { n: index + 1, total: questions.length })}
        </p>
        {current && (
          <>
            <button
              type="button"
              className="btn-quiet px-4 aria-pressed:border-primary aria-pressed:bg-tint"
              aria-pressed={marked}
              onClick={() =>
                onChange({
                  ...session,
                  flagged: marked ? flagged.filter((id) => id !== current.id) : [...flagged, current.id],
                })
              }
            >
              <Flag filled={marked} />
              {t('flag')}
            </button>
            <button type="button" className="btn-quiet px-4" onClick={() => open(null)}>
              {t('list')}
            </button>
          </>
        )}
      </div>

      {current && index !== null ? (
        <ExamQuestion
          key={current.id}
          question={byId.get(current.id)!}
          order={current.options}
          chosen={chosen[current.id] ?? []}
          onChoose={(answer) => onChange({ ...session, chosen: { ...chosen, [current.id]: answer } })}
          onPrevious={index > 0 ? () => open(index - 1) : undefined}
          onNext={() => open(index + 1 < questions.length ? index + 1 : null)}
          last={index + 1 === questions.length}
        />
      ) : (
        <QuestionMap session={session} byId={byId} onOpen={open} onFinish={onFinish} />
      )}
    </div>
  );
}

const WARNINGS = [1, 5, 10];

function Clock({ endsAt, onEnd }: { endsAt: number; onEnd: () => void }) {
  const t = useTranslations('exam');
  const [now, setNow] = useState(() => Date.now());
  const left = Math.max(0, Math.ceil((endsAt - now) / 1000));

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const over = left === 0;
  const end = useRef(onEnd);
  useEffect(() => {
    end.current = onEnd;
  });
  useEffect(() => {
    if (over) end.current();
  }, [over]);

  const warning = WARNINGS.find((minutes) => left <= minutes * 60);
  return (
    <div>
      <p role="timer" aria-label={t('timeLeft')} className={`text-xl font-semibold tabular-nums ${warning ? 'text-danger' : ''}`}>
        {formatClock(left)}
      </p>
      {/* Read out once at 10, 5 and 1 minute; the clock itself would never stop talking. */}
      <p role="status" className="text-sm text-danger empty:hidden">
        {warning && t('warning', { minutes: warning })}
      </p>
    </div>
  );
}

function ExamQuestion({
  question,
  order,
  chosen,
  last,
  onChoose,
  onPrevious,
  onNext,
}: {
  question: Question;
  order: string[];
  chosen: string[];
  last: boolean;
  onChoose: (chosen: string[]) => void;
  onPrevious?: () => void;
  onNext: () => void;
}) {
  const t = useTranslations();
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, []);

  return (
    <form
      className="mt-8"
      onSubmit={(event) => {
        event.preventDefault();
        onNext();
      }}
    >
      <h1 ref={heading} tabIndex={-1} id="question" className="text-xl font-semibold outline-none sm:text-2xl">
        {question.text}
      </h1>
      <p className="mt-3 text-muted">{t('quiz.choose', { count: question.choose })}</p>
      <OptionList question={question} order={order} chosen={chosen} labelledBy="question" onChoose={onChoose} />
      <div className="action-bar">
        {/* First in the code, so Enter moves forward and not back. */}
        <button type="submit" className="btn-primary order-2">
          {t(last ? 'exam.toList' : 'exam.next')}
        </button>
        <button type="button" className="btn-quiet order-1" onClick={onPrevious} disabled={!onPrevious}>
          {t('exam.previous')}
        </button>
      </div>
    </form>
  );
}

function QuestionMap({
  session,
  byId,
  onOpen,
  onFinish,
}: {
  session: ExamSession;
  byId: ReadonlyMap<string, Question>;
  onOpen: (index: number) => void;
  onFinish: () => void;
}) {
  const t = useTranslations('exam');
  const [confirming, setConfirming] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const finishButton = useRef<HTMLButtonElement>(null);
  const confirmed = useRef(false);
  const items = session.questions.map(({ id }) => ({
    id,
    answered: isAnswered(byId.get(id)!, session.chosen[id]),
    flagged: session.flagged.includes(id),
  }));
  const open = items.filter((item) => !item.answered).length;
  const firstOpen = items.findIndex((item) => !item.answered);

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, []);

  // Back on the button that asked, after “Continue working”.
  useEffect(() => {
    if (!confirming && confirmed.current) finishButton.current?.focus();
    confirmed.current = confirming;
  }, [confirming]);

  return (
    <section className="mt-8">
      <h1 ref={heading} tabIndex={-1} className="text-2xl font-semibold outline-none sm:text-3xl">
        {t('list')}
      </h1>
      <p className="mt-3 text-lg">
        {t('counts', { answered: items.length - open, open, flagged: session.flagged.length })}
      </p>
      <ol className="mt-6 grid grid-cols-[repeat(auto-fill,minmax(3rem,1fr))] gap-2">
        {items.map((item, i) => (
          <li key={item.id}>
            <button
              type="button"
              onClick={() => onOpen(i)}
              aria-label={[
                t('position', { n: i + 1, total: items.length }),
                t(item.answered ? 'answered' : 'open'),
                item.flagged && t('flagged'),
              ]
                .filter(Boolean)
                .join(', ')}
              className={`relative flex h-11 w-full items-center justify-center rounded-md border tabular-nums ${
                item.answered ? 'border-primary bg-primary text-on-primary' : 'border-line bg-surface hover:bg-tint'
              }`}
            >
              {i + 1}
              {item.flagged && (
                <span className="absolute top-1 right-1">
                  <Flag filled small />
                </span>
              )}
            </button>
          </li>
        ))}
      </ol>
      <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
        <li className="flex items-center gap-2">
          <span aria-hidden className="size-3.5 rounded-sm bg-primary" /> {t('answered')}
        </li>
        <li className="flex items-center gap-2">
          <span aria-hidden className="size-3.5 rounded-sm border border-line bg-surface" /> {t('open')}
        </li>
        <li className="flex items-center gap-2">
          <Flag filled small /> {t('flagged')}
        </li>
      </ul>

      {confirming ? (
        <div role="alert" className="mt-8 border-l-4 border-primary bg-tint px-4 py-4">
          <p className="font-medium">{open > 0 ? t('confirmOpen', { open }) : t('confirm')}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" className="btn-primary" onClick={onFinish} autoFocus>
              {t('finishNow')}
            </button>
            <button type="button" className="btn-quiet" onClick={() => setConfirming(false)}>
              {t('goOn')}
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-8 flex flex-wrap gap-3">
          {firstOpen >= 0 && (
            <button type="button" className="btn-primary" onClick={() => onOpen(firstOpen)}>
              {t('toOpen')}
            </button>
          )}
          <button
            ref={finishButton}
            type="button"
            className={firstOpen >= 0 ? 'btn-quiet' : 'btn-primary'}
            onClick={() => setConfirming(true)}
          >
            {t('finish')}
          </button>
        </div>
      )}
    </section>
  );
}

function Flag({ filled, small = false }: { filled: boolean; small?: boolean }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 16 16"
      className={small ? 'size-3' : 'mr-2 size-4'}
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
    >
      <path d="M3 15V2h9l-2 3.5L12 9H3" />
    </svg>
  );
}
