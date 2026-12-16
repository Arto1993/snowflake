'use client';

import { useLocale } from 'next-intl';
import { useState } from 'react';
import type { Locale } from '@/i18n/routing';
import { PRIMARY, run, SECONDARY, SQL, STATEMENTS, type Outcome, type Primary, type Secondary, type Statement } from '@/lib/sessionRoles';
import { Panel, Select } from './Panel';

type Texts = {
  title: string;
  primary: string;
  secondary: string;
  statement: string;
  statements: Record<Statement, string>;
  yes: string;
  no: string;
  why: Record<Outcome, string>;
};

const texts: Record<Locale, Texts> = {
  en: {
    title: 'What will work in Anna’s session?',
    primary: 'Primary role',
    secondary: 'Secondary roles',
    statement: 'What is she doing?',
    statements: {
      sales: 'Reading orders',
      join: 'Joining orders and invoices',
      create: 'Creating a table in finance',
    },
    yes: 'It works.',
    no: 'It doesn’t work.',
    why: {
      primary: 'The privileges of the primary role are enough.',
      together: 'The primary role alone isn’t enough, but the privileges of the second role are added to it.',
      created: 'The primary role accountant may create tables here, and it becomes the owner.',
      denied: 'The active role doesn’t have the privileges, and the second role isn’t active.',
      primaryOnly: 'The second role is active and may create tables, but for CREATE only the primary role counts. Run USE ROLE accountant.',
    },
  },
  ru: {
    title: 'Что сработает в сессии Анны?',
    primary: 'Основная роль',
    secondary: 'Вторичные роли',
    statement: 'Что она делает?',
    statements: {
      sales: 'Читает заказы',
      join: 'Соединяет заказы и счета',
      create: 'Создаёт таблицу в finance',
    },
    yes: 'Сработает.',
    no: 'Не сработает.',
    why: {
      primary: 'Прав основной роли достаточно.',
      together: 'Одной основной роли мало, но к ней добавляются права второй роли.',
      created: 'Основная роль accountant может создавать здесь таблицы, она и станет владельцем.',
      denied: 'У активной роли нет нужных прав, а вторая роль не активна.',
      primaryOnly: 'Вторая роль активна и может создавать таблицы, но для CREATE важна только основная роль. Выполните USE ROLE accountant.',
    },
  },
  hy: {
    title: 'Ի՞նչը կաշխատի Աննայի session-ում',
    primary: 'Հիմնական դեր',
    secondary: 'Երկրորդական դերեր',
    statement: 'Ի՞նչ է անում',
    statements: {
      sales: 'Կարդում է պատվերները',
      join: 'Միացնում է երկու աղյուսակ',
      create: 'Ստեղծում է նոր աղյուսակ',
    },
    yes: 'Կաշխատի։',
    no: 'Չի աշխատի։',
    why: {
      primary: 'Հիմնական դերի իրավունքները բավական են։',
      together: 'Միայն հիմնական դերը բավական չէ, բայց դրան գումարվում են երկրորդ դերի իրավունքները։',
      created: 'Հիմնական դերը՝ accountant-ը, այստեղ կարող է աղյուսակ ստեղծել, և հենց այն էլ կդառնա տերը։',
      denied: 'Ակտիվ դերը պետք եղած իրավունքները չունի, իսկ երկրորդ դերն ակտիվ չէ։',
      primaryOnly: 'Երկրորդ դերն ակտիվ է և կարող է աղյուսակ ստեղծել, բայց CREATE-ի համար կարևոր է միայն հիմնական դերը։ Կատարիր USE ROLE accountant։',
    },
  },
};

export function SessionRoles() {
  const locale = useLocale();
  const t = texts[locale];
  const [primary, setPrimary] = useState<Primary>('analyst');
  const [secondary, setSecondary] = useState<Secondary>('NONE');
  const [statement, setStatement] = useState<Statement>('join');
  const outcome = run(primary, secondary, statement);
  const works = outcome !== 'denied' && outcome !== 'primaryOnly';

  return (
    <Panel title={t.title}>
      <div className="grid gap-5 sm:grid-cols-2">
        <Select label={t.primary} value={primary} options={PRIMARY.map((value) => ({ value, label: value }))} onChange={setPrimary} />
        <Select
          label={t.secondary}
          value={secondary}
          options={SECONDARY.map((value) => ({ value, label: value }))}
          onChange={setSecondary}
        />
        <div className="sm:col-span-2">
          <Select
            label={t.statement}
            value={statement}
            options={STATEMENTS.map((value) => ({ value, label: t.statements[value] }))}
            onChange={setStatement}
          />
        </div>
      </div>
      <pre className="code mt-5">
        <code>{`USE ROLE ${primary};\nUSE SECONDARY ROLES ${secondary};\n\n${SQL[statement]}`}</code>
      </pre>
      <div aria-live="polite" className="mt-5 border-t border-line pt-5">
        <p className="font-semibold">{works ? t.yes : t.no}</p>
        <p className="mt-1">{t.why[outcome]}</p>
      </div>
    </Panel>
  );
}
