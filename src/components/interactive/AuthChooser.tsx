'use client';

import { useLocale } from 'next-intl';
import { useState } from 'react';
import type { Locale } from '@/i18n/routing';
import { choose, NAMES, PLACES, SQL, WHO, type Method, type Place, type Who } from '@/lib/authChooser';
import { Panel, Select } from './Panel';

type Texts = {
  title: string;
  who: string;
  whos: Record<Who, string>;
  idp: string;
  yes: string;
  no: string;
  place: string;
  places: Record<Place, string>;
  /** Spelled out only where the name alone says too little. */
  password: string;
  why: Record<Method, string>;
};

const texts: Record<Locale, Texts> = {
  en: {
    title: 'How should they sign in?',
    who: 'Who is connecting?',
    whos: { person: 'A person, in Snowsight', app: 'A BI tool, for a person', service: 'A program, on its own' },
    idp: 'Does the company have an IdP?',
    yes: 'Yes, Okta or Entra ID',
    no: 'No',
    place: 'Where does it run?',
    places: { cloud: 'In AWS', server: 'On our own server', field: 'Takes only a password' },
    password: 'Password and MFA',
    why: {
      sso: 'Employees have one sign-in, and the IdP is responsible for the second factor.',
      password: 'Without an IdP Snowflake itself checks the password and the second factor. A passkey is best.',
      externalOauth: 'Your IdP issues the token, and the tool doesn’t see the password. Snowflake OAuth would work here too.',
      snowflakeOauth: 'Snowflake issues the token itself. The person signs in once in the browser, and the tool doesn’t see the password.',
      workload: 'The cloud confirms who is calling. There is no secret that can be stolen or that expires.',
      keypair: 'The private key stays on the server, and Snowflake stores the public one.',
      token: 'The token is entered in the password field. It has an end date and one role, and the user needs a network policy.',
    },
  },
  ru: {
    title: 'Как лучше входить?',
    who: 'Кто подключается?',
    whos: { person: 'Человек, в Snowsight', app: 'BI-инструмент, за человека', service: 'Программа, сама по себе' },
    idp: 'Есть ли у компании IdP?',
    yes: 'Да, Okta или Entra ID',
    no: 'Нет',
    place: 'Где она работает?',
    places: { cloud: 'В AWS', server: 'На своём сервере', field: 'Принимает только пароль' },
    password: 'Пароль и MFA',
    why: {
      sso: 'У сотрудников один вход для всего, а за второй фактор отвечает IdP.',
      password: 'Без IdP пароль и второй фактор проверяет сам Snowflake. Лучше всего passkey.',
      externalOauth: 'Токен выдаёт ваш IdP, и инструмент не видит пароль. Snowflake OAuth здесь тоже подойдёт.',
      snowflakeOauth: 'Токен выдаёт сам Snowflake. Человек один раз входит в браузере, и инструмент не видит пароль.',
      workload: 'Облако подтверждает, кто обращается. Нет секрета, который можно украсть или у которого истечёт срок.',
      keypair: 'Закрытый ключ остаётся на сервере, а Snowflake хранит открытый.',
      token: 'Токен вводят в поле пароля. У него есть срок и одна роль, а пользователю нужна network policy.',
    },
  },
  hy: {
    title: 'Ինչպե՞ս մուտք գործել',
    who: 'Ո՞վ է միանում',
    whos: { person: 'Մարդ՝ Snowsight-ում', app: 'BI գործիք՝ մարդու անունից', service: 'Ծրագիր՝ ինքնուրույն' },
    idp: 'Ընկերությունն IdP ունի՞',
    yes: 'Այո, Okta կամ Entra ID',
    no: 'Ոչ',
    place: 'Որտե՞ղ է աշխատում',
    places: { cloud: 'AWS-ում', server: 'Մեր սերվերի վրա', field: 'Միայն գաղտնաբառ է ընդունում' },
    password: 'Գաղտնաբառ և MFA',
    why: {
      sso: 'Աշխատակիցներն ամեն ինչի համար մեկ մուտք ունեն, իսկ երկրորդ գործոնի համար պատասխանում է IdP-ն։',
      password: 'Առանց IdP-ի գաղտնաբառն ու երկրորդ գործոնը ստուգում է ինքը՝ Snowflake-ը։ Ամենալավը passkey-ն է։',
      externalOauth: 'Տոկենը տալիս է ձեր IdP-ն, և գործիքը գաղտնաբառը չի տեսնում։ Այստեղ կհարմարի նաև Snowflake OAuth-ը։',
      snowflakeOauth: 'Տոկենը տալիս է ինքը՝ Snowflake-ը։ Մարդը մեկ անգամ մուտք է գործում բրաուզերում, և գործիքը գաղտնաբառը չի տեսնում։',
      workload: 'Cloud-ն է հաստատում, թե ով է դիմում։ Չկա գաղտնիք, որը կարող են գողանալ կամ որի ժամկետը կլրանա։',
      keypair: 'Փակ բանալին մնում է սերվերի վրա, իսկ Snowflake-ը պահում է բաց բանալին։',
      token: 'Տոկենը գրում են գաղտնաբառի դաշտում։ Այն ունի ժամկետ և մեկ դեր, իսկ օգտատիրոջը network policy է պետք։',
    },
  },
};

export function AuthChooser() {
  const locale = useLocale();
  const t = texts[locale];
  const [who, setWho] = useState<Who>('person');
  const [place, setPlace] = useState<Place>('cloud');
  const [idp, setIdp] = useState<'yes' | 'no'>('yes');
  const method = choose(who, place, idp === 'yes');

  return (
    <Panel title={t.title}>
      <div className="grid gap-5 sm:grid-cols-2">
        <Select label={t.who} value={who} options={WHO.map((value) => ({ value, label: t.whos[value] }))} onChange={setWho} />
        {who === 'service' ? (
          <Select
            label={t.place}
            value={place}
            options={PLACES.map((value) => ({ value, label: t.places[value] }))}
            onChange={setPlace}
          />
        ) : (
          <Select
            label={t.idp}
            value={idp}
            options={[
              { value: 'yes', label: t.yes },
              { value: 'no', label: t.no },
            ]}
            onChange={setIdp}
          />
        )}
      </div>
      <div aria-live="polite" className="mt-5 border-t border-line pt-5">
        <p className="text-lg font-semibold">{method === 'password' ? t.password : NAMES[method]}</p>
        <p className="mt-1">{t.why[method]}</p>
        <pre className="code mt-4">
          <code>{SQL[method]}</code>
        </pre>
      </div>
    </Panel>
  );
}
