'use client';

import { useTranslations } from 'next-intl';
import type { Question } from '@/lib/questions';

type Props = {
  question: Question;
  /** Option ids in the order they are shown. */
  order: string[];
  chosen: string[];
  /** Shows the right answers and why, and locks the choice. */
  checked?: boolean;
  labelledBy: string;
  onChoose?: (chosen: string[]) => void;
};

export function OptionList({ question, order, chosen, checked = false, labelledBy, onChoose }: Props) {
  const t = useTranslations('quiz');
  const single = question.choose === 1;

  function toggle(id: string) {
    if (single) onChoose?.([id]);
    else onChoose?.(chosen.includes(id) ? chosen.filter((item) => item !== id) : [...chosen, id]);
  }

  return (
    // A fieldset is as wide as its longest word unless told otherwise.
    <fieldset aria-labelledby={labelledBy} className="mt-5 flex min-w-0 flex-col gap-3">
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
                name={`answer-${question.id}`}
                className="mt-1.5 size-4 shrink-0 accent-primary"
                checked={picked}
                disabled={checked || full}
                onChange={() => toggle(id)}
              />
              <span className={option.code ? 'font-mono text-[0.95em] wrap-anywhere' : 'min-w-0'}>{option.text}</span>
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
  );
}
