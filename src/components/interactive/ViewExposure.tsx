'use client';

import { useLocale } from 'next-intl';
import { useState } from 'react';
import type { Locale } from '@/i18n/routing';
import {
  ACTIONS,
  COMMANDS,
  expose,
  KINDS,
  READERS,
  type Action,
  type Kind,
  type Note,
  type Reader,
} from '@/lib/viewExposure';
import { Panel, Select } from './Panel';

type Texts = {
  title: string;
  intro: string;
  kind: string;
  kinds: Record<Kind, string>;
  reader: string;
  readers: Record<Reader, string>;
  action: string;
  actions: Record<Action, string>;
  leak: string;
  safe: string;
  nothing: string;
  notes: Record<Note, string>;
};

const texts: Record<Locale, Texts> = {
  en: {
    title: 'What does a view reveal?',
    intro: 'The view my_orders shows only orders from Armenia. The table also has an order by Pierre from France. The analyst has only SELECT on the view.',
    kind: 'View',
    kinds: { ordinary: 'Ordinary', secure: 'Secure' },
    reader: 'Who looks',
    readers: { analyst: 'Analyst', owner: 'Owner of the view' },
    action: 'Action',
    actions: { read: 'Read the view', trick: 'Tricky filter', ddl: 'Ask for the text', profile: 'Query Profile' },
    leak: 'Something extra is visible',
    safe: 'Nothing extra is visible',
    nothing: 'Not shown',
    notes: {
      rows: 'Only the rows of the view are returned.',
      error: 'The reader’s filter can run first, and the error gives away that Pierre is in the table.',
      noError: 'The filter of the view runs first, so Pierre’s row never reaches the tricky filter.',
      text: 'The analyst sees the name of the table and the condition.',
      noText: 'The text of a secure view is shown only to the role that owns it.',
      plan: 'The plan shows the table behind the view and its filter.',
      noPlan: 'The inside of a secure view isn’t shown in Query Profile, even to the owner.',
      own: 'The owner knows this anyway.',
    },
  },
  ru: {
    title: 'Что выдаёт view?',
    intro: 'View my_orders показывает только заказы из Армении. В таблице есть и заказ Pierre из Франции. У аналитика есть только SELECT на view.',
    kind: 'View',
    kinds: { ordinary: 'Обычная', secure: 'Secure' },
    reader: 'Кто смотрит',
    readers: { analyst: 'Аналитик', owner: 'Владелец view' },
    action: 'Действие',
    actions: {
      read: 'Прочитать view',
      trick: 'Хитрый фильтр',
      ddl: 'Запросить текст',
      profile: 'Query Profile',
    },
    leak: 'Видно лишнее',
    safe: 'Ничего лишнего не видно',
    nothing: 'Не показывается',
    notes: {
      rows: 'Возвращаются только строки view.',
      error: 'Фильтр читателя может сработать первым, и ошибка выдаёт, что Pierre есть в таблице.',
      noError: 'Сначала работает фильтр view, поэтому строка Pierre до хитрого фильтра не доходит.',
      text: 'Аналитик видит имя таблицы и условие.',
      noText: 'Текст secure view показывается только роли-владельцу.',
      plan: 'План показывает таблицу, на которой построена view, и её фильтр.',
      noPlan: 'Внутреннее устройство secure view в Query Profile не показывается даже владельцу.',
      own: 'Владелец и так это знает.',
    },
  },
  hy: {
    title: 'Ի՞նչ է բացահայտում view-ն',
    intro: 'my_orders view-ն ցույց է տալիս միայն Հայաստանի պատվերները։ Աղյուսակում կա նաև Pierre-ի պատվերը Ֆրանսիայից։ Վերլուծաբանն ունի միայն view-ի SELECT-ը։',
    kind: 'View',
    kinds: { ordinary: 'Սովորական', secure: 'Secure' },
    reader: 'Ով է նայում',
    readers: { analyst: 'Վերլուծաբան', owner: 'View-ի owner-ը' },
    action: 'Գործողություն',
    actions: {
      read: 'Կարդալ view-ն',
      trick: 'Խորամանկ filter',
      ddl: 'Տեսնել տեքստը',
      profile: 'Query Profile',
    },
    leak: 'Երևում է ավելորդ բան',
    safe: 'Ավելորդ բան չի երևում',
    nothing: 'Ցույց չի տրվում',
    notes: {
      rows: 'Վերադարձվում են միայն view-ի տողերը։',
      error: 'Կարդացողի filter-ը կարող է առաջինն աշխատել, և սխալը մատնում է, որ Pierre-ը կա աղյուսակում։',
      noError: 'Նախ աշխատում է view-ի filter-ը, ուստի Pierre-ի տողը խորամանկ filter-ին չի հասնում։',
      text: 'Վերլուծաբանը տեսնում է աղյուսակի անունը և պայմանը։',
      noText: 'Secure view-ի տեքստը ցույց է տրվում միայն դրա owner դերին։',
      plan: 'Պլանը ցույց է տալիս view-ի հիմքում եղած աղյուսակը և դրա filter-ը։',
      noPlan: 'Secure view-ի ներսը Query Profile-ում չի երևում նույնիսկ owner-ին։',
      own: 'Owner-ը սա առանց այդ էլ գիտի։',
    },
  },
};

export function ViewExposure() {
  const t = texts[useLocale()];
  const [kind, setKind] = useState<Kind>('ordinary');
  const [reader, setReader] = useState<Reader>('analyst');
  const [action, setAction] = useState<Action>('trick');
  const { output, note, leak } = expose(kind, reader, action);

  return (
    <Panel title={t.title}>
      <p className="mb-5">{t.intro}</p>
      <div className="grid gap-5 sm:grid-cols-3">
        <Select
          label={t.kind}
          value={kind}
          options={KINDS.map((value) => ({ value, label: t.kinds[value] }))}
          onChange={setKind}
        />
        <Select
          label={t.reader}
          value={reader}
          options={READERS.map((value) => ({ value, label: t.readers[value] }))}
          onChange={setReader}
        />
        <Select
          label={t.action}
          value={action}
          options={ACTIONS.map((value) => ({ value, label: t.actions[value] }))}
          onChange={setAction}
        />
      </div>
      <pre className="code mt-5">
        <code>{COMMANDS[action]}</code>
      </pre>
      <div aria-live="polite" className="mt-5 border-t border-line pt-5">
        <p className={`text-xl font-semibold ${leak ? 'text-danger' : ''}`}>{leak ? t.leak : t.safe}</p>
        <p className="mt-2">{t.notes[note]}</p>
        {output === null ? (
          <p className="mt-4 text-muted">{t.nothing}</p>
        ) : (
          <pre className="code mt-4">
            <code>{output}</code>
          </pre>
        )}
      </div>
    </Panel>
  );
}
