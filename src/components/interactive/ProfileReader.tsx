'use client';

import { useLocale } from 'next-intl';
import { useState } from 'react';
import type { Locale } from '@/i18n/routing';
import { HEALTHY, type HealthyId } from '@/lib/queryProfile';
import { Panel } from './Panel';
import { ProfileTree } from './ProfileTree';

const SQL = `SELECT c.country, SUM(o.amount) AS total
FROM orders o
JOIN customers c ON c.id = o.customer_id
WHERE o.order_date >= '2026-12-01'
GROUP BY c.country
ORDER BY total DESC
LIMIT 5;`;

const texts: Record<Locale, { title: string; steps: Record<HealthyId, string> }> = {
  en: {
    title: 'The profile of a healthy query',
    steps: {
      orders:
        'The work begins here. Snowflake read 40 of 5,000 partitions, because the filter by date let it skip the rest. It’s the longest step, but that’s normal: something has to be the longest.',
      filter:
        'Almost every row that was read passed the filter: 2,050,000 came in and 2,000,000 went out. So very little was read in vain.',
      customers: 'The second table. It’s small and is read in full, because there is no filter on it.',
      join: 'As many rows came out as there were orders. Each order found exactly one customer, so nothing was multiplied.',
      aggregate: 'GROUP BY turned two million rows into 60, one for each country.',
      limit: 'ORDER BY with LIMIT kept five rows. This is the last step: the result goes to the user.',
    },
  },
  ru: {
    title: 'Профиль здорового запроса',
    steps: {
      orders:
        'Работа начинается здесь. Snowflake прочитал 40 партиций из 5000, потому что фильтр по дате позволил пропустить остальные. Это самый долгий шаг, но так и бывает: какой-то шаг всегда самый долгий.',
      filter:
        'Почти все прочитанные строки прошли фильтр: вошло 2 050 000, вышло 2 000 000. Значит, зря прочитано очень мало.',
      customers: 'Вторая таблица. Она маленькая и читается целиком, потому что фильтра на неё нет.',
      join: 'Вышло столько строк, сколько было заказов. Каждый заказ нашёл ровно одного клиента, и ничего не размножилось.',
      aggregate: 'GROUP BY превратил два миллиона строк в 60, по одной на страну.',
      limit: 'ORDER BY с LIMIT оставил пять строк. Это последний шаг: результат уходит пользователю.',
    },
  },
  hy: {
    title: 'Առողջ հարցման պրոֆիլը',
    steps: {
      orders:
        'Աշխատանքն այստեղից է սկսվում։ Snowflake-ը կարդացել է 5000 partition-ից 40-ը, որովհետև ամսաթվի զտիչը թույլ է տվել մնացածը բաց թողնել։ Սա ամենաերկար քայլն է, բայց դա նորմալ է. մի քայլ միշտ ամենաերկարն է։',
      filter:
        'Կարդացած տողերը գրեթե բոլորն անցել են զտիչը. մտել է 2 050 000, դուրս է եկել 2 000 000։ Ուրեմն իզուր շատ քիչ բան է կարդացվել։',
      customers: 'Երկրորդ աղյուսակը։ Փոքր է և կարդացվում է ամբողջությամբ, որովհետև դրա վրա զտիչ չկա։',
      join: 'Դուրս է եկել այնքան տող, որքան պատվեր կար։ Ամեն պատվեր գտել է ճիշտ մեկ հաճախորդ, և ոչինչ չի բազմապատկվել։',
      aggregate: 'GROUP BY-ը երկու միլիոն տողը դարձրել է 60՝ ամեն երկրի համար մեկ։',
      limit: 'ORDER BY-ը LIMIT-ի հետ թողել է հինգ տող։ Սա վերջին քայլն է. արդյունքը գնում է օգտատիրոջը։',
    },
  },
};

export function ProfileReader() {
  const t = texts[useLocale()];
  const [selected, setSelected] = useState<HealthyId>('orders');

  return (
    <Panel title={t.title}>
      <pre className="code">{SQL}</pre>
      <div className="mt-5 grid gap-5 sm:grid-cols-[3fr_2fr]">
        <ProfileTree operators={HEALTHY} selected={selected} onSelect={(id) => setSelected(id as HealthyId)} />
        <div aria-live="polite" className="border-l-4 border-primary pl-4 sm:self-start">
          <p className="font-semibold">{HEALTHY.find(({ id }) => id === selected)!.type}</p>
          <p className="mt-2">{t.steps[selected]}</p>
        </div>
      </div>
    </Panel>
  );
}
