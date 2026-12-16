'use client';

import { useLocale } from 'next-intl';
import { useState } from 'react';
import type { Locale } from '@/i18n/routing';
import { formatNumber } from '@/lib/format';
import { ACTIONS, code, query, rowsToClient, type Action, type Steps } from '@/lib/lazyFrame';
import { Panel, Select } from './Panel';

type Texts = {
  title: string;
  steps: Record<keyof Steps, string>;
  action: string;
  none: string;
  queries: string;
  rows: string;
  why: Record<Action, string>;
  heavy: string;
  simplified: string;
};

const texts: Record<Locale, Texts> = {
  en: {
    title: 'What Snowpark sends',
    steps: { filter: 'Keep orders over 1000', group: 'Total by country' },
    action: 'Last step',
    none: 'No action',
    queries: 'Queries sent:',
    rows: 'Rows that came to the program:',
    why: {
      none: 'So far this is only a description. The warehouse isn’t working, and there is nothing to pay for.',
      show: 'The warehouse ran one query, and only the first rows came back.',
      count: 'The warehouse counted the rows, and one number came back.',
      collect: 'The whole result is now in the memory of the program.',
      save: 'The result was saved as a table in Snowflake. Nothing came to the program.',
    },
    heavy: 'That’s a lot for the memory of one computer. Reduce the data first or use save_as_table().',
    simplified: 'What the warehouse runs, in a simplified form:',
  },
  ru: {
    title: 'Что отправляет Snowpark',
    steps: { filter: 'Оставить заказы дороже 1000', group: 'Сумма по странам' },
    action: 'Последний шаг',
    none: 'Без действия',
    queries: 'Отправлено запросов:',
    rows: 'Строк пришло в программу:',
    why: {
      none: 'Пока это только описание. Warehouse не работает, и платить не за что.',
      show: 'Warehouse выполнил один запрос, а вернулись только первые строки.',
      count: 'Warehouse посчитал строки, и вернулось одно число.',
      collect: 'Весь результат теперь в памяти программы.',
      save: 'Результат сохранён таблицей в Snowflake. В программу ничего не пришло.',
    },
    heavy: 'Для памяти одного компьютера это много. Сначала уменьшите данные или возьмите save_as_table().',
    simplified: 'Что выполняет warehouse, в упрощённом виде:',
  },
  hy: {
    title: 'Ի՞նչ է ուղարկում Snowpark-ը',
    steps: { filter: 'Թողնել 1000-ից թանկ պատվերները', group: 'Գումարը՝ ըստ երկրների' },
    action: 'Վերջին քայլը',
    none: 'Առանց action-ի',
    queries: 'Ուղարկված հարցումներ՝',
    rows: 'Ծրագիր հասած տողեր՝',
    why: {
      none: 'Առայժմ սա միայն նկարագրություն է։ Warehouse-ը չի աշխատում, և վճարելու բան չկա։',
      show: 'Warehouse-ը կատարեց մեկ հարցում, իսկ հետ եկան միայն առաջին տողերը։',
      count: 'Warehouse-ը հաշվեց տողերը, և հետ եկավ մեկ թիվ։',
      collect: 'Ամբողջ արդյունքն արդեն ծրագրի հիշողության մեջ է։',
      save: 'Արդյունքը պահվեց Snowflake-ում՝ որպես աղյուսակ։ Ծրագիր ոչինչ չեկավ։',
    },
    heavy: 'Մեկ համակարգչի հիշողության համար սա շատ է։ Նախ քչացրու տվյալները կամ վերցրու save_as_table()։',
    simplified: 'Ի՞նչ է կատարում warehouse-ը (պարզեցված տեսքով)',
  },
};

const LABELS: Record<Exclude<Action, 'none'>, string> = {
  show: 'show()',
  count: 'count()',
  collect: 'collect()',
  save: 'save_as_table()',
};

const STEPS = ['filter', 'group'] as const;

export function LazyFrame() {
  const locale = useLocale();
  const t = texts[locale];
  const [steps, setSteps] = useState<Steps>({ filter: true, group: false });
  const [action, setAction] = useState<Action>('none');
  const sql = query(steps, action);
  const rows = rowsToClient(steps, action);

  return (
    <Panel title={t.title}>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          {STEPS.map((step) => (
            <label key={step} className="flex min-h-11 cursor-pointer items-start gap-3 py-2.5">
              <input
                type="checkbox"
                className="mt-1 size-4 shrink-0 accent-primary"
                checked={steps[step]}
                onChange={(e) => setSteps({ ...steps, [step]: e.target.checked })}
              />
              {t.steps[step]}
            </label>
          ))}
        </div>
        <Select
          label={t.action}
          value={action}
          options={ACTIONS.map((value) => ({ value, label: value === 'none' ? t.none : LABELS[value] }))}
          onChange={setAction}
        />
      </div>
      <pre className="code mt-4">
        <code>{code(steps, action)}</code>
      </pre>
      <div aria-live="polite" className="mt-5 border-t border-line pt-5">
        <p>
          {t.queries} <strong>{sql ? 1 : 0}</strong>
        </p>
        <p className="mt-1">
          {t.rows} <strong>{formatNumber(locale, rows)}</strong>
        </p>
        <p className="mt-3">{t.why[action]}</p>
        {rows > 100_000 && <p className="mt-2 text-danger">{t.heavy}</p>}
        {sql && (
          <>
            <p className="mt-4 text-sm text-muted">{t.simplified}</p>
            <pre className="code mt-2">
              <code>{sql}</code>
            </pre>
          </>
        )}
      </div>
    </Panel>
  );
}
