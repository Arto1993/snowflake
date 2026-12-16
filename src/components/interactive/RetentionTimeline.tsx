'use client';

import { useLocale } from 'next-intl';
import { useId, useState } from 'react';
import type { Locale } from '@/i18n/routing';
import { failSafeDays, retentionChoices, stageOn, type RetentionEdition, type Stage, type TableType } from '@/lib/retention';
import { Panel, Select } from './Panel';

type Texts = {
  title: string;
  edition: string;
  enterprise: string;
  table: string;
  retention: string;
  passed: string;
  days: (n: number) => string;
  period: (stage: string, days: string) => string;
  after: string;
  stages: Record<Stage, string>;
  noFailSafe: string;
  session: string;
};

const russianPlural = new Intl.PluralRules('ru');
const RUSSIAN_DAYS: Partial<Record<Intl.LDMLPluralRule, string>> = { one: 'день', few: 'дня', many: 'дней' };

const texts: Record<Locale, Texts> = {
  en: {
    title: 'Who can bring the data back',
    edition: 'Edition',
    enterprise: 'Enterprise and higher',
    table: 'Table type',
    retention: 'Length of Time Travel',
    passed: 'Full days since the change',
    days: (n) => `${n} ${n === 1 ? 'day' : 'days'}`,
    period: (stage, days) => `${stage}: ${days}`,
    after: 'After that, the data is gone',
    stages: {
      travel: 'You can do it yourself: read the old data with AT or BEFORE, clone it, or run UNDROP for a dropped table.',
      failsafe: 'Only Snowflake Support can try. SQL commands don’t work any more.',
      gone: 'Nobody. The data is deleted for good.',
    },
    noFailSafe: 'This type of table has no Fail-safe.',
    session: 'A temporary table also disappears when its session ends, even if a day hasn’t passed yet.',
  },
  ru: {
    title: 'Кто может вернуть данные',
    edition: 'Редакция',
    enterprise: 'Enterprise и выше',
    table: 'Тип таблицы',
    retention: 'Длина Time Travel',
    passed: 'Полных дней после изменения',
    days: (n) => `${n} ${RUSSIAN_DAYS[russianPlural.select(n)]}`,
    period: (stage, days) => `${stage}: ${days}`,
    after: 'После этого данных больше нет',
    stages: {
      travel: 'Вы сами: прочитать старые данные через AT или BEFORE, клонировать их или вернуть удалённую таблицу через UNDROP.',
      failsafe: 'Только поддержка Snowflake может попробовать. Команды SQL уже не работают.',
      gone: 'Никто. Данные удалены навсегда.',
    },
    noFailSafe: 'У таблиц этого типа нет Fail-safe.',
    session: 'Temporary-таблица исчезает и вместе со своей сессией, даже если день ещё не прошёл.',
  },
  hy: {
    title: 'Ով կարող է վերադարձնել տվյալները',
    edition: 'Edition',
    enterprise: 'Enterprise և բարձր',
    table: 'Աղյուսակի տեսակ',
    retention: 'Time Travel-ի տևողություն',
    passed: 'Փոփոխությունից հետո անցած լրիվ օրեր',
    days: (n) => `${n} օր`,
    period: (stage, days) => `${stage}՝ ${days}`,
    after: 'Դրանից հետո տվյալներն այլևս չկան',
    stages: {
      travel: 'Դու ինքդ. կարող ես հին տվյալները կարդալ AT-ով կամ BEFORE-ով, clone անել կամ ջնջված աղյուսակը վերադարձնել UNDROP-ով։',
      failsafe: 'Միայն Snowflake-ի աջակցությունը կարող է փորձել։ SQL հրամաններն այլևս չեն աշխատում։',
      gone: 'Ոչ ոք։ Տվյալներն ընդմիշտ ջնջված են։',
    },
    noFailSafe: 'Այս տեսակի աղյուսակը Fail-safe չունի։',
    session: 'Temporary աղյուսակն անհետանում է նաև իր session-ի հետ, նույնիսկ եթե մեկ օր դեռ չի անցել։',
  },
};

const EDITIONS: RetentionEdition[] = ['standard', 'enterprise'];
const TABLES: { value: TableType; label: string }[] = [
  { value: 'permanent', label: 'Permanent' },
  { value: 'transient', label: 'Transient' },
  { value: 'temporary', label: 'Temporary' },
];

export function RetentionTimeline() {
  const t = texts[useLocale()];
  const slider = useId();
  const [edition, setEdition] = useState<RetentionEdition>('enterprise');
  const [table, setTable] = useState<TableType>('permanent');
  const [wanted, setWanted] = useState(7);
  const [day, setDay] = useState(3);

  const choices = retentionChoices(edition, table);
  const retention = Math.max(...choices.filter((days) => days <= wanted));
  const failSafe = failSafeDays(table);
  // A few more days at the end, to show that the data is gone.
  const total = retention + failSafe + Math.max(2, Math.round((retention + failSafe) / 10));
  const passed = Math.min(day, total - 1);
  const stage = stageOn(passed, retention, table);
  const parts = [
    { key: 'travel', days: retention, label: t.period('Time Travel', t.days(retention)), className: 'bg-primary' },
    { key: 'failsafe', days: failSafe, label: t.period('Fail-safe', t.days(failSafe)), className: 'bg-level-mid' },
    { key: 'gone', days: total - retention - failSafe, label: t.after, className: 'bg-level-none' },
  ];

  return (
    <Panel title={t.title}>
      <div className="grid gap-5 sm:grid-cols-3">
        <Select
          label={t.edition}
          value={edition}
          onChange={setEdition}
          options={EDITIONS.map((value) => ({ value, label: value === 'standard' ? 'Standard' : t.enterprise }))}
        />
        <Select label={t.table} value={table} onChange={setTable} options={TABLES} />
        <Select
          label={t.retention}
          value={String(retention)}
          onChange={(value) => setWanted(Number(value))}
          options={choices.map((days) => ({ value: String(days), label: t.days(days) }))}
        />
      </div>

      <div className="mt-6 mb-2 flex items-baseline justify-between gap-3 text-sm">
        <label htmlFor={slider} className="font-medium">
          {t.passed}
        </label>
        <span className="tabular-nums">{passed}</span>
      </div>
      <input
        id={slider}
        type="range"
        min={0}
        max={total - 1}
        value={passed}
        aria-valuetext={t.days(passed)}
        onChange={(e) => setDay(Number(e.target.value))}
        className="h-11 w-full accent-primary"
      />
      <div className="relative py-1" aria-hidden>
        <div className="flex h-5 overflow-hidden rounded-sm">
          {parts.map((part) => (
            <div key={part.key} className={part.className} style={{ flexGrow: part.days }} />
          ))}
        </div>
        <div
          className="absolute inset-y-0 w-1 -translate-x-1/2 rounded-sm bg-ink"
          style={{ left: `${((passed + 0.5) / total) * 100}%` }}
        />
      </div>
      <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm">
        {parts.map((part) => (
          <li key={part.key} className="flex items-center gap-2">
            <span className={`size-3 shrink-0 rounded-sm ${part.className}`} aria-hidden />
            {part.label}
          </li>
        ))}
      </ul>

      <div aria-live="polite" data-stage={stage} className="mt-5 border-l-4 border-primary pl-4">
        <p>{t.stages[stage]}</p>
        {failSafe === 0 && <p className="mt-2">{table === 'temporary' ? `${t.noFailSafe} ${t.session}` : t.noFailSafe}</p>}
      </div>
    </Panel>
  );
}
