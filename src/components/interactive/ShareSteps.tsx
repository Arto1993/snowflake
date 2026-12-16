'use client';

import { useLocale } from 'next-intl';
import { useReducer } from 'react';
import type { Locale } from '@/i18n/routing';
import { ORDER, pick, SHUFFLED, sideOf, SQL, START, type ShareStep } from '@/lib/shareSteps';
import { Panel } from './Panel';

type Texts = {
  title: string;
  prompt: string;
  early: Record<Exclude<ShareStep, 'share'>, string>;
  finished: string;
  reset: string;
};

const texts: Record<Locale, Texts> = {
  en: {
    title: 'Put the commands in order',
    prompt: 'Choose the command that comes next.',
    early: {
      database: 'There is no share yet, so there is nothing to grant the database to.',
      schema: 'First the share needs the database that contains this schema.',
      table: 'First the share needs the database and the schema of this table.',
      accounts: 'First add the objects and check them. The consumer sees the share as soon as its account is added.',
      import: 'The consumer doesn’t see the share yet, because its account hasn’t been added.',
      privileges: 'The consumer doesn’t have this database yet.',
    },
    finished: 'Done. The analyst role in the consumer’s account can query the table.',
    reset: 'Start again',
  },
  ru: {
    title: 'Расставьте команды по порядку',
    prompt: 'Выберите следующую команду.',
    early: {
      database: 'Share ещё нет, поэтому выдать право на базу некому.',
      schema: 'Сначала в share нужна база, в которой находится эта схема.',
      table: 'Сначала в share нужны база и схема этой таблицы.',
      accounts: 'Сначала добавьте объекты и проверьте их. Consumer увидит share, как только добавят его аккаунт.',
      import: 'Consumer ещё не видит share, потому что его аккаунт не добавили.',
      privileges: 'У consumer ещё нет этой базы.',
    },
    finished: 'Готово. Роль analyst в аккаунте consumer может делать запросы к таблице.',
    reset: 'Сначала',
  },
  hy: {
    title: 'Դասավորիր հրամանները',
    prompt: 'Ընտրիր հաջորդ հրամանը։',
    early: {
      database: 'Share-ը դեռ չկա, ուստի բազայի իրավունքը տալու տեղ չկա։',
      schema: 'Նախ share-ի մեջ պետք է լինի այն բազան, որտեղ այս schema-ն է։',
      table: 'Նախ share-ի մեջ պետք է լինեն այս աղյուսակի բազան և schema-ն։',
      accounts: 'Նախ ավելացրու օբյեկտները և ստուգիր դրանք։ Consumer-ը share-ը կտեսնի հենց որ նրա account-ն ավելացնես։',
      import: 'Consumer-ը share-ը դեռ չի տեսնում, որովհետև նրա account-ն ավելացված չէ։',
      privileges: 'Consumer-ն այս բազան դեռ չունի։',
    },
    finished: 'Պատրաստ է։ Consumer-ի account-ի analyst դերը կարող է հարցումներ անել աղյուսակին։',
    reset: 'Սկսել նորից',
  },
};

const side = { provider: 'Provider', consumer: 'Consumer' } as const;

export function ShareSteps() {
  const t = texts[useLocale()];
  const [{ done, early }, dispatch] = useReducer(pick, START);
  const finished = done === ORDER.length;
  const left = SHUFFLED.filter((step) => ORDER.indexOf(step) >= done);

  return (
    <Panel title={t.title}>
      {done > 0 && (
        <ol className="mb-6 flex flex-col gap-3">
          {ORDER.slice(0, done).map((step, i) => (
            <li key={step} className="flex gap-3">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-sm bg-primary text-sm text-on-primary tabular-nums">
                {i + 1}
              </span>
              <span className="min-w-0">
                <span className="block text-sm text-muted">{side[sideOf(step)]}</span>
                <code className="block bg-transparent p-0 text-sm break-words">{SQL[step]}</code>
              </span>
            </li>
          ))}
        </ol>
      )}

      <p aria-live="polite" className="min-h-12">
        {finished ? t.finished : early && early !== 'share' ? t.early[early] : t.prompt}
      </p>

      {finished ? (
        <button type="button" onClick={() => dispatch('reset')} className="btn-quiet mt-4">
          {t.reset}
        </button>
      ) : (
        <ul className="mt-4 flex flex-col gap-2">
          {left.map((step) => (
            <li key={step}>
              <button type="button" onClick={() => dispatch(step)} className="btn-quiet w-full justify-start text-left">
                <code className="min-w-0 bg-transparent p-0 text-sm font-normal break-words">{SQL[step]}</code>
              </button>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
