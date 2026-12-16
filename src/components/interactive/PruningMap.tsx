'use client';

import { useLocale } from 'next-intl';
import { useState } from 'react';
import type { Locale } from '@/i18n/routing';
import { depth, FILTERS, LAYOUTS, query, scan, type Filter, type Layout, type Scan } from '@/lib/pruning';
import { Panel, Select } from './Panel';

type Texts = {
  title: string;
  layout: string;
  layouts: Record<Layout, string>;
  filter: string;
  filters: Record<Filter, string>;
  days: (from: number, to: number) => string;
  state: Record<Scan['state'], string>;
  read: string;
  of: (read: number, total: number) => string;
  depth: string;
  subquery: string;
};

const texts: Record<Locale, Texts> = {
  en: {
    title: 'Which micro-partitions are read?',
    layout: 'Order of the rows',
    layouts: { loaded: 'As loaded, by date', mixed: 'Mixed', clustered: 'Key: country, date' },
    filter: 'Filter',
    filters: {
      day: 'One date',
      range: 'Last two dates',
      country: 'One country',
      both: 'Country and date',
      subquery: 'Date from a subquery',
    },
    days: (from, to) => (from === to ? `Dec ${from}` : `Dec ${from}–${to}`),
    state: { skipped: 'Skipped', read: 'Read', vain: 'Read in vain' },
    read: 'Read',
    of: (read, total) => `${read} of ${total}`,
    depth: 'Clustering depth',
    subquery: 'Snowflake doesn’t use a subquery for pruning, so it reads everything.',
  },
  ru: {
    title: 'Какие micro-partitions читаются?',
    layout: 'Порядок строк',
    layouts: { loaded: 'Как загружены: по дате', mixed: 'Вперемешку', clustered: 'Ключ: страна, дата' },
    filter: 'Фильтр',
    filters: {
      day: 'Одна дата',
      range: 'Последние две даты',
      country: 'Одна страна',
      both: 'Страна и дата',
      subquery: 'Дата из подзапроса',
    },
    days: (from, to) => (from === to ? `${from} дек.` : `${from}–${to} дек.`),
    state: { skipped: 'Пропущена', read: 'Прочитана', vain: 'Прочитана зря' },
    read: 'Прочитано',
    of: (read, total) => `${read} из ${total}`,
    depth: 'Глубина кластеризации',
    subquery: 'Подзапрос Snowflake для pruning не использует, поэтому читает всё.',
  },
  hy: {
    title: 'Ո՞ր micro-partition-ներն են կարդացվում',
    layout: 'Տողերի դասավորությունը',
    layouts: { loaded: 'Բեռնված ըստ ամսաթվի', mixed: 'Խառը', clustered: 'Key՝ երկիր, ամսաթիվ' },
    filter: 'Filter',
    filters: {
      day: 'Մեկ ամսաթիվ',
      range: 'Վերջին երկու ամսաթիվը',
      country: 'Մեկ երկիր',
      both: 'Երկիր և ամսաթիվ',
      subquery: 'Ամսաթիվ subquery-ից',
    },
    days: (from, to) => (from === to ? `դեկ. ${from}` : `դեկ. ${from}–${to}`),
    state: { skipped: 'Բաց թողնված', read: 'Կարդացված', vain: 'Իզուր կարդացված' },
    read: 'Կարդացվել է',
    of: (read, total) => `${total}-ից ${read}-ը`,
    depth: 'Clustering depth',
    subquery: 'Subquery-ն Snowflake-ը pruning-ի համար չի օգտագործում, ուստի կարդում է ամբողջը։',
  },
};

const LOOK: Record<Scan['state'], string> = {
  skipped: 'border-dashed border-line text-muted',
  read: 'border-primary bg-primary text-on-primary',
  vain: 'border-primary bg-tint',
};

export function PruningMap() {
  const locale = useLocale();
  const t = texts[locale];
  const [layout, setLayout] = useState<Layout>('loaded');
  const [filter, setFilter] = useState<Filter>('day');
  const parts = scan(layout, filter);
  const read = parts.filter((part) => part.state !== 'skipped').length;
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });

  return (
    <Panel title={t.title}>
      <div className="grid gap-5 sm:grid-cols-2">
        <Select
          label={t.layout}
          value={layout}
          options={LAYOUTS.map((value) => ({ value, label: t.layouts[value] }))}
          onChange={setLayout}
        />
        <Select
          label={t.filter}
          value={filter}
          options={FILTERS.map((value) => ({ value, label: t.filters[value] }))}
          onChange={setFilter}
        />
      </div>
      <pre className="code mt-5">
        <code>{query(filter)}</code>
      </pre>
      <div aria-live="polite">
        <ol className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {parts.map((part, i) => (
            <li key={i} className={`rounded-sm border px-3 py-2 ${LOOK[part.state]}`}>
              <span className="block font-medium tabular-nums">{t.days(...part.days)}</span>
              <span className="block">
                {part.countries[0] === part.countries[1] ? part.countries[0] : part.countries.join('–')}
              </span>
              <span className="mt-1 block text-sm">{t.state[part.state]}</span>
            </li>
          ))}
        </ol>
        {filter === 'subquery' && <p className="mt-4">{t.subquery}</p>}
        <dl className="mt-5 flex flex-wrap gap-x-10 gap-y-3">
          <div>
            <dt className="text-sm text-muted">{t.read}</dt>
            <dd className="text-2xl font-semibold tabular-nums">{t.of(read, parts.length)}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted">{t.depth}</dt>
            <dd className="mt-1 tabular-nums">
              <code>order_date</code> {number.format(depth(layout, 'day'))}, <code>country</code>{' '}
              {number.format(depth(layout, 'country'))}
            </dd>
          </div>
        </dl>
      </div>
    </Panel>
  );
}
