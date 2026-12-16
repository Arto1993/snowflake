'use client';

import { useLocale } from 'next-intl';
import { useState } from 'react';
import type { Locale } from '@/i18n/routing';
import {
  ACTIONS,
  CALLERS,
  MODES,
  procedureRights,
  type Action,
  type Caller,
  type Mode,
  type Reason,
} from '@/lib/procedureRights';
import { Panel, Select } from './Panel';

type Texts = {
  title: string;
  intro: string;
  mode: string;
  caller: string;
  callers: Record<Caller, string>;
  inside: string;
  works: string;
  fails: string;
  reasons: Record<Reason, string>;
};

const texts: Record<Locale, Texts> = {
  en: {
    title: 'Owner’s or caller’s rights',
    intro: 'The procedure is in the schema shop.sales. The role etl owns it and has all rights on the table orders. The role support calls it.',
    mode: 'The procedure runs as',
    caller: 'The role support has',
    callers: { usage: 'Only USAGE on the procedure', full: 'Also DELETE on orders' },
    inside: 'Inside the procedure',
    works: 'Works',
    fails: 'Fails',
    reasons: {
      ownerDeletes: 'The rights of etl apply. What support may do with the table doesn’t matter.',
      callerDeletes: 'The rights of support apply, and it has DELETE.',
      callerCannot: 'The rights of support apply, and it has no DELETE.',
      noVariables: 'The caller’s variables aren’t visible here.',
      seesVariables: 'The procedure sees the variables of the caller.',
      noSession: 'The procedure can’t change the caller’s session.',
      changesSession: 'The change stays in the session after the procedure ends.',
      procedureSchema: 'This is shop.sales.orders, because the procedure is in shop.sales.',
      callerSchema: 'This is the table orders in the caller’s current schema, if it exists and support may read it.',
    },
  },
  ru: {
    title: 'Права владельца или вызывающего',
    intro: 'Процедура лежит в схеме shop.sales. Ею владеет роль etl, у которой есть все права на таблицу orders. Вызывает её роль support.',
    mode: 'Процедура выполняется',
    caller: 'У роли support есть',
    callers: { usage: 'Только USAGE на процедуру', full: 'Ещё и DELETE на orders' },
    inside: 'Внутри процедуры',
    works: 'Работает',
    fails: 'Ошибка',
    reasons: {
      ownerDeletes: 'Действуют права etl. Что можно самой support, неважно.',
      callerDeletes: 'Действуют права support, и DELETE у неё есть.',
      callerCannot: 'Действуют права support, а DELETE у неё нет.',
      noVariables: 'Переменные вызывающего здесь не видны.',
      seesVariables: 'Процедура видит переменные вызывающего.',
      noSession: 'Процедура не может менять сессию вызывающего.',
      changesSession: 'Изменение остаётся в сессии и после окончания процедуры.',
      procedureSchema: 'Это shop.sales.orders, потому что процедура лежит в shop.sales.',
      callerSchema: 'Это таблица orders в текущей схеме вызывающего, если она есть и support может её читать.',
    },
  },
  hy: {
    title: 'Տիրոջ, թե կանչողի իրավունքներ',
    intro: 'Պրոցեդուրան shop.sales schema-ում է։ Տերը etl դերն է, որն ունի orders աղյուսակի բոլոր իրավունքները։ Կանչում է support դերը։',
    mode: 'Պրոցեդուրան կատարվում է',
    caller: 'support դերն ունի',
    callers: { usage: 'Միայն պրոցեդուրայի USAGE', full: 'Նաև orders-ի DELETE' },
    inside: 'Պրոցեդուրայի ներսում',
    works: 'Աշխատում է',
    fails: 'Սխալ կտա',
    reasons: {
      ownerDeletes: 'Գործում են etl-ի իրավունքները։ Կարևոր չէ, թե ինչ կարող է support-ն ինքը։',
      callerDeletes: 'Գործում են support-ի իրավունքները, և DELETE նա ունի։',
      callerCannot: 'Գործում են support-ի իրավունքները, իսկ DELETE նա չունի։',
      noVariables: 'Կանչողի փոփոխականներն այստեղ չեն երևում։',
      seesVariables: 'Պրոցեդուրան տեսնում է կանչողի փոփոխականները։',
      noSession: 'Պրոցեդուրան չի կարող փոխել կանչողի session-ը։',
      changesSession: 'Փոփոխությունը session-ում մնում է նաև պրոցեդուրայի ավարտից հետո։',
      procedureSchema: 'Սա shop.sales.orders-ն է, որովհետև պրոցեդուրան shop.sales-ում է։',
      callerSchema: 'Սա կանչողի ընթացիկ schema-ի orders աղյուսակն է, եթե այն կա, և support-ը կարող է կարդալ։',
    },
  },
};

const MODE_LABELS: Record<Mode, string> = { owner: 'EXECUTE AS OWNER', caller: 'EXECUTE AS CALLER' };

const CODE: Record<Action, string> = {
  delete: 'DELETE FROM shop.sales.orders …',
  variable: 'SELECT $min_price',
  session: "ALTER SESSION SET TIMEZONE = 'UTC'",
  name: 'SELECT … FROM orders',
};

export function RightsSimulator() {
  const t = texts[useLocale()];
  const [mode, setMode] = useState<Mode>('owner');
  const [caller, setCaller] = useState<Caller>('usage');
  const outcomes = procedureRights(mode, caller);

  return (
    <Panel title={t.title}>
      <p className="mb-5">{t.intro}</p>
      <div className="grid gap-5 sm:grid-cols-2">
        <Select
          label={t.mode}
          value={mode}
          options={MODES.map((value) => ({ value, label: MODE_LABELS[value] }))}
          onChange={setMode}
        />
        <Select
          label={t.caller}
          value={caller}
          options={CALLERS.map((value) => ({ value, label: t.callers[value] }))}
          onChange={setCaller}
        />
      </div>
      <div aria-live="polite" className="mt-5 border-t border-line pt-5">
        <p className="text-sm font-medium">{t.inside}</p>
        <dl className="mt-2 flex flex-col gap-3">
          {ACTIONS.map((action) => {
            const { works, reason } = outcomes[action];
            return (
              <div key={action} data-action={action} className="border-b border-line pb-3">
                <dt>
                  <code className="wrap-anywhere">{CODE[action]}</code>
                </dt>
                <dd className="mt-1">
                  <span className={`font-semibold ${works ? 'text-primary' : 'text-muted'}`}>
                    {works ? t.works : t.fails}
                  </span>
                  {' · '}
                  {t.reasons[reason]}
                </dd>
              </div>
            );
          })}
        </dl>
      </div>
    </Panel>
  );
}
