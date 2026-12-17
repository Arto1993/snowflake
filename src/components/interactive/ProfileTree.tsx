'use client';

import { useLocale } from 'next-intl';
import { formatNumber } from '@/lib/format';
import type { Operator } from '@/lib/queryProfile';

const words = {
  en: { rows: 'rows', tree: 'Steps, from the result down to the tables' },
  ru: { rows: 'строк', tree: 'Шаги, от результата вниз к таблицам' },
  hy: { rows: 'տող', tree: 'Քայլերը՝ արդյունքից ներքև դեպի աղյուսակներ' },
};

/** The operators of a profile as an indented list: what feeds a step is below it. */
export function ProfileTree({
  operators,
  selected,
  onSelect,
}: {
  operators: readonly Operator[];
  selected?: string;
  onSelect?: (id: string) => void;
}) {
  const locale = useLocale();
  const t = words[locale];
  const depth = (id: string): number => {
    const parent = operators.find((operator) => operator.inputs?.includes(id));
    return parent ? depth(parent.id) + 1 : 0;
  };

  return (
    <ul aria-label={t.tree} className="flex flex-col gap-2">
      {operators.map(({ id, type, detail, share, rows }) => {
        const body = (
          <>
            <span className="flex flex-wrap items-baseline justify-between gap-x-3">
              <span className="min-w-0 break-words">
                <strong>{type}</strong> {detail && <span className="text-sm text-muted">{detail}</span>}
              </span>
              <span className="tabular-nums">{share}%</span>
            </span>
            <span className="mt-1.5 block h-1.5 bg-line" aria-hidden>
              <span className="block h-full bg-primary" style={{ width: `${share}%` }} />
            </span>
            <span className="mt-1.5 block text-sm text-muted tabular-nums">
              ↑ {formatNumber(locale, rows)} {t.rows}
            </span>
          </>
        );
        const box = 'block w-full rounded border px-3 py-2.5 text-left';
        return (
          <li key={id} style={{ paddingLeft: `${depth(id) * 0.75}rem` }}>
            {onSelect ? (
              <button
                type="button"
                aria-pressed={selected === id}
                onClick={() => onSelect(id)}
                className={`${box} cursor-pointer border-line bg-surface hover:bg-tint aria-pressed:border-primary aria-pressed:bg-tint`}
              >
                {body}
              </button>
            ) : (
              <div className={`${box} border-line`}>{body}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
