'use client';

import { useLocale } from 'next-intl';
import { useState } from 'react';
import type { Locale } from '@/i18n/routing';
import { advise, WISHES, type Step, type Way, type Wish } from '@/lib/listingAdvisor';
import { Panel } from './Panel';

type Texts = {
  title: string;
  legend: string;
  wishes: Record<Wish, string>;
  ways: Record<Way, string>;
  takes: string;
  steps: Record<Step, string>;
};

const texts: Record<Locale, Texts> = {
  en: {
    title: 'Direct share or listing',
    legend: 'What you need',
    wishes: {
      region: 'The consumer is in another region or cloud',
      public: 'Anyone can find the offer',
      paid: 'Charge for access',
      stats: 'See how the data is used',
    },
    ways: {
      direct: 'A direct share is enough.',
      private: 'You need a private listing.',
      market: 'You need a listing on the Marketplace.',
    },
    takes: 'What it takes',
    steps: {
      share: 'Create a share and add objects to it',
      account: 'Add the consumer’s account to the share',
      listing: 'Attach the share to a listing and describe it',
      terms: 'ORGADMIN accepts the provider terms',
      profile: 'Get a provider profile approved',
      payout: 'Set up an account for payouts',
      fulfillment: 'Turn on auto-fulfillment and pay for the copies',
      review: 'Pass a review by Snowflake',
    },
  },
  ru: {
    title: 'Direct share или listing',
    legend: 'Что вам нужно',
    wishes: {
      region: 'Consumer в другом регионе или облаке',
      public: 'Предложение может найти любой',
      paid: 'Брать плату за доступ',
      stats: 'Видеть, как используют данные',
    },
    ways: {
      direct: 'Достаточно direct share.',
      private: 'Нужен private listing.',
      market: 'Нужен listing в Marketplace.',
    },
    takes: 'Что для этого требуется',
    steps: {
      share: 'Создать share и добавить в него объекты',
      account: 'Добавить в share аккаунт consumer',
      listing: 'Прикрепить share к listing и описать его',
      terms: 'ORGADMIN принимает условия для provider',
      profile: 'Получить одобрение профиля provider',
      payout: 'Настроить счёт для выплат',
      fulfillment: 'Включить auto-fulfillment и платить за копии',
      review: 'Пройти проверку Snowflake',
    },
  },
  hy: {
    title: 'Direct share, թե՞ listing',
    legend: 'Ինչ է քեզ պետք',
    wishes: {
      region: 'Consumer-ն ուրիշ region-ում կամ cloud-ում է',
      public: 'Առաջարկը կարող է գտնել ցանկացած մարդ',
      paid: 'Գումար վերցնել մուտքի համար',
      stats: 'Տեսնել, թե ինչպես են օգտագործում տվյալները',
    },
    ways: {
      direct: 'Direct share-ը բավական է։',
      private: 'Պետք է private listing։',
      market: 'Պետք է listing Marketplace-ում։',
    },
    takes: 'Ինչ է դրա համար պահանջվում',
    steps: {
      share: 'Ստեղծել share և օբյեկտներ ավելացնել դրա մեջ',
      account: 'Consumer-ի account-ն ավելացնել share-ի մեջ',
      listing: 'Share-ը կցել listing-ին և նկարագրել այն',
      terms: 'ORGADMIN-ն ընդունում է provider-ի պայմանները',
      profile: 'Ստանալ provider-ի պրոֆիլի հաստատումը',
      payout: 'Կարգավորել հաշիվ՝ վճարումներ ստանալու համար',
      fulfillment: 'Միացնել auto-fulfillment-ը և վճարել պատճենների համար',
      review: 'Անցնել Snowflake-ի ստուգումը',
    },
  },
};

export function ListingAdvisor() {
  const t = texts[useLocale()];
  const [wishes, setWishes] = useState<ReadonlySet<Wish>>(new Set());
  const { way, steps } = advise(wishes);

  function toggle(wish: Wish) {
    const next = new Set(wishes);
    if (!next.delete(wish)) next.add(wish);
    setWishes(next);
  }

  return (
    <Panel title={t.title}>
      <fieldset>
        <legend className="mb-2 text-sm font-medium">{t.legend}</legend>
        <div className="grid gap-x-6 sm:grid-cols-2">
          {WISHES.map((wish) => (
            <label key={wish} className="flex min-h-11 cursor-pointer items-start gap-3 py-2.5">
              <input
                type="checkbox"
                checked={wishes.has(wish)}
                onChange={() => toggle(wish)}
                className="mt-1 size-4 shrink-0 accent-primary"
              />
              <span>{t.wishes[wish]}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div aria-live="polite" className="mt-5 border-t border-line pt-5">
        <p className="font-semibold">{t.ways[way]}</p>
        <p className="mt-4 text-sm font-medium">{t.takes}</p>
        <ol className="mt-1 list-decimal pl-5">
          {steps.map((step) => (
            <li key={step}>{t.steps[step]}</li>
          ))}
        </ol>
      </div>
    </Panel>
  );
}
