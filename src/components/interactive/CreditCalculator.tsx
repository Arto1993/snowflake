'use client';

import { useLocale } from 'next-intl';
import { useId, useState } from 'react';
import type { Locale } from '@/i18n/routing';
import { formatNumber } from '@/lib/format';
import { billedSeconds, creditsUsed, SIZES, type SizeSql } from '@/lib/warehouse';
import { Panel, Select } from './Panel';

const DAY = 24 * 60 * 60;

const en = {
  title: 'Credits per day',
  size: 'Size (Gen1)',
  runs: 'Starts per day',
  work: 'Queries run for, per start',
  idle: 'Idle before suspend (AUTO_SUSPEND)',
  seconds: 'seconds',
  perDay: 'credits per day',
  billed: 'Billed per start:',
  working: 'Queries',
  idling: 'Idle',
  topUp: 'Rounding up to 60 s',
  always: 'Starts come so often that the warehouse never suspends: it runs all 24 hours.',
};

const texts: Record<Locale, typeof en> = {
  en,
  ru: {
    title: 'Credits за день',
    size: 'Размер (Gen1)',
    runs: 'Запусков в день',
    work: 'Время запросов за один запуск',
    idle: 'Простой до остановки (AUTO_SUSPEND)',
    seconds: 'секунд',
    perDay: 'credits в день',
    billed: 'Оплачивается за запуск:',
    working: 'Запросы',
    idling: 'Простой',
    topUp: 'Доплата до 60 с',
    always: 'Запуски идут так часто, что warehouse не останавливается: он работает все 24 часа.',
  },
  hy: {
    title: 'Օրական credit-ներ',
    size: 'Չափ (Gen1)',
    runs: 'Մեկնարկների թիվն օրական',
    work: 'Հարցումների ժամանակը մեկ մեկնարկում',
    idle: 'Պարապուրդ մինչև կանգնելը (AUTO_SUSPEND)',
    seconds: 'վայրկյան',
    perDay: 'credit օրական',
    billed: 'Մեկ մեկնարկի համար հաշվարկվում է',
    working: 'Հարցումներ',
    idling: 'Պարապուրդ',
    topUp: 'Լրացում մինչև 60 վրկ',
    always: 'Մեկնարկներն այնքան հաճախ են, որ warehouse-ը չի կանգնում. այն աշխատում է օրը 24 ժամ։',
  },
};

export function CreditCalculator() {
  const locale = useLocale();
  const t = texts[locale];
  const [size, setSize] = useState<SizeSql>('MEDIUM');
  const [runs, setRuns] = useState(40);
  const [work, setWork] = useState(20);
  const [idle, setIdle] = useState(600);

  const billed = billedSeconds(work + idle);
  // A day has only so many seconds: past that the warehouse simply never suspends.
  const always = billed * runs >= DAY;
  const perDay = creditsUsed(size, Math.min(billed * runs, DAY));
  const parts = [
    { label: t.working, seconds: work, className: 'bg-primary' },
    { label: t.idling, seconds: idle, className: 'bg-level-mid' },
    { label: t.topUp, seconds: billed - work - idle, className: 'bg-level-none' },
  ].filter((part) => part.seconds > 0);

  return (
    <Panel title={t.title}>
      <div className="grid gap-5 sm:grid-cols-2">
        <Select
          label={t.size}
          value={size}
          onChange={setSize}
          options={SIZES.map(({ sql, label }) => ({ value: sql, label }))}
        />
        <Slider label={t.runs} value={runs} min={1} max={200} step={1} onChange={setRuns} />
        <Slider label={t.work} unit={t.seconds} value={work} min={5} max={600} step={5} onChange={setWork} />
        <Slider label={t.idle} unit={t.seconds} value={idle} min={30} max={900} step={30} onChange={setIdle} />
      </div>

      <p className="mt-6" aria-live="polite">
        <span className="text-3xl font-semibold tabular-nums">
          {formatNumber(locale, perDay, 1)}
        </span>{' '}
        {t.perDay}
      </p>
      {always && <p className="mt-2 text-sm">{t.always}</p>}

      <p className="mt-5 text-sm text-muted">
        {t.billed} {formatNumber(locale, billed)} {t.seconds}
      </p>
      <div className="mt-2 flex h-5 overflow-hidden rounded-sm" aria-hidden>
        {parts.map((part) => (
          <div key={part.label} className={part.className} style={{ flexGrow: part.seconds }} />
        ))}
      </div>
      <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm">
        {parts.map((part) => (
          <li key={part.label} className="flex items-center gap-2">
            <span className={`size-3 rounded-sm ${part.className}`} aria-hidden />
            {part.label} {Math.round((part.seconds / billed) * 100)}%
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function Slider({
  label,
  unit = '',
  value,
  onChange,
  ...range
}: {
  label: string;
  unit?: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}) {
  const id = useId();
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
        <label htmlFor={id} className="font-medium">
          {label}
        </label>
        <span className="shrink-0 tabular-nums">
          {value} {unit}
        </span>
      </div>
      <input
        id={id}
        type="range"
        className="h-11 w-full accent-primary"
        value={value}
        aria-valuetext={`${value} ${unit}`}
        onChange={(e) => onChange(Number(e.target.value))}
        {...range}
      />
    </div>
  );
}
