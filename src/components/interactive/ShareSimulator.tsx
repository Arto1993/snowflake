'use client';

import { useLocale } from 'next-intl';
import { useReducer } from 'react';
import type { Locale } from '@/i18n/routing';
import { can, reduce, START, visible, type ShareAction } from '@/lib/shareSimulator';
import { Panel } from './Panel';

type Texts = {
  title: string;
  actions: Record<ShareAction, string>;
  notes: Record<ShareAction, string>;
  consumer: string;
  rows: (n: number) => string;
  error: string;
};

const PROVIDER: ShareAction[] = ['insert', 'createRefunds', 'grantRefunds', 'removeAccount', 'addAccount'];
const CONSUMER: ShareAction[] = ['createDatabase'];

const russianPlural = new Intl.PluralRules('ru');
const RUSSIAN_ROWS: Partial<Record<Intl.LDMLPluralRule, string>> = { one: 'строка', few: 'строки', many: 'строк' };

const texts: Record<Locale, Texts> = {
  en: {
    title: 'What the consumer sees',
    actions: {
      insert: 'Add a row to orders',
      createRefunds: 'Create the refunds table',
      grantRefunds: 'Grant refunds to the share',
      removeAccount: 'Remove the account',
      addAccount: 'Add the account back',
      createDatabase: 'Create the database again',
      reset: 'Start again',
    },
    notes: {
      reset: 'The orders table is shared, and the consumer has created a database from the share.',
      insert: 'The provider’s table has a new row. If the consumer’s database works, the row is visible at once.',
      createRefunds: 'The table exists only for the provider. Nobody has added it to the share.',
      grantRefunds: 'The table is in the share now. The consumer doesn’t need to create anything.',
      removeAccount: 'The consumer’s database stopped working immediately.',
      addAccount: 'The account can see the share again, but the old database still doesn’t work.',
      createDatabase: 'The new database shows everything that is in the share now.',
    },
    consumer: 'Queries in the consumer’s account',
    rows: (n) => `${n} ${n === 1 ? 'row' : 'rows'}`,
    error: 'error',
  },
  ru: {
    title: 'Что видит consumer',
    actions: {
      insert: 'Добавить строку в orders',
      createRefunds: 'Создать таблицу refunds',
      grantRefunds: 'Добавить refunds в share',
      removeAccount: 'Убрать аккаунт',
      addAccount: 'Вернуть аккаунт',
      createDatabase: 'Создать базу заново',
      reset: 'Сначала',
    },
    notes: {
      reset: 'Таблица orders открыта, и consumer создал базу из share.',
      insert: 'В таблице provider появилась строка. Если база consumer работает, строка видна сразу.',
      createRefunds: 'Таблица есть только у provider. В share её никто не добавил.',
      grantRefunds: 'Теперь таблица в share. Consumer ничего создавать не нужно.',
      removeAccount: 'База consumer сразу перестала работать.',
      addAccount: 'Аккаунт снова видит share, но старая база по-прежнему не работает.',
      createDatabase: 'Новая база показывает всё, что сейчас есть в share.',
    },
    consumer: 'Запросы в аккаунте consumer',
    rows: (n) => `${n} ${RUSSIAN_ROWS[russianPlural.select(n)]}`,
    error: 'ошибка',
  },
  hy: {
    title: 'Ինչ է տեսնում consumer-ը',
    actions: {
      insert: 'Տող ավելացնել orders-ում',
      createRefunds: 'Ստեղծել refunds-ը',
      grantRefunds: 'Refunds-ը դնել share-ի մեջ',
      removeAccount: 'Հանել account-ը',
      addAccount: 'Վերադարձնել account-ը',
      createDatabase: 'Բազան նորից ստեղծել',
      reset: 'Սկսել նորից',
    },
    notes: {
      reset: 'orders աղյուսակը բաց է, և consumer-ը share-ից բազա է ստեղծել։',
      insert: 'Provider-ի աղյուսակում նոր տող կա։ Եթե consumer-ի բազան աշխատում է, տողը միանգամից երևում է։',
      createRefunds: 'Աղյուսակը կա միայն provider-ի մոտ։ Այն share-ի մեջ դեռ ոչ ոք չի դրել։',
      grantRefunds: 'Հիմա աղյուսակը share-ի մեջ է։ Consumer-ը ոչինչ ստեղծելու կարիք չունի։',
      removeAccount: 'Consumer-ի բազան անմիջապես դադարեց աշխատել։',
      addAccount: 'Account-ը նորից տեսնում է share-ը, բայց հին բազան դեռ չի աշխատում։',
      createDatabase: 'Նոր բազան ցույց է տալիս այն ամենը, ինչ հիմա կա share-ի մեջ։',
    },
    consumer: 'Հարցումները consumer-ի account-ում',
    rows: (n) => `${n} տող`,
    error: 'սխալ',
  },
};

export function ShareSimulator() {
  const t = texts[useLocale()];
  const [state, dispatch] = useReducer(reduce, START);
  const seen = visible(state);

  return (
    <Panel title={t.title}>
      <div className="flex flex-col gap-4">
        {([['Provider', PROVIDER], ['Consumer', CONSUMER]] as const).map(([name, actions]) => (
          <div key={name} role="group" aria-label={name}>
            <p className="text-sm font-medium">{name}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {actions.map((action) => (
                <button
                  key={action}
                  type="button"
                  disabled={!can(state, action)}
                  onClick={() => dispatch(action)}
                  className="btn-quiet"
                >
                  {t.actions[action]}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div aria-live="polite" className="mt-6">
        <p>{t.notes[state.action]}</p>
        <p className="mt-5 text-sm font-medium">{t.consumer}</p>
        <dl className="mt-2 flex flex-col gap-2">
          {(['orders', 'refunds'] as const).map((table) => (
            <div key={table} className="flex flex-wrap items-baseline gap-x-4 border-b border-line pb-2">
              <dt className="min-w-0 grow">
                <code className="text-sm">SELECT * FROM {table};</code>
              </dt>
              <dd className={`font-semibold tabular-nums ${seen[table] === null ? 'text-muted' : 'text-primary'}`}>
                {seen[table] === null ? t.error : t.rows(seen[table])}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <button type="button" onClick={() => dispatch('reset')} className="btn-quiet mt-5">
        {t.actions.reset}
      </button>
    </Panel>
  );
}
