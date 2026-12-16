'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useAuth } from '@/features/auth/AuthProvider';
import { saveProfile } from '@/features/profile/profile';
import { Link, usePathname } from '@/i18n/navigation';
import { LOCALE_STORAGE_KEY, localeNames, routing, type Locale } from '@/i18n/routing';

/** Switches language while staying on the same page, and remembers the choice. */
export function LocaleSwitcher() {
  const t = useTranslations('nav');
  const current = useLocale();
  const pathname = usePathname();
  const { user } = useAuth();

  function remember(locale: Locale) {
    localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    // The page already changes language by navigating, so a failed save is not worth interrupting for.
    if (user) saveProfile(user.uid, { locale }).catch(() => {});
  }

  return (
    <nav aria-label={t('language')} className="flex text-sm">
      {routing.locales.map((locale) => (
        <Link
          key={locale}
          href={pathname}
          locale={locale}
          lang={locale}
          hrefLang={locale}
          title={localeNames[locale]}
          aria-label={localeNames[locale]}
          aria-current={locale === current ? 'true' : undefined}
          onClick={() => remember(locale)}
          className="flex min-h-11 min-w-9 items-center justify-center rounded-md text-muted hover:text-ink aria-[current]:font-semibold aria-[current]:text-ink aria-[current]:underline aria-[current]:decoration-2 aria-[current]:underline-offset-8"
        >
          {{ hy: 'Հայ', ru: 'Рус', en: 'Eng' }[locale]}
        </Link>
      ))}
    </nav>
  );
}
