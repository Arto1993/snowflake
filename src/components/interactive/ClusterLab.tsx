'use client';

import { useLocale } from 'next-intl';
import { useState } from 'react';
import type { Locale } from '@/i18n/routing';
import { KEYS, QUERIES, runWorkload, TOTAL, type Key, type Query } from '@/lib/clusterWorkload';
import { Panel, Select } from './Panel';

type Texts = {
  title: string;
  key: string;
  keys: Record<Key, string>;
  view: string;
  queries: Record<Query, string>;
  read: (count: number) => string;
  fromView: string;
  rewritten: string;
  pieces: (count: number) => string;
  note: Record<Key, string>;
  viewNote: string;
  sameNote: string;
};

const texts: Record<Locale, Texts> = {
  en: {
    title: 'One table, three teams',
    key: 'Order of the table',
    keys: { none: 'No key, loaded by date', country: 'Key: country, date', customer: 'Key: customer' },
    view: 'Add a materialized view ordered by customer',
    queries: { day: 'One day', countryDay: 'One country, one day', customer: 'One customer' },
    read: (count) => `${count} of ${TOTAL} partitions`,
    fromView: 'from the view',
    rewritten: 'Rewritten after loading the next day',
    pieces: (count) => (count === 1 ? '1 partition' : `${count} partitions`),
    note: {
      none: 'The natural order by date is already good for the first two teams, and new data is simply added at the end.',
      country: 'The second team reads the least possible. The first one reads more than without a key, because each day is now divided between the countries.',
      customer: 'The search for a customer is fast, but the other two read the whole table. Each load touches pieces all over the table.',
    },
    viewNote: 'The search for a customer reads the view, and the order of the table stays as it is. The price is a second copy that also has to be updated.',
    sameNote: 'The view repeats the order of the table. It helps nobody and doubles the work of updating.',
  },
  ru: {
    title: 'Одна таблица, три команды',
    key: 'Порядок в таблице',
    keys: { none: 'Без ключа, по датам', country: 'Ключ: страна, дата', customer: 'Ключ: клиент' },
    view: 'Добавить materialized view с порядком по клиенту',
    queries: { day: 'Один день', countryDay: 'Одна страна, один день', customer: 'Один клиент' },
    read: (count) => `${count} из ${TOTAL} партиций`,
    fromView: 'из view',
    rewritten: 'Переписано после загрузки следующего дня',
    pieces: (count) => `партиций: ${count}`,
    note: {
      none: 'Естественный порядок по датам уже хорош для первых двух команд, а новые данные просто добавляются в конец.',
      country: 'Вторая команда читает минимум. Первая читает больше, чем без ключа: каждый день теперь разделён между странами.',
      customer: 'Поиск клиента быстрый, но две другие команды читают всю таблицу. Каждая загрузка задевает куски по всей таблице.',
    },
    viewNote: 'Поиск клиента читает view, а порядок в таблице остаётся прежним. Цена — вторая копия, которую тоже нужно обновлять.',
    sameNote: 'View повторяет порядок таблицы. Она никому не помогает и удваивает работу по обновлению.',
  },
  hy: {
    title: 'Մեկ աղյուսակ, երեք թիմ',
    key: 'Աղյուսակի կարգը',
    keys: { none: 'Առանց key-ի, ըստ ամսաթվի', country: 'Key՝ երկիր, ամսաթիվ', customer: 'Key՝ հաճախորդ' },
    view: 'Ավելացնել materialized view՝ ըստ հաճախորդի դասավորված',
    queries: { day: 'Մեկ օր', countryDay: 'Մեկ երկիր, մեկ օր', customer: 'Մեկ հաճախորդ' },
    read: (count) => `${TOTAL} partition-ից ${count}-ը`,
    fromView: 'view-ից',
    rewritten: 'Վերաշարադրվել է հաջորդ օրը բեռնելուց հետո',
    pieces: (count) => `${count} partition`,
    note: {
      none: 'Ամսաթվի բնական կարգն արդեն լավ է առաջին երկու թիմի համար, իսկ նոր տվյալները պարզապես ավելանում են վերջում։',
      country: 'Երկրորդ թիմը կարդում է նվազագույնը։ Առաջինը կարդում է ավելի շատ, քան առանց key-ի, որովհետև ամեն օրը հիմա բաժանված է երկրների միջև։',
      customer: 'Հաճախորդին գտնելն արագ է, բայց մյուս երկուսը կարդում են ամբողջ աղյուսակը։ Ամեն բեռնում դիպչում է ամբողջ աղյուսակի կտորներին։',
    },
    viewNote: 'Հաճախորդի որոնումը կարդում է view-ն, իսկ աղյուսակի կարգը մնում է նույնը։ Գինը երկրորդ պատճենն է, որը նույնպես պետք է թարմացնել։',
    sameNote: 'View-ն կրկնում է աղյուսակի կարգը։ Ոչ ոքի չի օգնում և կրկնապատկում է թարմացնելու աշխատանքը։',
  },
};

export function ClusterLab() {
  const t = texts[useLocale()];
  const [key, setKey] = useState<Key>('none');
  const [view, setView] = useState(false);
  const { read, rewritten } = runWorkload(key, view);

  return (
    <Panel title={t.title}>
      <div className="sm:max-w-sm">
        <Select
          label={t.key}
          value={key}
          options={KEYS.map((value) => ({ value, label: t.keys[value] }))}
          onChange={setKey}
        />
      </div>
      <label className="mt-2 flex min-h-11 cursor-pointer items-start gap-3 py-2.5">
        <input
          type="checkbox"
          className="mt-1 size-4 shrink-0 accent-primary"
          checked={view}
          onChange={(e) => setView(e.target.checked)}
        />
        {t.view}
      </label>
      <div aria-live="polite" className="mt-4 border-t border-line pt-5">
        <dl className="flex flex-col gap-4">
          {QUERIES.map((query) => (
            <div key={query} data-query={query} data-read={read[query].partitions}>
              <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                <dt className="font-medium">{t.queries[query]}</dt>
                <dd className="text-sm tabular-nums">
                  {t.read(read[query].partitions)}
                  {read[query].fromView && <strong> {t.fromView}</strong>}
                </dd>
              </div>
              <div className="mt-1.5 h-2.5 bg-line" aria-hidden>
                <div className="h-full bg-primary" style={{ width: `${(read[query].partitions / TOTAL) * 100}%` }} />
              </div>
            </div>
          ))}
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 border-t border-line pt-4">
            <dt className="font-medium">{t.rewritten}</dt>
            <dd data-rewritten={rewritten} className="text-sm tabular-nums">
              {t.pieces(rewritten)}
            </dd>
          </div>
        </dl>
        <p className="mt-5 border-l-4 border-primary pl-4">{t.note[key]}</p>
        {view && <p className="mt-4 border-l-4 border-line pl-4">{key === 'customer' ? t.sameNote : t.viewNote}</p>}
      </div>
    </Panel>
  );
}
