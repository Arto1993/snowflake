'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Panel } from './Panel';

type Props = {
  /** Replaces the default heading when the choice is not about what to do. */
  title?: string;
  options: Record<string, string>;
  items: { text: string; answer: string; why: string }[];
};

/** Short situations with a choice of approach and an explanation after each answer. */
export function Scenarios({ title, options, items }: Props) {
  const t = useTranslations('lesson');
  const [chosen, setChosen] = useState<Record<number, string>>({});

  return (
    <Panel title={title ?? t('scenarios')}>
      <ol className="flex flex-col gap-7">
        {items.map((item, i) => {
          const choice = chosen[i];
          return (
            <li key={item.text}>
              <p>{item.text}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {Object.entries(options).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={choice === key}
                    onClick={() => setChosen({ ...chosen, [i]: key })}
                    className="btn border border-line bg-surface hover:bg-tint aria-pressed:border-primary aria-pressed:bg-tint"
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div aria-live="polite">
                {choice && (
                  <p className="mt-3">
                    <strong>{t(choice === item.answer ? 'right' : 'wrong')}</strong>{' '}
                    {choice === item.answer ? item.why : t('tryAgain')}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </Panel>
  );
}
