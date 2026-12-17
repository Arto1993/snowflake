import type { Metadata, Viewport } from 'next';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { SiteHeader } from '@/components/SiteHeader';
import { TabBar } from '@/components/TabBar';
import { ThemeScript } from '@/components/ThemeScript';
import { AuthProvider } from '@/features/auth/AuthProvider';
import { routing } from '@/i18n/routing';
import { googleSans, mono } from '@/lib/fonts';
import { SITE_NAME } from '@/lib/site';
import { BAR_COLOR } from '@/lib/theme';
import '../globals.css';

type Params = { params: Promise<{ locale: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations({ locale, namespace: 'meta' });
  return {
    title: t('title'),
    description: t('description'),
    // Added to the home screen, it opens full screen, like an installed app.
    appleWebApp: { capable: true, title: SITE_NAME, statusBarStyle: 'default' },
  };
}

export const viewport: Viewport = {
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: BAR_COLOR.light },
    { media: '(prefers-color-scheme: dark)', color: BAR_COLOR.dark },
  ],
};

export default async function LocaleLayout({ children, params }: Params & { children: ReactNode }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations();

  return (
    // The theme script sets data-theme before React starts, so the server's markup differs on purpose.
    <html lang={locale} className={`${googleSans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body className="with-tab-bar flex min-h-dvh flex-col">
        <NextIntlClientProvider>
          <AuthProvider>
            <a
              href="#main"
              className="sr-only focus:not-sr-only focus:absolute focus:z-10 focus:bg-surface focus:p-3"
            >
              {t('nav.skip')}
            </a>
            <SiteHeader />
            <main id="main" className="mx-auto w-full max-w-6xl grow px-4 pt-6 pb-10 sm:px-6 sm:py-14">
              {children}
            </main>
            <footer className="border-t border-line">
              <p className="mx-auto max-w-6xl px-4 py-6 text-sm text-muted sm:px-6">
                {t('footer.disclaimer')}
              </p>
            </footer>
            <TabBar />
          </AuthProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
