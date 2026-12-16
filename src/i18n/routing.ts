import { defineRouting } from 'next-intl/routing';

export const routing = defineRouting({
  locales: ['hy', 'ru', 'en'],
  defaultLocale: 'hy',
  localePrefix: 'always',
});

export type Locale = (typeof routing.locales)[number];

export const localeNames: Record<Locale, string> = {
  hy: 'Հայերեն',
  ru: 'Русский',
  en: 'English',
};

/** Remembers the last language so `/` can send a returning visitor to it. */
export const LOCALE_STORAGE_KEY = 'locale';
