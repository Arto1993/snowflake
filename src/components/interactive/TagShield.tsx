'use client';

import { useLocale } from 'next-intl';
import { useState } from 'react';
import type { Locale } from '@/i18n/routing';
import { COLUMNS, protection, protectsNewTables, TAG_LEVELS, type Protection, type Shield, type TagLevel } from '@/lib/tagShield';
import { Panel, Select } from './Panel';

type Texts = {
  title: string;
  level: string;
  levels: Record<TagLevel, string>;
  switches: Record<keyof Shield, string>;
  masked: string;
  open: string;
  why: Record<Protection, string>;
  future: Record<'yes' | 'no', string>;
};

const texts: Record<Locale, Texts> = {
  en: {
    title: 'What does the tag protect?',
    level: 'Where is the tag pii set?',
    levels: {
      schema: 'On the schema sales',
      table: 'On the table customers',
      column: 'On the column email',
      none: 'Nowhere',
    },
    switches: {
      string: 'The tag has a policy for STRING',
      date: 'The tag has a policy for DATE',
      direct: 'The column email has its own policy',
    },
    masked: 'Masked',
    open: 'Open',
    why: {
      direct: 'The column’s own policy applies. It’s stronger than the one from the tag.',
      tag: 'The policy of this type came with the tag.',
      noPolicy: 'The column has the tag, but the tag has no policy for this type.',
      noTag: 'The column doesn’t have the tag.',
    },
    future: {
      yes: 'A new table in this schema will get the tag on its own.',
      no: 'A new table in this schema will be created without the tag.',
    },
  },
  ru: {
    title: 'Что защищает тег?',
    level: 'Где стоит тег pii?',
    levels: { schema: 'На схеме sales', table: 'На таблице customers', column: 'На столбце email', none: 'Нигде' },
    switches: {
      string: 'У тега есть политика для STRING',
      date: 'У тега есть политика для DATE',
      direct: 'У столбца email есть своя политика',
    },
    masked: 'Под маской',
    open: 'Открыт',
    why: {
      direct: 'Действует собственная политика столбца. Она сильнее той, что пришла с тегом.',
      tag: 'Политика для этого типа пришла вместе с тегом.',
      noPolicy: 'Тег у столбца есть, но у тега нет политики для этого типа.',
      noTag: 'У столбца нет тега.',
    },
    future: {
      yes: 'Новая таблица в этой схеме получит тег сама.',
      no: 'Новая таблица в этой схеме появится без тега.',
    },
  },
  hy: {
    title: 'Ի՞նչ է պաշտպանում tag-ը',
    level: 'Որտե՞ղ է դրված pii tag-ը',
    levels: { schema: 'sales schema-ի վրա', table: 'customers աղյուսակի վրա', column: 'email սյունակի վրա', none: 'Ոչ մի տեղ' },
    switches: {
      string: 'Tag-ն ունի policy STRING-ի համար',
      date: 'Tag-ն ունի policy DATE-ի համար',
      direct: 'email սյունակն ունի իր policy-ն',
    },
    masked: 'Դիմակով',
    open: 'Բաց',
    why: {
      direct: 'Գործում է սյունակի սեփական policy-ն։ Այն ավելի ուժեղ է, քան tag-ով եկածը։',
      tag: 'Այս տիպի policy-ն եկել է tag-ի հետ։',
      noPolicy: 'Սյունակը tag ունի, բայց tag-ն այս տիպի համար policy չունի։',
      noTag: 'Սյունակը tag չունի։',
    },
    future: {
      yes: 'Այս schema-ի նոր աղյուսակը tag-ն ինքնիրեն կստանա։',
      no: 'Այս schema-ի նոր աղյուսակը կստեղծվի առանց tag-ի։',
    },
  },
};

const SWITCHES = ['string', 'date', 'direct'] as const;

export function TagShield() {
  const t = texts[useLocale()];
  const [level, setLevel] = useState<TagLevel>('table');
  const [shield, setShield] = useState<Shield>({ string: true, date: false, direct: false });

  return (
    <Panel title={t.title}>
      <Select
        label={t.level}
        value={level}
        options={TAG_LEVELS.map((value) => ({ value, label: t.levels[value] }))}
        onChange={setLevel}
      />
      <div className="mt-3">
        {SWITCHES.map((key) => (
          <label key={key} className="flex min-h-11 cursor-pointer items-start gap-3 py-2.5">
            <input
              type="checkbox"
              className="mt-1 size-4 shrink-0 accent-primary"
              checked={shield[key]}
              onChange={(e) => setShield({ ...shield, [key]: e.target.checked })}
            />
            {t.switches[key]}
          </label>
        ))}
      </div>
      <div aria-live="polite" className="mt-5 border-t border-line pt-5">
        <ul className="flex flex-col gap-4">
          {COLUMNS.map((column) => {
            const reason = protection(column, level, shield);
            const masked = reason === 'direct' || reason === 'tag';
            return (
              <li key={column.name} className={`border-l-4 pl-4 ${masked ? 'border-primary' : 'border-line'}`}>
                <p className="flex flex-wrap items-baseline gap-x-3">
                  <code>{`${column.name} ${column.type}`}</code>
                  <strong>{masked ? t.masked : t.open}</strong>
                </p>
                <p className="mt-1 text-sm text-muted">{t.why[reason]}</p>
              </li>
            );
          })}
        </ul>
        <p className="mt-5">{t.future[protectsNewTables(level) ? 'yes' : 'no']}</p>
      </div>
    </Panel>
  );
}
