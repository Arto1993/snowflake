'use client';

import { useLocale } from 'next-intl';
import { useState } from 'react';
import type { Locale } from '@/i18n/routing';
import { ABILITIES, isPossible, PERMISSIONS, type Ability, type Permission } from '@/lib/appPermissions';
import { Panel } from './Panel';

type Texts = {
  title: string;
  legend: string;
  permissions: Record<Permission, string>;
  result: string;
  abilities: Record<Ability, string>;
  yes: string;
  no: string;
};

const texts: Record<Locale, Texts> = {
  en: {
    title: 'What an installed app can do',
    legend: 'The consumer allows',
    permissions: {
      table: 'Reading the customers table',
      network: 'Connecting to an external service',
      events: 'Sharing events and logs with the provider',
    },
    result: 'What is possible now',
    abilities: {
      own: 'The app reads its own tables',
      table: 'The app reads the customers table',
      network: 'The app connects to the external service',
      events: 'The provider sees the app’s events and logs',
      provider: 'The provider queries the consumer’s tables',
      code: 'The consumer sees the app’s code',
    },
    yes: 'yes',
    no: 'no',
  },
  ru: {
    title: 'Что может установленное приложение',
    legend: 'Consumer разрешает',
    permissions: {
      table: 'Читать таблицу customers',
      network: 'Подключаться к внешнему сервису',
      events: 'Передавать provider события и логи',
    },
    result: 'Что сейчас возможно',
    abilities: {
      own: 'Приложение читает свои таблицы',
      table: 'Приложение читает таблицу customers',
      network: 'Приложение подключается к внешнему сервису',
      events: 'Provider видит события и логи приложения',
      provider: 'Provider делает запросы к таблицам consumer',
      code: 'Consumer видит код приложения',
    },
    yes: 'да',
    no: 'нет',
  },
  hy: {
    title: 'Ինչ կարող է անել տեղադրված հավելվածը',
    legend: 'Consumer-ը թույլ է տալիս',
    permissions: {
      table: 'Կարդալ customers աղյուսակը',
      network: 'Միանալ արտաքին ծառայության',
      events: 'Իրադարձություններն ու log-երը փոխանցել provider-ին',
    },
    result: 'Ինչն է հիմա հնարավոր',
    abilities: {
      own: 'Հավելվածը կարդում է իր աղյուսակները',
      table: 'Հավելվածը կարդում է customers աղյուսակը',
      network: 'Հավելվածը միանում է արտաքին ծառայության',
      events: 'Provider-ը տեսնում է հավելվածի իրադարձություններն ու log-երը',
      provider: 'Provider-ը հարցումներ է անում consumer-ի աղյուսակներին',
      code: 'Consumer-ը տեսնում է հավելվածի կոդը',
    },
    yes: 'այո',
    no: 'ոչ',
  },
};

export function AppPermissions() {
  const t = texts[useLocale()];
  const [granted, setGranted] = useState<ReadonlySet<Permission>>(new Set());

  function toggle(permission: Permission) {
    const next = new Set(granted);
    if (!next.delete(permission)) next.add(permission);
    setGranted(next);
  }

  return (
    <Panel title={t.title}>
      <fieldset>
        <legend className="mb-2 text-sm font-medium">{t.legend}</legend>
        {PERMISSIONS.map((permission) => (
          <label key={permission} className="flex min-h-11 cursor-pointer items-start gap-3 py-2.5">
            <input
              type="checkbox"
              checked={granted.has(permission)}
              onChange={() => toggle(permission)}
              className="mt-1 size-4 shrink-0 accent-primary"
            />
            <span>{t.permissions[permission]}</span>
          </label>
        ))}
      </fieldset>

      <div aria-live="polite" className="mt-5">
        <p className="text-sm font-medium">{t.result}</p>
        <dl className="mt-2 flex flex-col gap-2">
          {ABILITIES.map((ability) => {
            const possible = isPossible(ability, granted);
            return (
              <div key={ability} className="flex items-baseline gap-x-4 border-b border-line pb-2">
                <dt className="min-w-0 grow">{t.abilities[ability]}</dt>
                <dd className={`shrink-0 font-semibold ${possible ? 'text-primary' : 'text-muted'}`}>
                  {possible ? t.yes : t.no}
                </dd>
              </div>
            );
          })}
        </dl>
      </div>
    </Panel>
  );
}
