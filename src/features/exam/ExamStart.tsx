'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { SignInLink } from '@/features/auth/SignInLink';
import { localeNames, routing, type Locale } from '@/i18n/routing';
import { blueprint } from '@/lib/blueprint';
import { createSession, type ExamId, type ExamSession } from '@/lib/exam';
import type { Question } from '@/lib/questions';
import { ExamRules } from './ExamRules';

type Props = {
  exam: ExamId;
  questions: Question[];
  uid: string | null;
  onStart: (session: ExamSession) => void;
};

export function ExamStart({ exam, questions, uid, onStart }: Props) {
  const t = useTranslations('exam');
  const home = useLocale();
  const [locale, setLocale] = useState<Locale>('en');

  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
        {t('name', { exam: exam.toUpperCase() })}
      </h1>
      <ExamRules />
      <fieldset className="mt-8">
        <legend className="text-xl font-semibold">{t('language')}</legend>
        <p className="mt-2 text-muted">{t('languageLead')}</p>
        <div className="mt-3 flex flex-wrap gap-3">
          {/* English first: it is the language of the real exam. */}
          {routing.locales.toReversed().map((item) => (
            <label
              key={item}
              className="btn-quiet cursor-pointer gap-3 has-checked:border-primary has-checked:bg-tint"
            >
              <input
                type="radio"
                name="language"
                className="size-4 accent-primary"
                checked={item === locale}
                onChange={() => setLocale(item)}
              />
              <span lang={item}>{localeNames[item]}</span>
            </label>
          ))}
        </div>
      </fieldset>
      {!uid && (
        <p className="mt-8 border-l-4 border-primary bg-tint px-4 py-3">
          {t('guest')} <SignInLink>{t('guestSignIn')}</SignInLink>
        </p>
      )}
      <button
        type="button"
        className="btn-primary mt-8 w-full sm:w-auto"
        onClick={() => onStart(createSession(questions, { uid, locale, home }, blueprint.exam.minutes, Date.now()))}
      >
        {t('start')}
      </button>
    </div>
  );
}
