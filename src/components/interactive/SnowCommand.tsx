'use client';

import { useLocale } from 'next-intl';
import { useState } from 'react';
import type { Locale } from '@/i18n/routing';
import { EXTRAS, snowCommand, sqlText, type Client, type Extra, type Source } from '@/lib/snowCommand';
import { Panel, Select } from './Panel';

type Texts = {
  title: string;
  source: string;
  sources: Record<Source, string>;
  extras: Record<Extra, string>;
  clients: Record<Client, string>;
  inFile: string;
};

const texts: Record<Locale, Texts> = {
  en: {
    title: 'One request, two clients',
    source: 'What to run',
    sources: { query: 'A short query', file: 'A SQL file' },
    extras: {
      connection: 'Use the connection “dev”',
      variable: 'Put the database name in a variable',
      csv: 'Print the result as CSV',
    },
    clients: { snow: 'Snowflake CLI', snowsql: 'SnowSQL, the older client' },
    inFile: 'In report.sql:',
  },
  ru: {
    title: 'Одна задача, два клиента',
    source: 'Что выполнить',
    sources: { query: 'Короткий запрос', file: 'SQL-файл' },
    extras: {
      connection: 'Взять подключение «dev»',
      variable: 'Вынести имя базы в переменную',
      csv: 'Вывести результат в CSV',
    },
    clients: { snow: 'Snowflake CLI', snowsql: 'SnowSQL, старый клиент' },
    inFile: 'В report.sql:',
  },
  hy: {
    title: 'Մեկ խնդիր, երկու կլիենտ',
    source: 'Ինչ կատարել',
    sources: { query: 'Կարճ հարցում', file: 'SQL ֆայլ' },
    extras: {
      connection: 'Վերցնել «dev» միացումը',
      variable: 'Բազայի անունը տալ փոփոխականով',
      csv: 'Արդյունքը տպել CSV-ով',
    },
    clients: { snow: 'Snowflake CLI', snowsql: 'SnowSQL՝ հին կլիենտը' },
    inFile: 'report.sql-ում՝',
  },
};

export function SnowCommand() {
  const t = texts[useLocale()];
  const [source, setSource] = useState<Source>('query');
  const [extras, setExtras] = useState<ReadonlySet<Extra>>(new Set(['variable']));

  function toggle(extra: Extra) {
    const next = new Set(extras);
    if (!next.delete(extra)) next.add(extra);
    setExtras(next);
  }

  return (
    <Panel title={t.title}>
      <Select
        label={t.source}
        value={source}
        options={(['query', 'file'] as const).map((value) => ({ value, label: t.sources[value] }))}
        onChange={setSource}
      />
      <div className="mt-3">
        {EXTRAS.map((extra) => (
          <label key={extra} className="flex min-h-11 cursor-pointer items-start gap-3 py-2.5">
            <input
              type="checkbox"
              checked={extras.has(extra)}
              onChange={() => toggle(extra)}
              className="mt-1 size-4 shrink-0 accent-primary"
            />
            <span>{t.extras[extra]}</span>
          </label>
        ))}
      </div>
      <div aria-live="polite" className="mt-3 grid grid-cols-1 gap-5">
        {(['snow', 'snowsql'] as const).map((client) => (
          <div key={client} data-client={client}>
            <p className="text-sm font-medium">{t.clients[client]}</p>
            <pre className="code my-2">
              <code>{snowCommand(client, source, extras)}</code>
            </pre>
            {source === 'file' && (
              <p className="text-sm text-muted">
                {t.inFile} <code className="wrap-anywhere">{sqlText(client, extras.has('variable'))}</code>
              </p>
            )}
          </div>
        ))}
      </div>
    </Panel>
  );
}
