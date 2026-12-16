'use client';

import { useLocale } from 'next-intl';
import { useState } from 'react';
import type { Locale } from '@/i18n/routing';
import { checkLocation, type LocationResult } from '@/lib/storageLocations';
import { Panel, Select } from './Panel';

type Texts = { title: string; nothing: string; stages: string; results: Record<LocationResult, string> };

const texts: Record<Locale, Texts> = {
  en: {
    title: 'Will the stage be created?',
    nothing: 'Not set',
    stages: 'Address of the new stage',
    results: {
      allowed: 'The stage is created',
      notAllowed: 'Error: the address is not on the allowed list',
      blocked: 'Error: the address is blocked',
    },
  },
  ru: {
    title: 'Создастся ли stage?',
    nothing: 'Не задан',
    stages: 'Адрес нового stage',
    results: {
      allowed: 'Stage создастся',
      notAllowed: 'Ошибка: адреса нет среди разрешённых',
      blocked: 'Ошибка: адрес закрыт',
    },
  },
  hy: {
    title: 'Կստեղծվի՞ stage-ը',
    nothing: 'Տրված չէ',
    stages: 'Նոր stage-ի հասցեն',
    results: {
      allowed: 'Stage-ը կստեղծվի',
      notAllowed: 'Սխալ. հասցեն թույլատրվածների մեջ չէ',
      blocked: 'Սխալ. հասցեն փակ է',
    },
  },
};

const ALLOWED = ['s3://shop-data/orders/', 's3://shop-data/', '*'] as const;
const BLOCKED = ['', 's3://shop-data/private/'] as const;
const STAGES = [
  's3://shop-data/orders/2026/',
  's3://shop-data/returns/',
  's3://shop-data/private/salaries/',
  's3://partner-files/',
];

export function LocationChecker() {
  const t = texts[useLocale()];
  const [allowed, setAllowed] = useState<(typeof ALLOWED)[number]>(ALLOWED[0]);
  const [blocked, setBlocked] = useState<(typeof BLOCKED)[number]>('');

  return (
    <Panel title={t.title}>
      <div className="grid gap-5 sm:grid-cols-2">
        <Select
          label="STORAGE_ALLOWED_LOCATIONS"
          value={allowed}
          options={ALLOWED.map((value) => ({ value, label: value }))}
          onChange={setAllowed}
        />
        <Select
          label="STORAGE_BLOCKED_LOCATIONS"
          value={blocked}
          options={BLOCKED.map((value) => ({ value, label: value || t.nothing }))}
          onChange={setBlocked}
        />
      </div>
      <p className="mt-6 text-sm font-medium">{t.stages}</p>
      <ul aria-live="polite" className="mt-3 flex flex-col gap-4">
        {STAGES.map((url) => {
          const result = checkLocation(url, [allowed], blocked ? [blocked] : []);
          return (
            <li
              key={url}
              className={`border-l-4 pl-4 ${result === 'allowed' ? 'border-level-strong' : 'border-level-weak'}`}
            >
              <span className="block font-mono text-sm wrap-anywhere">{url}</span>
              <span className="mt-1 block">{t.results[result]}</span>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
