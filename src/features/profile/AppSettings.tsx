'use client';

import { useLocale, useTranslations } from 'next-intl';
import { ChevronIcon } from '@/components/icons';
import { ThemeChoice } from '@/components/ThemeChoice';
import { useIsAdmin } from '@/features/admin/useIsAdmin';
import { useAuth } from '@/features/auth/AuthProvider';
import { Link, usePathname, useRouter } from '@/i18n/navigation';
import { LOCALE_STORAGE_KEY, localeNames, routing, type Locale } from '@/i18n/routing';
import { saveProfile } from './profile';

/** Theme, language, the admin page and signing out: what a phone has no room for in the top bar. */
export function AppSettings({ uid }: { uid: string }) {
  const t = useTranslations();
  const isAdmin = useIsAdmin();
  const { signOut } = useAuth();
  const router = useRouter();

  return (
    <section className="flex flex-col gap-6">
      <h2 className="text-xl font-semibold">{t('profile.settings')}</h2>
      <ThemeChoice />
      <LanguageSetting uid={uid} />
      <div className="flex flex-col divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
        <Link href="/statistics" className="flex min-h-13 items-center justify-between px-4 active:bg-tint">
          {t('statistics.title')}
          <ChevronIcon className="text-muted" />
        </Link>
        {isAdmin && (
          <Link href="/admin" className="flex min-h-13 items-center justify-between px-4 active:bg-tint">
            {t('admin.title')}
            <ChevronIcon className="text-muted" />
          </Link>
        )}
        <button
          type="button"
          className="flex min-h-13 items-center px-4 text-left text-danger active:bg-tint"
          onClick={async () => {
            await signOut();
            router.push('/');
          }}
        >
          {t('nav.signOut')}
        </button>
      </div>
    </section>
  );
}

function LanguageSetting({ uid }: { uid: string }) {
  const t = useTranslations('nav');
  const current = useLocale();
  const pathname = usePathname();

  function remember(locale: Locale) {
    localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    saveProfile(uid, { locale }).catch(() => {});
  }

  return (
    <div>
      <p id="language-label" className="mb-1.5 font-medium">
        {t('language')}
      </p>
      <nav aria-labelledby="language-label" className="grid grid-cols-3 gap-1 rounded-lg border border-line bg-bg p-1">
        {routing.locales.map((locale) => (
          <Link
            key={locale}
            href={pathname}
            locale={locale}
            lang={locale}
            hrefLang={locale}
            aria-current={locale === current ? 'true' : undefined}
            onClick={() => remember(locale)}
            className="flex min-h-11 items-center justify-center rounded-md px-2 text-sm text-muted aria-[current]:bg-surface aria-[current]:font-medium aria-[current]:text-ink aria-[current]:shadow-sm"
          >
            {localeNames[locale]}
          </Link>
        ))}
      </nav>
    </div>
  );
}
