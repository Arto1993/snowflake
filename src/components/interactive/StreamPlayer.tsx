'use client';

import { useLocale } from 'next-intl';
import { useState } from 'react';
import type { Locale } from '@/i18n/routing';
import { applyDml, changes, consume, initialTable, type Dml, type StreamType } from '@/lib/stream';
import { Panel } from './Panel';

type Texts = {
  title: string;
  type: string;
  table: string;
  stream: string;
  versions: string;
  bookmark: string;
  version: (n: number, isOffset: boolean) => string;
  empty: string;
  reset: string;
  start: string;
  changed: string;
  read: (rows: number) => string;
  consumed: (version: number) => string;
};

const texts: Record<Locale, Texts> = {
  en: {
    title: 'A table and its stream',
    type: 'Stream type',
    table: 'Change the table',
    stream: 'Use the stream',
    versions: 'Table versions',
    bookmark: 'offset',
    version: (n, isOffset) => `Version ${n}${isOffset ? ', the offset is here' : ''}`,
    empty: 'Empty',
    reset: 'Start over',
    start: 'The stream has just been created, so it is empty. Change the table.',
    changed: 'The table has a new version. The offset has not moved.',
    read: (rows) => `Rows read: ${rows}. The offset has not moved, so you can read them again.`,
    consumed: (version) => `The stream was used in a DML command. The offset moved to version ${version}.`,
  },
  ru: {
    title: 'Таблица и её stream',
    type: 'Тип stream',
    table: 'Изменить таблицу',
    stream: 'Использовать stream',
    versions: 'Версии таблицы',
    bookmark: 'offset',
    version: (n, isOffset) => `Версия ${n}${isOffset ? ', offset здесь' : ''}`,
    empty: 'Пусто',
    reset: 'Начать заново',
    start: 'Stream только что создан, поэтому он пуст. Измените таблицу.',
    changed: 'У таблицы новая версия. Offset не сдвинулся.',
    read: (rows) => `Прочитано строк: ${rows}. Offset не сдвинулся, их можно прочитать ещё раз.`,
    consumed: (version) => `Stream использован в команде DML. Offset сдвинулся на версию ${version}.`,
  },
  hy: {
    title: 'Աղյուսակը և դրա stream-ը',
    type: 'Stream-ի տեսակը',
    table: 'Փոխել աղյուսակը',
    stream: 'Օգտագործել stream-ը',
    versions: 'Աղյուսակի տարբերակները',
    bookmark: 'offset',
    version: (n, isOffset) => `Տարբերակ ${n}${isOffset ? ', offset-ն այստեղ է' : ''}`,
    empty: 'Դատարկ է',
    reset: 'Սկսել նորից',
    start: 'Stream-ը նոր է ստեղծվել, դրա համար դատարկ է։ Փոխիր աղյուսակը։',
    changed: 'Աղյուսակը նոր տարբերակ ունի։ Offset-ը չի տեղաշարժվել։',
    read: (rows) => `Կարդացվել է ${rows} տող։ Offset-ը չի տեղաշարժվել, դրանք կարելի է նորից կարդալ։`,
    consumed: (version) => `Stream-ն օգտագործվել է DML հրամանում։ Offset-ը տեղափոխվել է ${version}-րդ տարբերակ։`,
  },
};

const TYPES: { value: StreamType; label: string }[] = [
  { value: 'standard', label: 'Standard' },
  { value: 'appendOnly', label: 'Append-only' },
];
const MAX_VERSIONS = 12;
const READ = 'SELECT * FROM orders_stream;';
const CONSUME = 'INSERT INTO orders_history\n  SELECT id, amount FROM orders_stream;';

