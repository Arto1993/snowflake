'use client';

import { useLocale } from 'next-intl';
import { useState } from 'react';
import type { Locale } from '@/i18n/routing';
import { choose, CHOICES, NAMES, NEEDS, SQL, type Detail, type Need, type TableType } from '@/lib/tableChooser';
import { Panel, Select } from './Panel';

type Texts = {
  title: string;
  need: string;
  needs: Record<Need, string>;
  question: Record<'analytics' | 'engines' | 'result', string>;
  details: Record<Detail, string>;
  why: Record<TableType, string>;
};

const texts: Record<Locale, Texts> = {
  en: {
    title: 'Which table fits?',
    need: 'What do you need?',
    needs: {
      analytics: 'Analyze many rows',
      rows: 'Read and change single rows',
      files: 'Query CSV files in S3',
      engines: 'Share a table with Spark',
      result: 'Store a query result',
      dashboard: 'Fast dashboard for many users',
      logs: 'Read logs of procedures',
    },
    question: {
      analytics: 'How long is the data needed?',
      engines: 'Where are the files?',
      result: 'What is in the query?',
    },
    details: {
      keep: 'Always, it can’t be lost',
      reload: 'It can be loaded again',
      session: 'Only in this session',
      snowflake: 'Let Snowflake store them',
      bucket: 'In our own bucket',
      glue: 'AWS Glue already manages it',
      joins: 'Joins, a lag is fine',
      single: 'One table, no lag',
    },
    why: {
      permanent: 'It has full protection: Time Travel up to 90 days and 7 days of Fail-safe.',
      transient: 'It lives until you drop it, and you don’t pay for Fail-safe.',
      temporary: 'It disappears by itself when the session ends. Other sessions don’t see it.',
      hybrid: 'It stores data by rows, has indexes and really checks the primary key.',
      external: 'The files stay in place, and you read them as a table. You can’t change rows.',
      icebergSnowflake: 'The format is open, and Snowflake takes care of the files. No external volume is needed.',
      icebergBucket: 'An external volume gives access to the bucket. The catalog is Snowflake, and it maintains the files.',
      icebergGlue: 'A catalog integration connects to AWS Glue, and an external volume gives access to the files.',
      dynamic: 'Snowflake refreshes the result itself. The lag is set by TARGET_LAG.',
      materialized: 'The result is always current. It isn’t a table but a view with stored data, lesson 1.5.3.',
      interactive: 'Together with an interactive warehouse it answers many short queries at once.',
      event: 'You don’t have to create it: each account already has one. You only turn on collection.',
    },
  },
  ru: {
    title: 'Какая таблица подойдёт?',
    need: 'Что вам нужно?',
    needs: {
      analytics: 'Анализ множества строк',
      rows: 'Менять отдельные строки',
      files: 'Запросы к CSV-файлам в S3',
      engines: 'Общая таблица со Spark',
      result: 'Хранить результат запроса',
      dashboard: 'Быстрый dashboard для многих',
      logs: 'Читать логи процедур',
    },
    question: {
      analytics: 'Как долго нужны данные?',
      engines: 'Где лежат файлы?',
      result: 'Что в запросе?',
    },
    details: {
      keep: 'Всегда, терять нельзя',
      reload: 'Можно загрузить заново',
      session: 'Только в этой сессии',
      snowflake: 'Пусть хранит Snowflake',
      bucket: 'В нашем бакете',
      glue: 'Уже управляет AWS Glue',
      joins: 'Joins, задержка допустима',
      single: 'Одна таблица, без задержки',
    },
    why: {
      permanent: 'Защита полная: Time Travel до 90 дней и 7 дней Fail-safe.',
      transient: 'Живёт, пока вы её не удалите, и за Fail-safe платить не нужно.',
      temporary: 'Исчезнет сама, когда закончится сессия. Другие сессии её не видят.',
      hybrid: 'Хранит данные по строкам, имеет индексы и действительно проверяет primary key.',
      external: 'Файлы остаются на месте, а читаете вы их как таблицу. Менять строки нельзя.',
      icebergSnowflake: 'Формат открытый, а о файлах заботится Snowflake. External volume не нужен.',
      icebergBucket: 'Доступ к бакету даёт external volume. Каталог ведёт Snowflake, он же обслуживает файлы.',
      icebergGlue: 'С AWS Glue связывает catalog integration, а доступ к файлам даёт external volume.',
      dynamic: 'Snowflake сам обновляет результат. Допустимую задержку задаёт TARGET_LAG.',
      materialized: 'Результат всегда актуален. Это не таблица, а view с сохранёнными данными, урок 1.5.3.',
      interactive: 'Вместе с interactive warehouse отвечает сразу на множество коротких запросов.',
      event: 'Создавать её не нужно: в каждом аккаунте уже есть одна. Остаётся включить сбор.',
    },
  },
  hy: {
    title: 'Ո՞ր աղյուսակն է հարմար',
    need: 'Ի՞նչ է պետք',
    needs: {
      analytics: 'Վերլուծել շատ տողեր',
      rows: 'Փոխել առանձին տողեր',
      files: 'Հարցումներ S3-ի CSV ֆայլերին',
      engines: 'Աշխատել նաև Spark-ով',
      result: 'Պահել հարցման արդյունքը',
      dashboard: 'Արագ dashboard շատերին',
      logs: 'Procedure-ների log-եր',
    },
    question: {
      analytics: 'Որքա՞ն ժամանակ են պետք տվյալները',
      engines: 'Որտե՞ղ են ֆայլերը',
      result: 'Ի՞նչ կա հարցման մեջ',
    },
    details: {
      keep: 'Միշտ, կորցնել չի կարելի',
      reload: 'Կարելի է նորից բեռնել',
      session: 'Միայն այս session-ում',
      snowflake: 'Թող Snowflake-ը պահի',
      bucket: 'Մեր bucket-ում',
      glue: 'Արդեն AWS Glue-ն է կառավարում',
      joins: 'Join-եր, ուշացումը խնդիր չէ',
      single: 'Մեկ աղյուսակ, առանց ուշացման',
    },
    why: {
      permanent: 'Պաշտպանությունը լիարժեք է՝ մինչև 90 օր Time Travel և 7 օր Fail-safe։',
      transient: 'Ապրում է, մինչև ջնջես, և Fail-safe-ի համար չես վճարում։',
      temporary: 'Ինքն է անհետանում, երբ session-ն ավարտվում է։ Մյուս session-ները այն չեն տեսնում։',
      hybrid: 'Տվյալները պահում է ըստ տողերի, ունի index-ներ և իսկապես ստուգում է primary key-ը։',
      external: 'Ֆայլերը մնում են տեղում, իսկ դու դրանք կարդում ես որպես աղյուսակ։ Տողերը փոխել չի կարելի։',
      icebergSnowflake: 'Ձևաչափը բաց է, իսկ ֆայլերի մասին հոգ է տանում Snowflake-ը։ External volume պետք չէ։',
      icebergBucket: 'Bucket-ի հասանելիությունը տալիս է external volume-ը։ Catalog-ը Snowflake-ն է, և ֆայլերն էլ ինքն է սպասարկում։',
      icebergGlue: 'AWS Glue-ի հետ կապում է catalog integration-ը, իսկ ֆայլերի հասանելիությունը տալիս է external volume-ը։',
      dynamic: 'Snowflake-ը ինքն է թարմացնում արդյունքը։ Թույլատրելի ուշացումը տալիս է TARGET_LAG-ը։',
      materialized: 'Արդյունքը միշտ թարմ է։ Սա աղյուսակ չէ, այլ պահված տվյալներով view, դաս 1.5.3։',
      interactive: 'Interactive warehouse-ի հետ միասին միանգամից պատասխանում է բազմաթիվ կարճ հարցումների։',
      event: 'Ստեղծելու կարիք չկա. ամեն account-ում մեկն արդեն կա։ Մնում է միացնել հավաքումը։',
    },
  },
};

export function TableChooser() {
  const t = texts[useLocale()];
  const [need, setNeed] = useState<Need>('analytics');
  const [detail, setDetail] = useState<Detail>('keep');
  const details: readonly Detail[] = CHOICES[need];
  const type = choose(need, detail);

  function changeNeed(next: Need) {
    setNeed(next);
    const first: Detail | undefined = CHOICES[next][0];
    if (first) setDetail(first);
  }

  return (
    <Panel title={t.title}>
      <div className="grid gap-5 sm:grid-cols-2">
        <Select
          label={t.need}
          value={need}
          options={NEEDS.map((value) => ({ value, label: t.needs[value] }))}
          onChange={changeNeed}
        />
        {(need === 'analytics' || need === 'engines' || need === 'result') && (
          <Select
            label={t.question[need]}
            value={detail}
            options={details.map((value) => ({ value, label: t.details[value] }))}
            onChange={setDetail}
          />
        )}
      </div>
      <div aria-live="polite" className="mt-5 border-t border-line pt-5">
        <p className="text-xl font-semibold">{NAMES[type]}</p>
        <p className="mt-2">{t.why[type]}</p>
        <pre className="code mt-4">
          <code>{SQL[type]}</code>
        </pre>
      </div>
    </Panel>
  );
}
