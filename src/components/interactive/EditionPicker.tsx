'use client';

import { useLocale } from 'next-intl';
import { useState } from 'react';
import type { Locale } from '@/i18n/routing';
import { EDITIONS, editionNames, lowestEdition, type Edition } from '@/lib/editions';
import { Panel } from './Panel';

type Props = { items: { need: string; edition: Edition }[] };

const en = {
  title: 'Find the lowest edition',
  needs: 'What the company needs',
  result: 'Lowest edition:',
  empty: 'Nothing is marked yet, so Standard is enough.',
  standard: 'Everything you marked is in Standard.',
  because: 'These need it:',
};

const texts: Record<Locale, typeof en> = {
  en,
  ru: {
    title: 'Найдите самый низкий edition',
    needs: 'Что нужно компании',
    result: 'Самый низкий edition:',
    empty: 'Пока ничего не отмечено, поэтому достаточно Standard.',
    standard: 'Всё, что вы отметили, есть в Standard.',
    because: 'Он нужен для этого:',
  },
  hy: {
    title: 'Գտիր ամենացածր edition-ը',
    needs: 'Ինչ է պետք ընկերությանը',
    result: 'Ամենացածր edition-ը՝',
    empty: 'Դեռ ոչինչ նշված չէ, ուստի Standard-ը բավական է։',
    standard: 'Այն ամենը, ինչ նշել ես, կա Standard-ում։',
    because: 'Այն պետք է սրա համար.',
  },
};

export function EditionPicker({ items }: Props) {
  const t = texts[useLocale()];
  const [marked, setMarked] = useState<ReadonlySet<number>>(new Set());
  const chosen = items.filter((_, i) => marked.has(i));
  const edition = lowestEdition(chosen.map((item) => item.edition));
  const deciding = chosen.filter((item) => item.edition === edition);

  function toggle(i: number) {
    const next = new Set(marked);
    if (!next.delete(i)) next.add(i);
    setMarked(next);
  }

  return (
    <Panel title={t.title}>
      <fieldset>
        <legend className="mb-2 text-sm font-medium">{t.needs}</legend>
        <div className="grid gap-x-6 sm:grid-cols-2">
          {items.map((item, i) => (
            <label key={item.need} className="flex min-h-11 cursor-pointer items-start gap-3 py-2.5">
              <input
                type="checkbox"
                checked={marked.has(i)}
                onChange={() => toggle(i)}
                className="mt-1 size-4 shrink-0 accent-primary"
              />
              <span>{item.need}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <ol className="mt-6 grid grid-cols-2 gap-1 sm:grid-cols-4" aria-hidden>
        {EDITIONS.map((name) => (
          <li
            key={name}
            className={`flex min-h-14 items-center justify-center rounded-sm border px-2 text-center text-sm ${
              name === edition ? 'border-primary bg-primary text-on-primary' : 'border-line bg-bg text-muted'
            }`}
          >
            {editionNames[name]}
          </li>
        ))}
      </ol>

      <div aria-live="polite" className="mt-5">
        <p>
          {t.result} <strong>{editionNames[edition]}</strong>
        </p>
        {edition === 'standard' ? (
          <p className="mt-2 text-muted">{chosen.length ? t.standard : t.empty}</p>
        ) : (
          <>
            <p className="mt-2 text-muted">{t.because}</p>
            <ul className="mt-1 list-disc pl-5">
              {deciding.map((item) => (
                <li key={item.need}>{item.need}</li>
              ))}
            </ul>
          </>
        )}
      </div>
    </Panel>
  );
}
