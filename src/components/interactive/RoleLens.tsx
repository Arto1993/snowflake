'use client';

import { useLocale } from 'next-intl';
import { useState } from 'react';
import type { Locale } from '@/i18n/routing';
import { CUSTOMERS, look, QUERIES, SQL, VIEWERS, type Query, type Viewer } from '@/lib/roleLens';
import { Panel, Select } from './Panel';

type Texts = {
  title: string;
  role: string;
  query: string;
  queries: Record<Query, string>;
  mask: string;
  rows: string;
  empty: string;
  shown: (rows: number, total: number) => string;
  open: string;
  maskNotes: Record<Viewer, string>;
  rowNotes: Record<Viewer, string>;
  filter: string;
};

const texts: Record<Locale, Texts> = {
  en: {
    title: 'The same table through the eyes of different roles',
    role: 'Role',
    query: 'Query',
    queries: { all: 'Show everything', count: 'Count the rows', filter: 'Find by address' },
    mask: 'Masking policy on email',
    rows: 'Row access policy on country',
    empty: 'The query returned no rows.',
    shown: (rows, total) => `Rows visible: ${rows} of ${total}.`,
    open: 'Without policies, SELECT opens the whole table to everyone.',
    maskNotes: {
      ANALYST: 'Email: an analyst sees only the domain.',
      SUPPORT: 'Email: support sees the real address.',
      ACCOUNTANT: 'Email: the policy doesn’t mention this role, so it sees a full mask.',
      SALES_ADMIN: 'Email: the owner of the table isn’t mentioned in the policy and sees a full mask.',
    },
    rowNotes: {
      ANALYST: 'Rows: the mapping table gives this role only AM.',
      SUPPORT: 'Rows: the mapping table gives this role AM and GE.',
      ACCOUNTANT: 'Rows: the policy lets this role see everything.',
      SALES_ADMIN: 'Rows: this role isn’t in the policy or in the mapping table. Even the owner sees no rows.',
    },
    filter: 'WHERE compares the masked value with ani@mail.am, so nothing is found, although Ani is in the table.',
  },
  ru: {
    title: 'Одна таблица глазами разных ролей',
    role: 'Роль',
    query: 'Запрос',
    queries: { all: 'Показать всё', count: 'Посчитать строки', filter: 'Найти по адресу' },
    mask: 'Masking policy на email',
    rows: 'Row access policy на country',
    empty: 'Запрос не вернул ни одной строки.',
    shown: (rows, total) => `Видно строк: ${rows} из ${total}.`,
    open: 'Без политик SELECT открывает всем всю таблицу.',
    maskNotes: {
      ANALYST: 'Email: аналитик видит только домен.',
      SUPPORT: 'Email: поддержка видит настоящий адрес.',
      ACCOUNTANT: 'Email: этой роли в политике нет, поэтому она видит полную маску.',
      SALES_ADMIN: 'Email: владельца таблицы в политике нет, и он видит полную маску.',
    },
    rowNotes: {
      ANALYST: 'Строки: таблица соответствий даёт этой роли только AM.',
      SUPPORT: 'Строки: таблица соответствий даёт этой роли AM и GE.',
      ACCOUNTANT: 'Строки: политика разрешает этой роли видеть всё.',
      SALES_ADMIN: 'Строки: этой роли нет ни в политике, ни в таблице соответствий. Даже владелец не видит строк.',
    },
    filter: 'WHERE сравнивает с ani@mail.am уже маску, поэтому ничего не находит, хотя Ани в таблице есть.',
  },
  hy: {
    title: 'Նույն աղյուսակը տարբեր դերերի աչքերով',
    role: 'Դեր',
    query: 'Հարցում',
    queries: { all: 'Ցույց տալ ամբողջը', count: 'Հաշվել տողերը', filter: 'Գտնել հասցեով' },
    mask: 'Masking policy email-ի վրա',
    rows: 'Row access policy country-ի վրա',
    empty: 'Հարցումը ոչ մի տող չվերադարձրեց։',
    shown: (rows, total) => `Երևում է ${total} տողից ${rows}-ը։`,
    open: 'Առանց policy-ների SELECT-ը բոլորի առաջ բացում է ամբողջ աղյուսակը։',
    maskNotes: {
      ANALYST: 'Email՝ վերլուծաբանը տեսնում է միայն դոմենը։',
      SUPPORT: 'Email՝ աջակցության թիմը տեսնում է իսկական հասցեն։',
      ACCOUNTANT: 'Email՝ այս դերը policy-ում չկա, դրա համար տեսնում է լրիվ դիմակ։',
      SALES_ADMIN: 'Email՝ աղյուսակի տերը policy-ում չկա և տեսնում է լրիվ դիմակ։',
    },
    rowNotes: {
      ANALYST: 'Տողեր՝ համապատասխանության աղյուսակն այս դերին տալիս է միայն AM։',
      SUPPORT: 'Տողեր՝ համապատասխանության աղյուսակն այս դերին տալիս է AM և GE։',
      ACCOUNTANT: 'Տողեր՝ policy-ն այս դերին թույլ է տալիս տեսնել ամեն ինչ։',
      SALES_ADMIN: 'Տողեր՝ այս դերը չկա ո՛չ policy-ում, ո՛չ համապատասխանության աղյուսակում։ Նույնիսկ տերը տող չի տեսնում։',
    },
    filter: 'WHERE-ը ani@mail.am-ի հետ համեմատում է արդեն դիմակը, դրա համար ոչինչ չի գտնում, թեև Անին աղյուսակում կա։',
  },
};

