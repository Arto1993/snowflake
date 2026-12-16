'use client';

import { useLocale } from 'next-intl';
import { useState } from 'react';
import type { Locale } from '@/i18n/routing';
import {
  COMMANDS,
  CONTEXTS,
  lookUp,
  NAMES,
  type Command,
  type Context,
  type Name,
} from '@/lib/nameLookup';
import { Panel, Select } from './Panel';

type Texts = {
  title: string;
  context: string;
  noContext: string;
  command: string;
  name: string;
  tried: string;
  found: string;
  missing: string;
  noDatabase: string;
};

const texts: Record<Locale, Texts> = {
  en: {
    title: 'Which table will Snowflake find?',
    context: 'Current schema',
    noContext: 'No database chosen',
    command: 'Command',
    name: 'Name in the command',
    tried: 'Snowflake looks for',
    found: 'Found. The command works with this table.',
    missing: 'Error: there is no such table.',
    noDatabase: 'Error: the name has no database, and the session has no current one. Write the full name or run USE DATABASE.',
  },
  ru: {
    title: 'Какую таблицу найдёт Snowflake?',
    context: 'Текущая схема',
    noContext: 'База не выбрана',
    command: 'Команда',
    name: 'Имя в команде',
    tried: 'Snowflake ищет',
    found: 'Найдено. Команда работает с этой таблицей.',
    missing: 'Ошибка: такой таблицы нет.',
    noDatabase: 'Ошибка: в имени нет базы, а в сессии база не выбрана. Напишите полное имя или выполните USE DATABASE.',
  },
  hy: {
    title: 'Ո՞ր աղյուսակը կգտնի Snowflake-ը',
    context: 'Ընթացիկ schema',
    noContext: 'Բազա ընտրված չէ',
    command: 'Հրաման',
    name: 'Անունը հրամանում',
    tried: 'Snowflake-ը փնտրում է',
    found: 'Գտավ։ Հրամանն աշխատում է այս աղյուսակի հետ։',
    missing: 'Սխալ. այդպիսի աղյուսակ չկա։',
    noDatabase: 'Սխալ. անվան մեջ բազա չկա, session-ում էլ բազա ընտրված չէ։ Գրիր լրիվ անունը կամ կատարիր USE DATABASE։',
  },
};

const COMMAND_LABELS: Record<Command, string> = { select: 'SELECT … FROM', insert: 'INSERT INTO' };

export function NameResolver() {
  const t = texts[useLocale()];
  const [context, setContext] = useState<Context>('sales');
  const [command, setCommand] = useState<Command>('select');
  const [name, setName] = useState<Name>('customers');
  const { tried, found, noDatabase } = lookUp(context, command, name);

  return (
    <Panel title={t.title}>
      <div className="grid gap-5 sm:grid-cols-3">
        <Select
          label={t.context}
          value={context}
          options={CONTEXTS.map((value) => ({ value, label: value === 'none' ? t.noContext : `shop.${value}` }))}
          onChange={setContext}
        />
        <Select
          label={t.command}
          value={command}
          options={COMMANDS.map((value) => ({ value, label: COMMAND_LABELS[value] }))}
          onChange={setCommand}
        />
        <Select
          label={t.name}
          value={name}
          options={NAMES.map((value) => ({ value, label: value }))}
          onChange={setName}
        />
      </div>
      <div aria-live="polite" className="mt-5 border-t border-line pt-5">
        {tried.length > 0 && (
          <>
            <p className="text-sm font-medium">{t.tried}</p>
            <ol className="my-2">
              {tried.map((full) => (
                <li key={full}>
                  <code className={`wrap-anywhere ${full === found ? 'font-semibold text-primary' : ''}`}>{full}</code>
                </li>
              ))}
            </ol>
          </>
        )}
        <p className="font-semibold">{noDatabase ? t.noDatabase : found ? t.found : t.missing}</p>
      </div>
    </Panel>
  );
}
