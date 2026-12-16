'use client';

import { useLocale } from 'next-intl';
import { useState } from 'react';
import type { Locale } from '@/i18n/routing';
import { KINDS, NAMES, OBJECTS, review, STATEMENTS, TASKS, type ObjectKind, type Privilege, type Task } from '@/lib/grantChecklist';
import { Panel, Select } from './Panel';

type Texts = {
  title: string;
  task: string;
  tasks: Record<Task, string>;
  kinds: Record<ObjectKind, string>;
  works: string;
  fails: string;
  missing: Record<Privilege, string>;
  extra: string;
};

const texts: Record<Locale, Texts> = {
  en: {
    title: 'Which privileges are needed?',
    task: 'What will the role do?',
    tasks: {
      read: 'Read the table',
      insert: 'Add a row',
      create: 'Create a table',
      resize: 'Resize the warehouse',
    },
    kinds: { warehouse: 'Warehouse', database: 'Database', schema: 'Schema', table: 'Table' },
    works: 'The command works.',
    fails: 'The command doesn’t work. What is missing:',
    missing: {
      warehouseUsage: 'The query has nothing to run on.',
      warehouseModify: 'USAGE is enough for queries, but not for changing settings.',
      databaseUsage: 'The role can’t go inside the database.',
      schemaUsage: 'The role can’t go inside the schema.',
      schemaCreate: 'To create a table you need a separate privilege on the schema.',
      tableSelect: 'The role reaches the table, but can’t read rows.',
      tableInsert: 'The role reaches the table, but can’t add rows.',
    },
    extra: 'Not needed for this task:',
  },
  ru: {
    title: 'Какие права нужны?',
    task: 'Что будет делать роль?',
    tasks: {
      read: 'Читать таблицу',
      insert: 'Добавить строку',
      create: 'Создать таблицу',
      resize: 'Изменить размер warehouse',
    },
    kinds: { warehouse: 'Warehouse', database: 'База данных', schema: 'Схема', table: 'Таблица' },
    works: 'Команда выполнится.',
    fails: 'Команда не выполнится. Чего не хватает:',
    missing: {
      warehouseUsage: 'Запросу не на чем выполняться.',
      warehouseModify: 'USAGE хватает для запросов, но не для изменения настроек.',
      databaseUsage: 'Роль не может войти в базу данных.',
      schemaUsage: 'Роль не может войти в схему.',
      schemaCreate: 'Чтобы создать таблицу, нужно отдельное право на схему.',
      tableSelect: 'Роль доходит до таблицы, но не может читать строки.',
      tableInsert: 'Роль доходит до таблицы, но не может добавлять строки.',
    },
    extra: 'Для этой задачи не нужно:',
  },
  hy: {
    title: 'Ի՞նչ իրավունքներ են պետք',
    task: 'Ի՞նչ է անելու դերը',
    tasks: {
      read: 'Կարդալ աղյուսակը',
      insert: 'Ավելացնել տող',
      create: 'Ստեղծել աղյուսակ',
      resize: 'Փոխել warehouse-ի չափը',
    },
    kinds: { warehouse: 'Warehouse', database: 'Բազա', schema: 'Schema', table: 'Աղյուսակ' },
    works: 'Հրամանը կկատարվի։',
    fails: 'Հրամանը չի կատարվի։ Ահա թե ինչն է պակասում՝',
    missing: {
      warehouseUsage: 'Հարցումը կատարելու տեղ չկա։',
      warehouseModify: 'USAGE-ը բավական է հարցումների համար, բայց ոչ կարգավորումները փոխելու։',
      databaseUsage: 'Դերը չի կարող մտնել բազա։',
      schemaUsage: 'Դերը չի կարող մտնել schema։',
      schemaCreate: 'Աղյուսակ ստեղծելու համար schema-ի վրա առանձին իրավունք է պետք։',
      tableSelect: 'Դերը հասնում է աղյուսակին, բայց չի կարող տողեր կարդալ։',
      tableInsert: 'Դերը հասնում է աղյուսակին, բայց չի կարող տողեր ավելացնել։',
    },
    extra: 'Այս գործի համար պետք չէ՝',
  },
};

const kindOf = (privilege: Privilege) =>
  KINDS.find((kind) => (OBJECTS[kind].privileges as readonly Privilege[]).includes(privilege))!;

export function GrantChecklist() {
  const locale = useLocale();
  const t = texts[locale];
  const [task, setTask] = useState<Task>('read');
  const [granted, setGranted] = useState<Privilege[]>(['tableSelect']);
  const { missing, extra } = review(task, granted);

  return (
    <Panel title={t.title}>
      <Select label={t.task} value={task} options={TASKS.map((value) => ({ value, label: t.tasks[value] }))} onChange={setTask} />
      <pre className="code mt-4">
        <code>{STATEMENTS[task]}</code>
      </pre>
      <div className="mt-5 grid gap-x-8 gap-y-4 sm:grid-cols-2">
        {KINDS.map((kind) => (
          <fieldset key={kind}>
            <legend className="text-sm font-medium">
              {t.kinds[kind]} <code>{OBJECTS[kind].name}</code>
            </legend>
            {OBJECTS[kind].privileges.map((privilege) => (
              <label key={privilege} className="flex min-h-11 cursor-pointer items-start gap-3 py-2.5">
                <input
                  type="checkbox"
                  className="mt-1 size-4 shrink-0 accent-primary"
                  checked={granted.includes(privilege)}
                  onChange={(e) =>
                    setGranted(e.target.checked ? [...granted, privilege] : granted.filter((one) => one !== privilege))
                  }
                />
                {NAMES[privilege]}
              </label>
            ))}
          </fieldset>
        ))}
      </div>
      <div aria-live="polite" className="mt-5 border-t border-line pt-5">
        <p className="font-semibold">{missing.length ? t.fails : t.works}</p>
        {missing.length > 0 && (
          <ul className="mt-2 flex list-disc flex-col gap-2 pl-5">
            {missing.map((privilege) => (
              <li key={privilege}>
                <code>
                  {NAMES[privilege]} ON {kindOf(privilege).toUpperCase()}
                </code>{' '}
                {t.missing[privilege]}
              </li>
            ))}
          </ul>
        )}
        {extra.length > 0 && (
          <p className="mt-3 text-muted">
            {t.extra} {extra.map((privilege) => `${NAMES[privilege]} ON ${kindOf(privilege).toUpperCase()}`).join(', ')}
          </p>
        )}
      </div>
    </Panel>
  );
}