export function StreamPlayer() {
  const t = texts[useLocale()];
  const [type, setType] = useState<StreamType>('standard');
  const [state, setState] = useState(initialTable);
  const [last, setLast] = useState({ sql: 'CREATE STREAM orders_stream ON TABLE orders;', note: t.start });
  const stream = changes(state, type);
  const full = state.version === MAX_VERSIONS;

  function change(kind: Dml) {
    const next = applyDml(state, kind);
    setState(next.state);
    setLast({ sql: next.sql, note: t.changed });
  }

  return (
    <Panel title={t.title}>
      <div role="group" aria-label={t.type} className="flex flex-wrap gap-2">
        {TYPES.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            aria-pressed={type === value}
            onClick={() => setType(value)}
            className="btn border border-line aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-on-primary"
          >
            {label}
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <fieldset>
          <legend className="mb-2 text-sm font-medium">{t.table}</legend>
          <div className="flex flex-wrap gap-2">
            {(['insert', 'update', 'delete'] as const).map((kind) => (
              <button
                key={kind}
                type="button"
                disabled={full || (kind !== 'insert' && state.rows.length === 0)}
                onClick={() => change(kind)}
                className="btn border border-line px-3 font-mono text-sm uppercase enabled:hover:border-primary disabled:opacity-50"
              >
                {kind}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="mb-2 text-sm font-medium">{t.stream}</legend>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setLast({ sql: READ, note: t.read(stream.length) })}
              className="btn border border-line px-3 font-mono text-sm hover:border-primary"
            >
              SELECT
            </button>
            <button
              type="button"
              onClick={() => {
                setState(consume(state));
                setLast({ sql: CONSUME, note: t.consumed(state.version) });
              }}
              className="btn border border-line px-3 font-mono text-sm hover:border-primary"
            >
              INSERT … SELECT
            </button>
          </div>
        </fieldset>
      </div>

      <pre className="code">
        <code>{last.sql}</code>
      </pre>
      <p aria-live="polite">{last.note}</p>

      <div className="mt-6">
        <p className="mb-2 text-sm text-muted">{t.versions}</p>
        <ol className="flex flex-wrap gap-x-1 gap-y-3">
          {Array.from({ length: state.version }, (_, i) => i + 1).map((n) => (
            <li key={n} aria-label={t.version(n, n === state.offset)} className="w-12 text-center text-sm">
              <span
                className={`block rounded-sm border py-1.5 tabular-nums ${
                  n > state.offset ? 'border-primary bg-primary text-on-primary' : 'border-line'
                }`}
              >
                v{n}
              </span>
              {n === state.offset && <span className="mt-1 block font-medium text-primary">{t.bookmark}</span>}
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-6 grid gap-6 sm:grid-cols-[2fr_3fr]">
        <div>
          <p className="mb-1 font-mono text-sm font-semibold">orders</p>
          <table>
            <thead>
              <tr>
                <th>id</th>
                <th>amount</th>
              </tr>
            </thead>
            <tbody>
              {state.rows.map((row) => (
                <tr key={row.id} className="tabular-nums">
                  <td>{row.id}</td>
                  <td>{row.amount}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {state.rows.length === 0 && <p className="mt-2 text-sm text-muted">{t.empty}</p>}
        </div>
        <div>
          <p className="mb-1 font-mono text-sm font-semibold">orders_stream</p>
          <table>
            <thead>
              <tr>
                <th>id</th>
                <th>amount</th>
                <th>action</th>
                <th>isupdate</th>
              </tr>
            </thead>
            <tbody>
              {stream.map((row) => (
                <tr key={`${row.id}${row.action}`} className="tabular-nums">
                  <td>{row.id}</td>
                  <td>{row.amount}</td>
                  <td>{row.action}</td>
                  <td>{String(row.isUpdate).toUpperCase()}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {stream.length === 0 && <p className="mt-2 text-sm text-muted">{t.empty}</p>}
        </div>
      </div>

      <button
        type="button"
        onClick={() => {
          setState(initialTable);
          setLast({ sql: 'CREATE STREAM orders_stream ON TABLE orders;', note: t.start });
        }}
        className="btn mt-6 border border-line hover:border-primary"
      >
        {t.reset}
      </button>
    </Panel>
  );
}
