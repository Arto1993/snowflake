'use client';

import { useLocale } from 'next-intl';
import { useState } from 'react';
import type { Locale } from '@/i18n/routing';
import { check, PLACE_NAMES, PLACES, policyFor, WHO, type Place, type Verdict, type Who } from '@/lib/networkGate';
import { Panel, Select } from './Panel';

type Texts = {
  title: string;
  who: string;
  from: string;
  places: Record<Place, string>;
  account: string;
  user: string;
  applies: string;
  none: string;
  allowed: string;
  blocked: string;
  yes: string;
  no: string;
  why: Record<Verdict, string>;
  replaced: string;
};

const texts: Record<Locale, Texts> = {
  en: {
    title: 'Will the connection get in?',
    who: 'Who is connecting?',
    from: 'From where?',
    places: { office: 'Office', guest: 'Guest Wi-Fi', server: 'ETL server', cafe: 'Café' },
    account: 'The policy office_only is active on the account',
    user: 'The policy etl_only is active on the user etl_svc',
    applies: 'Policy that applies:',
    none: 'none',
    allowed: 'Allowed:',
    blocked: 'Blocked:',
    yes: 'Gets in.',
    no: 'Doesn’t get in.',
    why: {
      open: 'Without a policy any address is open.',
      allowed: 'The address is in the allowed list and isn’t in the blocked one.',
      blocked: 'The address is in both lists, and the blocked list is stronger.',
      notListed: 'The address isn’t in the allowed list, so it is closed.',
    },
    replaced: 'The account policy isn’t checked for this user: the user’s own policy has replaced it.',
  },
  ru: {
    title: 'Пройдёт ли подключение?',
    who: 'Кто подключается?',
    from: 'Откуда?',
    places: { office: 'Офис', guest: 'Гостевой Wi-Fi', server: 'Сервер ETL', cafe: 'Кафе' },
    account: 'Политика office_only активна для аккаунта',
    user: 'Политика etl_only активна для пользователя etl_svc',
    applies: 'Действующая политика:',
    none: 'нет',
    allowed: 'Разрешено:',
    blocked: 'Заблокировано:',
    yes: 'Пройдёт.',
    no: 'Не пройдёт.',
    why: {
      open: 'Без политики открыт любой адрес.',
      allowed: 'Адрес есть в списке разрешённых, и его нет среди заблокированных.',
      blocked: 'Адрес есть в обоих списках, а блокировка сильнее.',
      notListed: 'Адреса нет в списке разрешённых, значит он закрыт.',
    },
    replaced: 'Политика аккаунта для этого пользователя не проверяется: её заменила его собственная.',
  },
  hy: {
    title: 'Կանցնի՞ միացումը',
    who: 'Ո՞վ է միանում',
    from: 'Որտեղի՞ց',
    places: { office: 'Գրասենյակ', guest: 'Հյուրերի Wi-Fi', server: 'ETL սերվեր', cafe: 'Սրճարան' },
    account: 'office_only-ն ակտիվ է account-ի վրա',
    user: 'etl_only-ն ակտիվ է etl_svc օգտատիրոջ վրա',
    applies: 'Գործող policy-ն՝',
    none: 'չկա',
    allowed: 'Թույլատրված է՝',
    blocked: 'Արգելված է՝',
    yes: 'Կանցնի։',
    no: 'Չի անցնի։',
    why: {
      open: 'Առանց policy-ի բաց է ցանկացած հասցե։',
      allowed: 'Հասցեն թույլատրվածների ցուցակում է, իսկ արգելվածներում չկա։',
      blocked: 'Հասցեն երկու ցուցակում էլ կա, իսկ արգելքն ավելի ուժեղ է։',
      notListed: 'Հասցեն թույլատրվածների ցուցակում չկա, ուրեմն փակ է։',
    },
    replaced: 'Այս օգտատիրոջ համար account-ի policy-ն չի ստուգվում. դրան փոխարինել է իր սեփականը։',
  },
};

export function NetworkGate() {
  const locale = useLocale();
  const t = texts[locale];
  const [who, setWho] = useState<Who>('anna');
  const [place, setPlace] = useState<Place>('office');
  const [account, setAccount] = useState(true);
  const [user, setUser] = useState(false);
  const policy = policyFor(who, account, user);
  const verdict = check(policy, PLACES[place]);
  const switches = [
    { label: t.account, value: account, set: setAccount },
    { label: t.user, value: user, set: setUser },
  ];

  return (
    <Panel title={t.title}>
      <div className="grid gap-5 sm:grid-cols-2">
        <Select label={t.who} value={who} options={WHO.map((value) => ({ value, label: value }))} onChange={setWho} />
        <Select
          label={t.from}
          value={place}
          options={PLACE_NAMES.map((value) => ({ value, label: `${t.places[value]}, ${PLACES[value]}` }))}
          onChange={setPlace}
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
      <div aria-live="polite" className="mt-5 border-t border-line pt-5">
        <p className="text-lg font-semibold">{verdict === 'open' || verdict === 'allowed' ? t.yes : t.no}</p>
        <p className="mt-1">{t.why[verdict]}</p>
        <p className="mt-4">
          {t.applies} {policy ? <code>{policy.name}</code> : <strong>{t.none}</strong>}
        </p>
        {policy && (
          <ul className="mt-1 text-sm text-muted">
            <li>
              {t.allowed} <code>{policy.allowed.join(', ')}</code>
            </li>
            {policy.blocked.length > 0 && (
              <li>
                {t.blocked} <code>{policy.blocked.join(', ')}</code>
              </li>
            )}
          </ul>
        )}
        {who === 'etl_svc' && account && user && <p className="mt-3">{t.replaced}</p>}
      </div>
    </Panel>
  );
}
