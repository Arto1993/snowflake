'use client';

import { useLocale } from 'next-intl';
import { useState } from 'react';
import type { Locale } from '@/i18n/routing';
import { loadFiles, loadStatement, ON_ERROR, type FileResult, type OnError } from '@/lib/copyInto';
import { Panel, Select } from './Panel';

const FILES = [
  { name: 'orders_1.csv', rows: 100, bad: 0 },
  { name: 'orders_2.csv', rows: 100, bad: 2 },
  { name: 'orders_3.csv', rows: 100, bad: 20 },
];

type Texts = {
  title: string;
  file: string;
  result: string;
  rows: string;
  contents: (rows: number, bad: number) => string;
  total: string;
  status: Record<FileResult['status'], string>;
};

const texts: Record<Locale, Texts> = {
  en: {
    title: 'Three files, one COPY INTO',
    file: 'File',
    result: 'Result',
    rows: 'Rows loaded',
    contents: (rows, bad) => `${rows} rows, ${bad} bad`,
    total: 'Total in the table',
    status: {
      loaded: 'Loaded',
      partial: 'Loaded without the bad rows',
      skipped: 'Skipped',
      aborted: 'Load stopped',
    },
  },
  ru: {
    title: 'Три файла, один COPY INTO',
    file: 'Файл',
    result: 'Результат',
    rows: 'Строк',
    contents: (rows, bad) => `строк: ${rows}, плохих: ${bad}`,
    total: 'Всего в таблице',
    status: {
      loaded: 'Загружен',
      partial: 'Загружен без плохих строк',
      skipped: 'Пропущен',
      aborted: 'Загрузка остановлена',
    },
  },
  hy: {
    title: 'Երեք ֆայլ, մեկ COPY INTO',
    file: 'Ֆայլ',
    result: 'Արդյունք',
    rows: 'Բեռնված տողեր',
    contents: (rows, bad) => `${rows} տող, ${bad} սխալ`,
    total: 'Ընդամենն աղյուսակում',
    status: {
      loaded: 'Բեռնվել է',
      partial: 'Բեռնվել է առանց սխալ տողերի',
      skipped: 'Բաց է թողնվել',
      aborted: 'Բեռնումը կանգնել է',
    },
  },
};

export function LoadSimulator() {
  const t = texts[useLocale()];
  const [onError, setOnError] = useState<OnError>('ABORT_STATEMENT');
  const results = loadFiles(FILES, onError);

  return (
    <Panel title={t.title}>
      <div className="max-w-xs">
        <Select
          label="ON_ERROR"
          value={onError}
          options={ON_ERROR.map((value) => ({ value, label: value }))}
          onChange={setOnError}
        />
      </div>
      <pre className="code">
        <code>{loadStatement(onError)}</code>
      </pre>
      <div aria-live="polite">
        <table>
          <thead>
            <tr>
              <th>{t.file}</th>
              <th>{t.result}</th>
              <th className="text-right">{t.rows}</th>
            </tr>
          </thead>
          <tbody>
            {FILES.map((file, i) => (
              <tr key={file.name}>
                <td>
                  <span className="font-mono text-sm">{file.name}</span>
                  <span className="block text-sm text-muted">{t.contents(file.rows, file.bad)}</span>
                </td>
                <td>{t.status[results[i]!.status]}</td>
                <td className="text-right tabular-nums">{results[i]!.loaded}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-4">
          {t.total}{' '}
          <strong className="text-2xl tabular-nums">{results.reduce((sum, item) => sum + item.loaded, 0)}</strong>
        </p>
      </div>
    </Panel>
  );
}
