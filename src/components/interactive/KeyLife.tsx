'use client';

import { useLocale } from 'next-intl';
import { useId, useState } from 'react';
import type { Locale } from '@/i18n/routing';
import { keysAt, LAST_MONTH, type KeyState } from '@/lib/keyLife';
import { Panel } from './Panel';

type Texts = {
  title: string;
  now: string;
  rekeying: string;
  data: string;
  states: Record<KeyState, string>;
  first: string;
  rotated: string;
  yearOff: string;
  yearOn: string;
};

const texts: Record<Locale, Texts> = {
  en: {
    title: 'The life of the keys of one table',
    now: 'Current month',
    rekeying: 'Periodic rekeying is on (Enterprise)',
    data: 'The data of each month and the key that decrypts it:',
    states: { active: 'active', retired: 'retired, only decrypts', rekeyed: 'new key, the old one is destroyed' },
    first: 'The table has one key. It both encrypts and decrypts.',
    rotated: 'The key was rotated: new data gets a new key, and old data still needs its old keys.',
    yearOff: 'Without rekeying, old keys live as long as their data does.',
    yearOn: 'Data whose key has been retired for long enough was encrypted again with a new key.',
  },
  ru: {
    title: 'Жизнь ключей одной таблицы',
    now: 'Текущий месяц',
    rekeying: 'Включён periodic rekeying (Enterprise)',
    data: 'Данные каждого месяца и ключ, который их расшифровывает:',
    states: { active: 'активный', retired: 'отставной, только расшифровывает', rekeyed: 'новый ключ, старый уничтожен' },
    first: 'У таблицы один ключ. Он и шифрует, и расшифровывает.',
    rotated: 'Ключ сменился: новым данным нужен новый ключ, а старым по-прежнему нужны старые.',
    yearOff: 'Без rekeying старые ключи живут столько же, сколько их данные.',
    yearOn: 'Данные, чей ключ давно в отставке, зашифрованы заново новым ключом.',
  },
  hy: {
    title: 'Մեկ աղյուսակի բանալիների կյանքը',
    now: 'Ընթացիկ ամիսը',
    rekeying: 'Periodic rekeying-ը միացված է (Enterprise)',
    data: 'Ամեն ամսվա տվյալները և բանալին, որը դրանք վերծանում է՝',
    states: { active: 'ակտիվ', retired: 'հին, միայն վերծանում է', rekeyed: 'նոր բանալի, հինը ոչնչացված է' },
    first: 'Աղյուսակն ունի մեկ բանալի։ Այն և՛ գաղտնագրում է, և՛ վերծանում։',
    rotated: 'Բանալին փոխվել է. նոր տվյալները ստանում են նոր բանալի, իսկ հներին դեռ պետք են հին բանալիները։',
    yearOff: 'Առանց rekeying-ի հին բանալիներն ապրում են այնքան, որքան իրենց տվյալները։',
    yearOn: 'Այն տվյալները, որոնց բանալին վաղուց հին է, նորից գաղտնագրվել են նոր բանալիով։',
  },
};

const BORDER: Record<KeyState, string> = { active: 'border-primary', retired: 'border-line', rekeyed: 'border-ink' };

/** Month 0 is April 2026. */
function monthName(month: number): string {
  const date = new Date(Date.UTC(2026, 3 + month, 1));
  return `${String(date.getUTCMonth() + 1).padStart(2, '0')}.${date.getUTCFullYear()}`;
}

export function KeyLife() {
  const t = texts[useLocale()];
  const slider = useId();
  const [month, setMonth] = useState(2);
  const [rekeying, setRekeying] = useState(false);
  const keys = keysAt(month, rekeying);
  const note = month === 0 ? t.first : month < 12 ? t.rotated : rekeying ? t.yearOn : t.yearOff;

  return (
    <Panel title={t.title}>
      <div className="mb-2 flex items-baseline justify-between gap-3 text-sm">
        <label htmlFor={slider} className="font-medium">
          {t.now}
        </label>
        <span className="tabular-nums">{monthName(month)}</span>
      </div>
      <input
        id={slider}
        type="range"
        min={0}
        max={LAST_MONTH}
        value={month}
        aria-valuetext={monthName(month)}
        onChange={(e) => setMonth(Number(e.target.value))}
        className="h-11 w-full accent-primary"
      />
      <label className="flex min-h-11 cursor-pointer items-start gap-3 py-2.5">
        <input
          type="checkbox"
          className="mt-1 size-4 shrink-0 accent-primary"
          checked={rekeying}
          onChange={(e) => setRekeying(e.target.checked)}
        />
        {t.rekeying}
      </label>
      <div className="mt-5 border-t border-line pt-5">
        <p aria-live="polite">{note}</p>
        <p className="mt-4 text-sm font-medium">{t.data}</p>
        <ul className="mt-3 grid gap-x-6 gap-y-3 sm:grid-cols-2">
          {keys.map((key) => (
            <li key={key.version} data-state={key.state} className={`border-l-4 pl-3 ${BORDER[key.state]}`}>
              <span className="tabular-nums">{monthName(key.version - 1)}</span>{' '}
              <code>{`TMK v${key.version}${key.generation === 2 ? ' gen 2' : ''}`}</code>
              <span className="block text-sm text-muted">{t.states[key.state]}</span>
            </li>
          ))}
        </ul>
      </div>
    </Panel>
  );
}
