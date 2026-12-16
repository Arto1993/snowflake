'use client';

import { useLocale } from 'next-intl';
import { useState } from 'react';
import type { Locale } from '@/i18n/routing';
import { formatNumber } from '@/lib/format';
import { creditsUsed } from '@/lib/warehouse';
import { Panel } from './Panel';

const en = {
  title: 'Medium warehouse, 3 clusters, 2 hours',
  mode: 'Mode',
  hour: 'Hour {n}',
  cluster: 'Cluster {n}',
  clusterHours: 'Cluster-hours',
  credits: 'Credits',
  maximized: 'In Maximized mode every cluster runs the whole time, so there is nothing to switch.',
  autoScale: 'The first cluster always runs, because the minimum is 1. Switch the others on and off.',
  minutes: 'minutes {from}–{to}',
  goal: 'That is the 14-credit example from the text.',
};

const texts: Record<Locale, typeof en> = {
  en,
  ru: {
    title: 'Medium warehouse, 3 кластера, 2 часа',
    mode: 'Режим',
    hour: 'Час {n}',
    cluster: 'Кластер {n}',
    clusterHours: 'Кластеро-часы',
    credits: 'Credits',
    maximized: 'В режиме Maximized все кластеры работают всё время, поэтому переключать нечего.',
    autoScale: 'Первый кластер работает всегда, потому что минимум равен 1. Включайте и выключайте остальные.',
    minutes: 'минуты {from}–{to}',
    goal: 'Это пример из текста на 14 credits.',
  },
  hy: {
    title: 'Medium warehouse, 3 կլաստեր, 2 ժամ',
    mode: 'Ռեժիմ',
    hour: 'Ժամ {n}',
    cluster: 'Կլաստեր {n}',
    clusterHours: 'Կլաստեր-ժամ',
    credits: 'Credit',
    maximized: 'Maximized ռեժիմում բոլոր կլաստերներն ամբողջ ժամանակն աշխատում են, ուստի փոխելու բան չկա։',
    autoScale: 'Առաջին կլաստերը միշտ աշխատում է, որովհետև նվազագույնը 1 է։ Միացրու և անջատիր մյուսները։',
    minutes: '{from}–{to} րոպեներ',
    goal: 'Սա տեքստի 14 credit-ի օրինակն է։',
  },
};

const fill = (text: string, values: Record<string, number>) =>
  text.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key]));

const QUARTERS = [0, 1, 2, 3, 4, 5, 6, 7];
const CLUSTERS = [0, 1, 2];

export function ClusterTimeline() {
  const locale = useLocale();
  const t = texts[locale];
  const [maximized, setMaximized] = useState(false);
  const [on, setOn] = useState<ReadonlySet<string>>(new Set());

  const runs = (cluster: number, quarter: number) =>
    maximized || cluster === 0 || on.has(`${cluster}:${quarter}`);
  const quarters = CLUSTERS.flatMap((cluster) => QUARTERS.filter((quarter) => runs(cluster, quarter)));
  const credits = creditsUsed('MEDIUM', quarters.length * 900);

  function toggle(key: string) {
    const next = new Set(on);
    if (!next.delete(key)) next.add(key);
    setOn(next);
  }

  return (
    <Panel title={t.title}>
      <div role="group" aria-label={t.mode} className="flex flex-wrap gap-2">
        {['Auto-scale', 'Maximized'].map((label, i) => (
          <button
            key={label}
            type="button"
            aria-pressed={maximized === (i === 1)}
            onClick={() => setMaximized(i === 1)}
            className="btn border border-line aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-on-primary"
          >
            {label}
          </button>
        ))}
      </div>
      <p className="mt-4 text-sm text-muted">{maximized ? t.maximized : t.autoScale}</p>

      <div className="mt-5 flex flex-col gap-2">
        <div className="grid grid-cols-2 gap-1 text-sm text-muted sm:pl-28" aria-hidden>
          <span>{fill(t.hour, { n: 1 })}</span>
          <span>{fill(t.hour, { n: 2 })}</span>
        </div>
        {CLUSTERS.map((cluster) => (
          <div key={cluster} className="sm:flex sm:items-center">
            <span className="block w-28 shrink-0 text-sm">{fill(t.cluster, { n: cluster + 1 })}</span>
            <div className="grid grow grid-cols-8 gap-1">
              {QUARTERS.map((quarter) => (
                <button
                  key={quarter}
                  type="button"
                  disabled={maximized || cluster === 0}
                  aria-pressed={runs(cluster, quarter)}
                  aria-label={`${fill(t.cluster, { n: cluster + 1 })}, ${fill(t.minutes, { from: quarter * 15, to: quarter * 15 + 15 })}`}
                  onClick={() => toggle(`${cluster}:${quarter}`)}
                  className="h-11 rounded-sm border border-line bg-bg enabled:hover:border-primary aria-pressed:border-primary aria-pressed:bg-primary disabled:opacity-70"
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      <div aria-live="polite" className="mt-6">
        <dl className="flex gap-10">
          <div>
            <dt className="text-sm text-muted">{t.clusterHours}</dt>
            <dd className="text-2xl font-semibold tabular-nums">{formatNumber(locale, quarters.length / 4)}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted">{t.credits}</dt>
            <dd className="text-2xl font-semibold tabular-nums">{formatNumber(locale, credits)}</dd>
          </div>
        </dl>
        {credits === 14 && <p className="mt-2">{t.goal}</p>}
      </div>
    </Panel>
  );
}
