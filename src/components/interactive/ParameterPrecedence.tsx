'use client';

import { useLocale } from 'next-intl';
import { useState } from 'react';
import type { Locale } from '@/i18n/routing';
import {
  effective,
  PARAMETERS,
  showParameters,
  SPECS,
  type Level,
  type Parameter,
  type Values,
} from '@/lib/parameterLevels';
import { Panel, Select } from './Panel';

type Texts = {
  title: string;
  parameter: string;
  notSet: string;
  applies: string;
  from: Record<Level, string>;
  fromDefault: string;
  sides: (session: string, warehouse: string) => string;
  retention: string;
};

const texts: Record<Locale, Texts> = {
  en: {
    title: 'Which value applies?',
    parameter: 'Parameter',
    notSet: 'Not set',
    applies: 'Applies',
    from: {
      account: 'The value comes from the account: nobody has set it closer.',
      user: 'The value comes from the user.',
      session: 'The value comes from the session.',
      database: 'The value comes from the database.',
      schema: 'The value comes from the schema.',
      table: 'The value comes from the table itself.',
      warehouse: 'The value comes from the warehouse.',
    },
    fromDefault: 'Nobody has set the parameter, so this is Snowflake’s default.',
    sides: (session, warehouse) => `Session side: ${session}. Warehouse: ${warehouse}. The lower one applies.`,
    retention: 'A period longer than 1 day needs Enterprise Edition or higher.',
  },
  ru: {
    title: 'Какое значение действует?',
    parameter: 'Параметр',
    notSet: 'Не задано',
    applies: 'Действует',
    from: {
      account: 'Значение взято с уровня аккаунта: ближе его никто не задал.',
      user: 'Значение задано у пользователя.',
      session: 'Значение задано в сессии.',
      database: 'Значение задано у базы.',
      schema: 'Значение задано у схемы.',
      table: 'Значение задано у самой таблицы.',
      warehouse: 'Значение задано у warehouse.',
    },
    fromDefault: 'Параметр никто не задал, поэтому это значение Snowflake по умолчанию.',
    sides: (session, warehouse) => `Со стороны сессии: ${session}. У warehouse: ${warehouse}. Действует меньшее.`,
    retention: 'Срок больше 1 дня требует Enterprise Edition или выше.',
  },
  hy: {
    title: 'Ո՞ր արժեքն է գործում',
    parameter: 'Պարամետր',
    notSet: 'Տրված չէ',
    applies: 'Գործում է',
    from: {
      account: 'Արժեքը գալիս է account-ից. ավելի մոտ մակարդակում ոչ ոք չի տվել։',
      user: 'Արժեքը տրված է օգտատիրոջ մակարդակում։',
      session: 'Արժեքը տրված է session-ում։',
      database: 'Արժեքը տրված է բազայի մակարդակում։',
      schema: 'Արժեքը տրված է schema-ի մակարդակում։',
      table: 'Արժեքը տրված է հենց աղյուսակի համար։',
      warehouse: 'Արժեքը տրված է warehouse-ի համար։',
    },
    fromDefault: 'Պարամետրը ոչ ոք չի փոխել, ուստի սա Snowflake-ի լռելյայն արժեքն է։',
    sides: (session, warehouse) => `Session-ի կողմից՝ ${session}։ Warehouse-ինը՝ ${warehouse}։ Գործում է փոքրը։`,
    retention: '1 օրից երկար ժամկետի համար պետք է Enterprise Edition կամ բարձր։',
  },
};

const COMMANDS: Record<Level, string> = {
  account: 'ALTER ACCOUNT',
  user: 'ALTER USER anna',
  session: 'ALTER SESSION',
  database: 'ALTER DATABASE shop',
  schema: 'ALTER SCHEMA sales',
  table: 'ALTER TABLE orders',
  warehouse: 'ALTER WAREHOUSE etl_wh',
};

const START: Record<Parameter, Values> = {
  TIMEZONE: { account: 'UTC', user: 'Asia/Yerevan' },
  DATA_RETENTION_TIME_IN_DAYS: { database: '30', table: '7' },
  STATEMENT_TIMEOUT_IN_SECONDS: { session: '3600', warehouse: '600' },
};

export function ParameterPrecedence() {
  const t = texts[useLocale()];
  const [parameter, setParameter] = useState<Parameter>('TIMEZONE');
  const [all, setAll] = useState(START);
  const values = all[parameter];
  const { levels, values: choices } = SPECS[parameter];
  const { value, level, sides } = effective(parameter, values);
  const output = showParameters(parameter, values);

  function setLevel(changed: Level, next: string) {
    setAll({ ...all, [parameter]: { ...values, [changed]: next || undefined } });
  }

  return (
    <Panel title={t.title}>
      <Select
        label={t.parameter}
        value={parameter}
        options={PARAMETERS.map((name) => ({ value: name, label: name }))}
        onChange={setParameter}
      />
      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        {levels.map((name) => (
          <Select
            key={name}
            label={COMMANDS[name]}
            value={values[name] ?? ''}
            options={[{ value: '', label: t.notSet }, ...choices.map((choice) => ({ value: choice, label: choice }))]}
            onChange={(next) => setLevel(name, next)}
          />
        ))}
      </div>
      <div aria-live="polite" className="mt-5 border-t border-line pt-5">
        <p className="text-sm font-medium">{t.applies}</p>
        <p className="mt-1 text-xl font-semibold">{value}</p>
        {sides && <p className="mt-2">{t.sides(sides.session, sides.warehouse)}</p>}
        <p className="mt-2">{level ? t.from[level] : t.fromDefault}</p>
        {parameter === 'DATA_RETENTION_TIME_IN_DAYS' && Number(value) > 1 && (
          <p className="mt-2 text-sm text-muted">{t.retention}</p>
        )}
        {output && (
          <pre className="code mt-4">
            <code>{output}</code>
          </pre>
        )}
      </div>
    </Panel>
  );
}
