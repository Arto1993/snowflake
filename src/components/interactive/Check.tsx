'use client';

import { useTranslations } from 'next-intl';
import { useState, type ReactNode } from 'react';

/** A quick true-or-false question at the end of a lesson. */
export function Check({
  statement,
  answer,
  children,
}: {
  statement: string;
  answer: boolean;
  children: ReactNode;
}) {
  const t = useTranslations('lesson');
  const [choice, setChoice] = useState<boolean | null>(null);

  return (
    <section className="panel my-4 p-5">
      <p className="font-medium">{statement}</p>
      <div className="mt-3 flex gap-2">
        {[true, false].map((value) => (
          <button
            key={String(value)}
            type="button"
            aria-pressed={choice === value}
            disabled={choice !== null}
            onClick={() => setChoice(value)}
            className="btn border border-line bg-surface enabled:hover:bg-tint aria-pressed:border-primary aria-pressed:bg-tint aria-pressed:opacity-100"
          >
            {t(value ? 'true' : 'false')}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        {choice !== null && (
          <div className="mt-3">
            <strong>{t(choice === answer ? 'right' : 'wrong')}</strong>
            {children}
          </div>
        )}
      </div>
    </section>
  );
}
