'use client';

import { useLocale } from 'next-intl';
import { useState } from 'react';
import type { Locale } from '@/i18n/routing';
import { stageStatement, type StageNeeds } from '@/lib/copyInto';
import { Panel } from './Panel';

const en = {
  title: 'Build an internal stage',
  needs: 'What you need',
  list: 'A list of the files that SQL can read',
  links: 'Documents that open through a link',
  triSecret: 'Tri-Secret Secure',
  conflict:
    'One internal stage can’t do both. Links need SNOWFLAKE_SSE, and Tri-Secret Secure needs SNOWFLAKE_FULL.',
  full: 'The stage uses SNOWFLAKE_FULL. Documents downloaded through a link will be unreadable.',
  sse: 'The stage uses SNOWFLAKE_SSE. Documents open through a link, but Tri-Secret Secure does not work.',
};

const texts: Record<Locale, typeof en> = {
  en,
  ru: {
    title: 'Соберите internal stage',
    needs: 'Что вам нужно',
    list: 'Список файлов, который можно читать через SQL',
    links: 'Документы, которые открываются по ссылке',
    triSecret: 'Tri-Secret Secure',
    conflict:
      'Один internal stage не может и то, и другое. Ссылкам нужен SNOWFLAKE_SSE, а Tri-Secret Secure — SNOWFLAKE_FULL.',
    full: 'Stage использует SNOWFLAKE_FULL. Документы, скачанные по ссылке, прочитать не получится.',
    sse: 'Stage использует SNOWFLAKE_SSE. Документы открываются по ссылке, но Tri-Secret Secure не работает.',
  },
  hy: {
    title: 'Հավաքիր internal stage',
    needs: 'Ինչ է քեզ պետք',
    list: 'Ֆայլերի ցանկ, որը կարելի է կարդալ SQL-ով',
    links: 'Փաստաթղթեր, որոնք բացվում են հղումով',
    triSecret: 'Tri-Secret Secure',
    conflict:
      'Մեկ internal stage-ը երկուսն էլ անել չի կարող։ Հղումներին պետք է SNOWFLAKE_SSE, իսկ Tri-Secret Secure-ին՝ SNOWFLAKE_FULL։',
    full: 'Stage-ն օգտագործում է SNOWFLAKE_FULL։ Հղումով ներբեռնված փաստաթղթերը կարդալ չի լինի։',
    sse: 'Stage-ն օգտագործում է SNOWFLAKE_SSE։ Փաստաթղթերը բացվում են հղումով, բայց Tri-Secret Secure-ը չի աշխատում։',
  },
};

const KEYS = ['list', 'links', 'triSecret'] as const;

export function StageBuilder() {
  const t = texts[useLocale()];
  const [needs, setNeeds] = useState<StageNeeds>({ list: true, links: false, triSecret: false });
  const statement = stageStatement(needs);

  return (
    <Panel title={t.title}>
      <fieldset>
        <legend className="mb-1 text-sm font-medium">{t.needs}</legend>
        {KEYS.map((key) => (
          <label key={key} className="flex min-h-11 cursor-pointer items-start gap-3 py-2.5">
            <input
              type="checkbox"
              checked={needs[key]}
              onChange={(e) => setNeeds({ ...needs, [key]: e.target.checked })}
              className="mt-1 size-4 shrink-0 accent-primary"
            />
            <span>{t[key]}</span>
          </label>
        ))}
      </fieldset>
      <div aria-live="polite" className="mt-4">
        {statement ? (
          <>
            <pre className="code">
              <code>{statement}</code>
            </pre>
            <p className="border-l-4 border-level-strong pl-4">{needs.links ? t.sse : t.full}</p>
          </>
        ) : (
          <p className="border-l-4 border-level-weak pl-4">{t.conflict}</p>
        )}
      </div>
    </Panel>
  );
}
