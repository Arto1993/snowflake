'use client';

import { useLocale } from 'next-intl';
import { useReducer } from 'react';
import type { Locale } from '@/i18n/routing';
import { copied, reduce, SIZE, START, stored, type CloneAction } from '@/lib/cloneStorage';
import { Panel } from './Panel';

type Texts = {
  title: string;
  source: string;
  clone: string;
  none: string;
  actions: Record<CloneAction, string>;
  stored: string;
  copies: string;
  notes: Record<CloneAction, (id: number) => string>;
  history: string;
};

const texts: Record<Locale, Texts> = {
  en: {
    title: 'What a clone stores',
    source: 'Source',
    clone: 'Clone',
    none: 'no table',
    actions: {
      clone: 'Create a clone',
      changeClone: 'Change the clone',
      changeSource: 'Change the source',
      dropSource: 'Drop the source',
      reset: 'Start again',
    },
    stored: 'Micro-partitions stored',
    copies: 'With ordinary copying',
    notes: {
      reset: () => 'The table consists of four micro-partitions. Create a clone.',
      clone: () => 'Nothing was copied. Both tables point to the same four micro-partitions.',
      changeClone: (id) => `The change wrote micro-partition ${id} for the clone only. The source stayed the same.`,
      changeSource: (id) => `The source now uses micro-partition ${id}. If the clone needs the old one, it stays in storage.`,
      dropSource: () => 'The clone still works. The micro-partitions that it uses stay in storage.',
    },
    history: 'Time Travel history is not counted here.',
  },
  ru: {
    title: 'Что хранит клон',
    source: 'Источник',
    clone: 'Клон',
    none: 'таблицы нет',
    actions: {
      clone: 'Создать клон',
      changeClone: 'Изменить клон',
      changeSource: 'Изменить источник',
      dropSource: 'Удалить источник',
      reset: 'Сначала',
    },
    stored: 'Хранится micro-partitions',
    copies: 'При обычном копировании',
    notes: {
      reset: () => 'Таблица состоит из четырёх micro-partitions. Создайте клон.',
      clone: () => 'Ничего не скопировано. Обе таблицы ссылаются на те же четыре micro-partitions.',
      changeClone: (id) => `Изменение записало micro-partition ${id} только для клона. Источник остался прежним.`,
      changeSource: (id) => `Источник теперь использует micro-partition ${id}. Если старая нужна клону, она остаётся в хранилище.`,
      dropSource: () => 'Клон продолжает работать. Micro-partitions, которые он использует, остаются в хранилище.',
    },
    history: 'История Time Travel здесь не учитывается.',
  },
  hy: {
    title: 'Ինչ է պահում clone-ը',
    source: 'Աղբյուր',
    clone: 'Clone',
    none: 'աղյուսակ չկա',
    actions: {
      clone: 'Ստեղծել clone',
      changeClone: 'Փոխել clone-ը',
      changeSource: 'Փոխել աղբյուրը',
      dropSource: 'Ջնջել աղբյուրը',
      reset: 'Սկսել նորից',
    },
    stored: 'Պահվող micro-partition-ներ',
    copies: 'Սովորական պատճենելիս',
    notes: {
      reset: () => 'Աղյուսակը բաղկացած է չորս micro-partition-ից։ Ստեղծիր clone։',
      clone: () => 'Ոչինչ չի պատճենվել։ Երկու աղյուսակն էլ հղվում են նույն չորս micro-partition-ին։',
      changeClone: (id) => `Փոփոխությունը գրեց ${id} համարի micro-partition-ը միայն clone-ի համար։ Աղբյուրը նույնն է մնացել։`,
      changeSource: (id) => `Աղբյուրը հիմա օգտագործում է ${id} համարի micro-partition-ը։ Եթե հինը պետք է clone-ին, այն մնում է պահոցում։`,
      dropSource: () => 'Clone-ը շարունակում է աշխատել։ Դրա օգտագործած micro-partition-ները մնում են պահոցում։',
    },
    history: 'Time Travel-ի պատմությունն այստեղ հաշված չէ։',
  },
};

export function CloneStorage() {
  const t = texts[useLocale()];
  const [state, dispatch] = useReducer(reduce, START);
  const buttons: CloneAction[] = state.clone
    ? ['changeClone', ...(state.source ? (['changeSource', 'dropSource'] as const) : []), 'reset']
    : ['clone'];

  return (
    <Panel title={t.title}>
      <div className="flex flex-col gap-4">
        {([[t.source, state.source], [t.clone, state.clone]] as const).map(([label, table]) => (
          <div key={label} className="sm:flex sm:items-center">
            <span className="block w-24 shrink-0 text-sm font-medium">{label}</span>
            {table ? (
              <ol className="mt-1 flex gap-2 sm:mt-0">
                {table.map((id, i) => (
                  <li
                    key={i}
                    className={`flex size-11 items-center justify-center rounded-sm border tabular-nums ${
                      id > SIZE ? 'border-primary bg-primary text-on-primary' : 'border-line bg-tint'
                    }`}
                  >
                    {id}
                  </li>
                ))}
              </ol>
            ) : (
              <span className="flex h-11 items-center text-sm text-muted">{t.none}</span>
            )}
          </div>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {buttons.map((action) => (
          <button key={action} type="button" onClick={() => dispatch(action)} className="btn-quiet">
            {t.actions[action]}
          </button>
        ))}
      </div>

      <div aria-live="polite" className="mt-6">
        <p>{t.notes[state.action](state.last)}</p>
        <dl className="mt-4 flex flex-wrap gap-x-10 gap-y-3">
          <div>
            <dt className="text-sm text-muted">{t.stored}</dt>
            <dd className="text-2xl font-semibold tabular-nums">{stored(state)}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted">{t.copies}</dt>
            <dd className="text-2xl font-semibold tabular-nums">{copied(state)}</dd>
          </div>
        </dl>
      </div>
      <p className="mt-4 text-sm text-muted">{t.history}</p>
    </Panel>
  );
}
