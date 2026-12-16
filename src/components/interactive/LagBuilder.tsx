'use client';

import { useLocale } from 'next-intl';
import { useState } from 'react';
import type { Locale } from '@/i18n/routing';
import { LAGS, lagResult, type Lag, type LagResult } from '@/lib/targetLag';
import { Panel, Select } from './Panel';

type Texts = { title: string; results: Record<LagResult, (first: string, last: string) => string> };

const texts: Record<Locale, Texts> = {
  en: {
    title: 'A chain of two dynamic tables',
    results: {
      recommended: (_, last) =>
        `The best choice. daily_sales stays within ${last} of the sources, and clean_orders is refreshed only when daily_sales needs it.`,
      works: (first, last) =>
        `This works. clean_orders keeps its own lag of ${first}, and daily_sales keeps ${last}. If nobody reads clean_orders directly, DOWNSTREAM would be cheaper.`,
      stuck: (first) =>
        `clean_orders is refreshed with a lag of ${first}, but daily_sales never is: no table reads from it, so nothing asks for its refresh.`,
      idle: () => 'Neither table is refreshed automatically. Each waits for the next one, and the last has nobody after it.',
      invalid: (first, last) =>
        `Snowflake returns an error. daily_sales can’t be within ${last} of the sources if it reads from a table with a lag of ${first}.`,
    },
  },
  ru: {
    title: 'Цепочка из двух dynamic tables',
    results: {
      recommended: (_, last) =>
        `Лучший вариант. daily_sales отстаёт от источников не больше чем на ${last}, а clean_orders обновляется, только когда это нужно daily_sales.`,
      works: (first, last) =>
        `Так работает. clean_orders держит своё отставание ${first}, а daily_sales — ${last}. Если clean_orders никто не читает напрямую, с DOWNSTREAM будет дешевле.`,
      stuck: (first) =>
        `clean_orders обновляется с отставанием ${first}, а daily_sales — никогда: её не читает ни одна таблица, и запросить обновление некому.`,
      idle: () => 'Автоматически не обновляется ни одна таблица. Каждая ждёт следующую, а после последней никого нет.',
      invalid: (first, last) =>
        `Snowflake вернёт ошибку. daily_sales не может отставать от источников на ${last}, если читает из таблицы с отставанием ${first}.`,
    },
  },
  hy: {
    title: 'Երկու dynamic table-ի շղթա',
    results: {
      recommended: (_, last) =>
        `Լավագույն տարբերակն է։ daily_sales-ի ուշացումը ${last} է, իսկ clean_orders-ը թարմացվում է միայն այն ժամանակ, երբ դա պետք է daily_sales-ին։`,
      works: (first, last) =>
        `Սա աշխատում է։ clean_orders-ի ուշացումը ${first} է, իսկ daily_sales-ինը՝ ${last}։ Եթե clean_orders-ն ուղիղ ոչ ոք չի կարդում, DOWNSTREAM-ով ավելի էժան կլինի։`,
      stuck: (first) =>
        `clean_orders-ը թարմացվում է ${first} ուշացումով, իսկ daily_sales-ը՝ երբեք. դրանից ոչ մի աղյուսակ չի կարդում, և թարմացում խնդրող չկա։`,
      idle: () => 'Ոչ մի աղյուսակ ավտոմատ չի թարմացվում։ Ամեն մեկը սպասում է հաջորդին, իսկ վերջինից հետո ոչ ոք չկա։',
      invalid: (first, last) =>
        `Snowflake-ը սխալ կտա։ daily_sales-ի ուշացումը չի կարող ${last} լինել, եթե այն կարդում է ${first} ուշացում ունեցող աղյուսակից։`,
    },
  },
};

const units: Record<Locale, Record<Lag, string>> = {
  en: { DOWNSTREAM: '', '5 minutes': '5 minutes', '10 minutes': '10 minutes', '1 hour': '1 hour' },
  ru: { DOWNSTREAM: '', '5 minutes': '5 минут', '10 minutes': '10 минут', '1 hour': '1 час' },
  hy: { DOWNSTREAM: '', '5 minutes': '5 րոպե', '10 minutes': '10 րոպե', '1 hour': '1 ժամ' },
};

const good: LagResult[] = ['recommended', 'works'];
const options = LAGS.map((value) => ({ value, label: value }));

export function LagBuilder() {
  const locale = useLocale();
  const t = texts[locale];
  const [first, setFirst] = useState<Lag>('1 hour');
  const [last, setLast] = useState<Lag>('10 minutes');
  const result = lagResult(first, last);

  return (
    <Panel title={t.title}>
      <p className="font-mono text-sm wrap-anywhere">orders → clean_orders → daily_sales</p>
      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <Select label="clean_orders" value={first} options={options} onChange={setFirst} />
        <Select label="daily_sales" value={last} options={options} onChange={setLast} />
      </div>
      <p
        aria-live="polite"
        className={`mt-5 border-l-4 pl-4 ${good.includes(result) ? 'border-level-strong' : 'border-level-weak'}`}
      >
        {t.results[result](units[locale][first], units[locale][last])}
      </p>
    </Panel>
  );
}
