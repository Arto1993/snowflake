'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useRef } from 'react';
import type { Question } from '@/lib/questions';
import { isRight } from '@/lib/quiz';
import { OptionList } from './OptionList';

type Props = {
  question: Question;
  /** Option ids in the order they are shown. */
  order: string[];
  position: number;
  total: number;
  chosen: string[];
  checked: boolean;
  last: boolean;
  /** Without explanations the answer is accepted and the next question comes at once. */
  explain: boolean;
  onChoose: (chosen: string[]) => void;
  /** Accepts the ticked answer. */
  onAnswer: () => void;
  onNext: () => void;
  /** Accepts no answer at all. Without it the question can't be passed over. */
  onUnknown?: () => void;
};

export function QuestionCard({
  question,
  order,
  position,
  total,
  chosen,
  checked,
  last,
  explain,
  onChoose,
  onAnswer,
  onNext,
  onUnknown,
}: Props) {
  const t = useTranslations('quiz');
  const heading = useRef<HTMLHeadingElement>(null);
  const verdict = useRef<HTMLParagraphElement>(null);
  const single = question.choose === 1;
  const right = isRight(question, chosen);

  // Move keyboard and screen-reader users along with the quiz: to each new question, then its verdict.
  useEffect(() => {
    (checked ? verdict : heading).current?.focus();
  }, [checked]);

  return (
    <form
      className="max-w-3xl"
      onSubmit={(event) => {
        event.preventDefault();
        if (checked) onNext();
        else onAnswer();
      }}
    >
      <p className="text-sm text-muted tabular-nums">{t('question', { n: position, total })}</p>
      <div className="mt-2 flex gap-1" aria-hidden>
        {Array.from({ length: total }, (_, i) => (
          <span key={i} className={`h-1.5 grow rounded-sm ${i < position ? 'bg-primary' : 'bg-line'}`} />
        ))}
      </div>

      <h1 ref={heading} tabIndex={-1} id="question" className="mt-6 text-xl font-semibold outline-none sm:text-2xl">
        {question.text}
      </h1>
      <p className="mt-3 text-muted">{t('choose', { count: question.choose })}</p>

      <OptionList
        question={question}
        order={order}
        chosen={chosen}
        checked={checked}
        labelledBy="question"
        onChoose={onChoose}
      />

      {checked && (
        <p ref={verdict} tabIndex={-1} className="mt-6 text-lg font-semibold outline-none">
          {t(right ? 'right' : single ? 'wrong' : 'partly')}
        </p>
      )}
      <div className="mt-5 flex flex-wrap items-center gap-5">
        <button type="submit" className="btn-primary" disabled={!checked && chosen.length !== question.choose}>
          {t(explain && !checked ? 'check' : last ? 'finish' : 'next')}
        </button>
        {onUnknown && !checked && (
          <button type="button" className="btn-quiet" onClick={onUnknown}>
            {t('unknown')}
          </button>
        )}
        {checked && (
          <a href={question.docs} target="_blank" rel="noreferrer" className="link">
            {t('readMore')}
          </a>
        )}
      </div>
    </form>
  );
}
