'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useRef } from 'react';
import type { Question } from '@/lib/questions';
import { isRight } from '@/lib/quiz';

type Props = {
  question: Question;
  /** Option ids in the order they are shown. */
  order: string[];
  position: number;
  total: number;
  chosen: string[];
  checked: boolean;
  last: boolean;
  onChoose: (chosen: string[]) => void;
  onCheck: () => void;
  onNext: () => void;
};

export function QuestionCard({
  question,
  order,
  position,
  total,
  chosen,
  checked,
  last,
  onChoose,
  onCheck,
  onNext,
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

  function toggle(id: string) {
    if (single) onChoose([id]);
    else onChoose(chosen.includes(id) ? chosen.filter((item) => item !== id) : [...chosen, id]);
  }

  return (
    <form
      className="max-w-3xl"
      onSubmit={(event) => {
        event.preventDefault();
        if (checked) onNext();
        else onCheck();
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

      <fieldset aria-labelledby="question" className="mt-5 flex flex-col gap-3">
        {order.map((id) => {
          const option = question.options.find((item) => item.id === id)!;
          const picked = chosen.includes(id);
          const full = !single && !picked && chosen.length >= question.choose;
          const mark = !checked
            ? 'border-line has-checked:border-primary has-checked:bg-tint'
            : option.correct
              ? 'border-level-strong border-2'
              : picked
                ? 'border-level-weak border-2'
                : 'border-line';
          return (
            <div key={id} className={`rounded-lg border bg-surface ${mark}`}>
              <label className="flex min-h-12 items-start gap-3 px-4 py-3 has-enabled:cursor-pointer">
                <input
                  type={single ? 'radio' : 'checkbox'}
                  name="answer"
                  className="mt-1.5 size-4 shrink-0 accent-primary"
                  checked={picked}
                  disabled={checked || full}
                  onChange={() => toggle(id)}
                />
                <span className={option.code ? 'font-mono text-[0.95em] wrap-anywhere' : ''}>{option.text}</span>
              </label>
              {checked && (
                <div className="px-4 pb-3 pl-11 text-sm">
                  {(option.correct || picked) && (
                    <p className="font-semibold">
                      {[picked && t('yours'), option.correct && t('correct')].filter(Boolean).join(' · ')}
                    </p>
                  )}
                  <p className="text-muted">{option.why}</p>
                </div>
              )}
            </div>
          );
        })}
      </fieldset>

      {checked && (
        <p ref={verdict} tabIndex={-1} className="mt-6 text-lg font-semibold outline-none">
          {t(right ? 'right' : single ? 'wrong' : 'partly')}
        </p>
      )}
      <div className="mt-5 flex flex-wrap items-center gap-5">
        <button type="submit" className="btn-primary" disabled={!checked && chosen.length !== question.choose}>
          {t(!checked ? 'check' : last ? 'finish' : 'next')}
        </button>
        {checked && (
          <a href={question.docs} target="_blank" rel="noreferrer" className="link">
            {t('readMore')}
          </a>
        )}
      </div>
    </form>
  );
}
