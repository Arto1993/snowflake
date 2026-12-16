'use client';

import { useLocale } from 'next-intl';
import { useState } from 'react';
import type { Locale } from '@/i18n/routing';
import { Panel } from './Panel';

// Top to bottom, the way the documentation draws them.
const LAYERS = ['services', 'compute', 'storage'] as const;
type Layer = (typeof LAYERS)[number];

type Props = {
  items: { action: string; layers: Layer[]; warehouse: boolean; why: string }[];
};

const en = {
  title: 'Which layers do the work?',
  action: 'Action',
  works: 'takes part',
  idle: 'not involved',
  needed: 'Your warehouse is needed.',
  notNeeded: 'Your warehouse is not needed.',
};

const texts: Record<Locale, typeof en> = {
  en,
  ru: {
    title: 'Какие слои работают?',
    action: 'Действие',
    works: 'участвует',
    idle: 'не участвует',
    needed: 'Ваш warehouse нужен.',
    notNeeded: 'Ваш warehouse не нужен.',
  },
  hy: {
    title: 'Ո՞ր շերտերն են աշխատում',
    action: 'Գործողություն',
    works: 'մասնակցում է',
    idle: 'չի մասնակցում',
    needed: 'Քո warehouse-ը պետք է։',
    notNeeded: 'Քո warehouse-ը պետք չէ։',
  },
};

const names: Record<Layer, string> = {
  services: 'Cloud services',
  compute: 'Compute',
  storage: 'Database storage',
};

export function LayerMap({ items }: Props) {
  const t = texts[useLocale()];
  const [index, setIndex] = useState(0);
  const current = items[index]!;

  return (
    <Panel title={t.title}>
      <div className="grid gap-6 sm:grid-cols-2">
        <div role="group" aria-label={t.action} className="flex flex-col gap-2">
          {items.map((item, i) => (
            <button
              key={item.action}
              type="button"
              aria-pressed={i === index}
              onClick={() => setIndex(i)}
              className="min-h-11 rounded-md border border-line bg-surface px-4 py-2 text-left transition-colors hover:bg-tint aria-pressed:border-primary aria-pressed:bg-tint"
            >
              {item.action}
            </button>
          ))}
        </div>

        <div aria-live="polite">
          <ol className="flex flex-col gap-2">
            {LAYERS.map((layer) => {
              const works = current.layers.includes(layer);
              return (
                <li
                  key={layer}
                  className={`flex min-h-16 flex-wrap items-center justify-between gap-x-4 rounded-sm border px-4 py-2 ${
                    works ? 'border-primary bg-primary text-on-primary' : 'border-line bg-bg text-muted'
                  }`}
                >
                  <span className="font-medium">{names[layer]}</span>
                  <span className="text-sm">{works ? t.works : t.idle}</span>
                </li>
              );
            })}
          </ol>
          <p className="mt-4">
            <strong>{current.warehouse ? t.needed : t.notNeeded}</strong> {current.why}
          </p>
        </div>
      </div>
    </Panel>
  );
}