export function RoleLens() {
  const t = texts[useLocale()];
  const [role, setRole] = useState<Viewer>('ANALYST');
  const [query, setQuery] = useState<Query>('all');
  const [mask, setMask] = useState(true);
  const [rows, setRows] = useState(true);
  const result = look(role, query, { mask, rows });
  const switches = [
    { label: t.mask, value: mask, set: setMask },
    { label: t.rows, value: rows, set: setRows },
  ];

  return (
    <Panel title={t.title}>
      <div className="grid gap-5 sm:grid-cols-2">
        <Select label={t.role} value={role} options={VIEWERS.map((value) => ({ value, label: value }))} onChange={setRole} />
        <Select
          label={t.query}
          value={query}
          options={QUERIES.map((value) => ({ value, label: t.queries[value] }))}
          onChange={setQuery}
        />
      </div>
      <div className="mt-3">
        {switches.map(({ label, value, set }) => (
          <label key={label} className="flex min-h-11 cursor-pointer items-start gap-3 py-2.5">
            <input
              type="checkbox"
              className="mt-1 size-4 shrink-0 accent-primary"
              checked={value}
              onChange={(e) => set(e.target.checked)}
            />
            {label}
          </label>
        ))}
      </div>
      <pre className="code mt-4">
        <code>{SQL[query]}</code>
      </pre>
      <div aria-live="polite" className="mt-5 border-t border-line pt-5">
        {query === 'count' ? (
          <p>
            <code>COUNT(*)</code> = <strong className="text-lg tabular-nums">{result.length}</strong>
          </p>
        ) : result.length === 0 ? (
          <p className="font-semibold">{t.empty}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-line">
                  {['NAME', 'COUNTRY', 'EMAIL'].map((name) => (
                    <th key={name} scope="col" className="py-2 pr-3 font-mono font-medium">
                      {name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="font-mono">
                {result.map((row) => (
                  <tr key={row.name} className="border-b border-line">
                    <td className="py-2 pr-3">{row.name}</td>
                    <td className="py-2 pr-3">{row.country}</td>
                    <td className="py-2">{row.email}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {query === 'all' && <p className="mt-3 text-sm text-muted">{t.shown(result.length, CUSTOMERS.length)}</p>}
        <ul className="mt-4 flex flex-col gap-2">
          {!mask && !rows && <li>{t.open}</li>}
          {rows && <li>{t.rowNotes[role]}</li>}
          {mask && query !== 'count' && <li>{t.maskNotes[role]}</li>}
          {query === 'filter' && result.length === 0 && look(role, 'filter', { mask: false, rows }).length > 0 && <li>{t.filter}</li>}
        </ul>
      </div>
    </Panel>
  );
}
