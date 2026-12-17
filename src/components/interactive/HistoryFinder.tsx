'use client';

import { useLocale } from 'next-intl';
import { useState } from 'react';
import type { Locale } from '@/i18n/routing';
import { AGES, EVENTS, findHistory, type Age, type EventKind, type Verdict } from '@/lib/historyFinder';
import { Panel, Select } from './Panel';

type Texts = {
  title: string;
  what: string;
  when: string;
  events: Record<EventKind, string>;
  ages: Record<Age, string>;
  verdicts: Record<Verdict, string>;
  kept: Record<EventKind, string>;
  delay: Record<EventKind, string>;
  year: string;
  advice: Record<'schema' | 'usage' | 'both' | 'none', string>;
};

const texts: Record<Locale, Texts> = {
  en: {
    title: 'Where is this event?',
    what: 'What you are looking for',
    when: 'When it happened',
    events: { queries: 'Queries', logins: 'Sign-ins', loads: 'Data loads', credits: 'Warehouse credits' },
    ages: {
      minutes: '10 minutes ago',
      days5: '5 days ago',
      days10: '10 days ago',
      months2: '2 months ago',
      months10: '10 months ago',
      years2: '2 years ago',
    },
    verdicts: { found: 'It’s here', early: 'May not be here yet', gone: 'No longer here' },
    kept: {
      queries: 'Keeps 7 days, no delay.',
      logins: 'Keeps 7 days, no delay.',
      loads: 'Keeps 14 days, no delay.',
      credits: 'Keeps 6 months, no delay.',
    },
    delay: {
      queries: 'Delay of up to 45 minutes.',
      logins: 'Delay of up to 2 hours.',
      loads: 'Delay of up to 2 hours, and for small loads up to 2 days.',
      credits: 'Delay of up to 3 hours.',
    },
    year: 'Keeps 1 year.',
    advice: {
      schema: 'Use the function in INFORMATION_SCHEMA.',
      usage: 'Use the view in ACCOUNT_USAGE.',
      both: 'Both will do. The view is for the whole account, and the function works without a warehouse.',
      none: 'Snowflake no longer keeps it. It had to be copied to your own table in time.',
    },
  },
  ru: {
    title: 'Где найти это событие?',
    what: 'Что вы ищете',
    when: 'Когда это было',
    events: { queries: 'Запросы', logins: 'Входы', loads: 'Загрузки данных', credits: 'Credits warehouses' },
    ages: {
      minutes: '10 минут назад',
      days5: '5 дней назад',
      days10: '10 дней назад',
      months2: '2 месяца назад',
      months10: '10 месяцев назад',
      years2: '2 года назад',
    },
    verdicts: { found: 'Здесь есть', early: 'Может ещё не появиться', gone: 'Уже нет' },
    kept: {
      queries: 'Хранит 7 дней, без задержки.',
      logins: 'Хранит 7 дней, без задержки.',
      loads: 'Хранит 14 дней, без задержки.',
      credits: 'Хранит 6 месяцев, без задержки.',
    },
    delay: {
      queries: 'Задержка до 45 минут.',
      logins: 'Задержка до 2 часов.',
      loads: 'Задержка до 2 часов, а для маленьких загрузок до 2 дней.',
      credits: 'Задержка до 3 часов.',
    },
    year: 'Хранит 1 год.',
    advice: {
      schema: 'Используйте функцию из INFORMATION_SCHEMA.',
      usage: 'Используйте view из ACCOUNT_USAGE.',
      both: 'Подойдут оба. View охватывает весь аккаунт, а функция работает без warehouse.',
      none: 'Snowflake этого уже не хранит. Нужно было вовремя скопировать в свою таблицу.',
    },
  },
  hy: {
    title: 'Որտե՞ղ է այս իրադարձությունը',
    what: 'Ինչ ես փնտրում',
    when: 'Երբ է եղել',
    events: { queries: 'Հարցումներ', logins: 'Մուտքեր', loads: 'Բեռնումներ', credits: 'Warehouse-ի credit-ներ' },
    ages: {
      minutes: '10 րոպե առաջ',
      days5: '5 օր առաջ',
      days10: '10 օր առաջ',
      months2: '2 ամիս առաջ',
      months10: '10 ամիս առաջ',
      years2: '2 տարի առաջ',
    },
    verdicts: { found: 'Այստեղ կա', early: 'Գուցե դեռ չկա', gone: 'Այլևս չկա' },
    kept: {
      queries: 'Պահում է 7 օր, առանց ուշացման։',
      logins: 'Պահում է 7 օր, առանց ուշացման։',
      loads: 'Պահում է 14 օր, առանց ուշացման։',
      credits: 'Պահում է 6 ամիս, առանց ուշացման։',
    },
    delay: {
      queries: 'Ուշանում է մինչև 45 րոպե։',
      logins: 'Ուշանում է մինչև 2 ժամ։',
      loads: 'Ուշանում է մինչև 2 ժամ, իսկ փոքր բեռնումների դեպքում՝ մինչև 2 օր։',
      credits: 'Ուշանում է մինչև 3 ժամ։',
    },
    year: 'Պահում է 1 տարի։',
    advice: {
      schema: 'Օգտագործիր INFORMATION_SCHEMA-ի ֆունկցիան։',
      usage: 'Օգտագործիր ACCOUNT_USAGE-ի view-ն։',
      both: 'Երկուսն էլ հարմար են։ View-ն ամբողջ account-ի համար է, իսկ ֆունկցիան աշխատում է առանց warehouse-ի։',
      none: 'Snowflake-ն այն այլևս չի պահում։ Պետք էր ժամանակին պատճենել քո աղյուսակում։',
    },
  },
};

export function HistoryFinder() {
  const t = texts[useLocale()];
  const [kind, setKind] = useState<EventKind>('queries');
  const [age, setAge] = useState<Age>('minutes');
  const { name, schema, usage } = findHistory(kind, age);
  const advice =
    schema === 'found' ? (usage === 'found' ? 'both' : 'schema') : usage === 'found' ? 'usage' : 'none';
  const sources = [
    { title: 'INFORMATION_SCHEMA', object: `${name}()`, verdict: schema, note: t.kept[kind] },
    { title: 'ACCOUNT_USAGE', object: name, verdict: usage, note: `${t.year} ${t.delay[kind]}` },
  ];

  return (
    <Panel title={t.title}>
      <div className="grid gap-5 sm:grid-cols-2">
        <Select
          label={t.what}
          value={kind}
          options={EVENTS.map((value) => ({ value, label: t.events[value] }))}
          onChange={setKind}
        />
        <Select
          label={t.when}
          value={age}
          options={AGES.map((value) => ({ value, label: t.ages[value] }))}
          onChange={setAge}
        />
      </div>
      <div aria-live="polite" className="mt-5 border-t border-line pt-5">
        <div className="grid gap-5 sm:grid-cols-2">
          {sources.map(({ title, object, verdict, note }) => (
            <div
              key={title}
              data-verdict={verdict}
              className={`border-l-4 pl-4 ${verdict === 'found' ? 'border-primary' : 'border-line'}`}
            >
              <p className="text-sm text-muted">{title}</p>
              <p className="mt-1">
                <code className="break-all">{object}</code>
              </p>
              <p className="mt-2 font-semibold">{t.verdicts[verdict]}</p>
              <p className="mt-1 text-sm text-muted">{note}</p>
            </div>
          ))}
        </div>
        <p className="mt-5">{t.advice[advice]}</p>
      </div>
    </Panel>
  );
}
