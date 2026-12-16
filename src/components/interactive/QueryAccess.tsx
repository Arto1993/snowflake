'use client';

import { useLocale } from 'next-intl';
import { useState } from 'react';
import type { Locale } from '@/i18n/routing';
import {
  AGES,
  AUTHORS,
  queryAccess,
  VIEWER_ROLES,
  type Age,
  type Author,
  type Listed,
  type ViewerRole,
} from '@/lib/queryAccess';
import { Panel, Select } from './Panel';

type Texts = {
  title: string;
  author: string;
  authors: Record<Author, string>;
  age: string;
  ages: Record<Age, string>;
  role: string;
  roles: Record<ViewerRole, string>;
  listed: Record<Listed, string>;
  result: string;
  noResult: string;
};

const texts: Record<Locale, Texts> = {
  en: {
    title: 'Can you see this query?',
    author: 'Who ran it',
    authors: { me: 'You', colleague: 'A colleague' },
    age: 'When',
    ages: { hour: 'An hour ago', month: 'A month ago' },
    role: 'Your role',
    roles: {
      plain: 'No extra rights',
      monitor: 'MONITOR on its warehouse',
      admin: 'ACCOUNTADMIN',
    },
    listed: {
      yes: 'The query is on the Query History page.',
      old: 'The query isn’t on the page: it shows only 14 days. Look in ACCOUNT_USAGE.QUERY_HISTORY, if your role has access to the SNOWFLAKE database.',
      hidden: 'The query isn’t on the page: your role has no right to see it.',
    },
    result: 'You can view its result.',
    noResult: 'You see the text and the profile, but not the result.',
  },
  ru: {
    title: 'Видите ли вы этот запрос?',
    author: 'Кто его выполнил',
    authors: { me: 'Вы', colleague: 'Коллега' },
    age: 'Когда',
    ages: { hour: 'Час назад', month: 'Месяц назад' },
    role: 'Ваша роль',
    roles: {
      plain: 'Без особых прав',
      monitor: 'MONITOR на его warehouse',
      admin: 'ACCOUNTADMIN',
    },
    listed: {
      yes: 'Запрос есть на странице Query History.',
      old: 'Запроса на странице нет: она показывает только 14 дней. Ищите его в ACCOUNT_USAGE.QUERY_HISTORY, если у вашей роли есть доступ к базе SNOWFLAKE.',
      hidden: 'Запроса на странице нет: у вашей роли нет права его видеть.',
    },
    result: 'Его результат можно посмотреть.',
    noResult: 'Вы видите текст и профиль, но не результат.',
  },
  hy: {
    title: 'Տեսնո՞ւմ ես այս հարցումը',
    author: 'Ով է կատարել',
    authors: { me: 'Դու', colleague: 'Գործընկերդ' },
    age: 'Երբ',
    ages: { hour: 'Մեկ ժամ առաջ', month: 'Մեկ ամիս առաջ' },
    role: 'Քո դերը',
    roles: {
      plain: 'Սովորական դեր',
      monitor: 'Warehouse-ի MONITOR-ով',
      admin: 'ACCOUNTADMIN',
    },
    listed: {
      yes: 'Հարցումը կա Query History էջում։',
      old: 'Հարցումն էջում չկա. այն ցույց է տալիս միայն 14 օր։ Փնտրիր ACCOUNT_USAGE.QUERY_HISTORY-ում, եթե քո դերը SNOWFLAKE բազայի մուտք ունի։',
      hidden: 'Հարցումն էջում չկա. քո դերն այն տեսնելու իրավունք չունի։',
    },
    result: 'Արդյունքը կարող ես տեսնել։',
    noResult: 'Տեսնում ես տեքստը և պրոֆիլը, բայց ոչ արդյունքը։',
  },
};

export function QueryAccess() {
  const t = texts[useLocale()];
  const [author, setAuthor] = useState<Author>('colleague');
  const [age, setAge] = useState<Age>('hour');
  const [role, setRole] = useState<ViewerRole>('plain');
  const { listed, result } = queryAccess(author, age, role);

  return (
    <Panel title={t.title}>
      <div className="grid gap-5 sm:grid-cols-3">
        <Select
          label={t.author}
          value={author}
          options={AUTHORS.map((value) => ({ value, label: t.authors[value] }))}
          onChange={setAuthor}
        />
        <Select
          label={t.age}
          value={age}
          options={AGES.map((value) => ({ value, label: t.ages[value] }))}
          onChange={setAge}
        />
        <Select
          label={t.role}
          value={role}
          options={VIEWER_ROLES.map((value) => ({ value, label: t.roles[value] }))}
          onChange={setRole}
        />
      </div>
      <div aria-live="polite" className="mt-5 border-t border-line pt-5">
        <p className="font-semibold">{t.listed[listed]}</p>
        {listed === 'yes' && <p className="mt-2">{result ? t.result : t.noResult}</p>}
      </div>
    </Panel>
  );
}
