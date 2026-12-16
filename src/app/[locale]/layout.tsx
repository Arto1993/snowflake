import type { Metadata } from 'next';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { SiteHeader } from '@/components/SiteHeader';
import { AuthProvider } from '@/features/auth/AuthProvider';
import { routing } from '@/i18n/routing';
import { googleSans, mono } from '@/lib/fonts';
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
  return { title: t('title'), description: t('description') };
}

export default async function LocaleLayout({ children, params }: Params & { children: ReactNode }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations();

  return (
    <html lang={locale} className={`${googleSans.variable} ${mono.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <NextIntlClientProvider>
          <AuthProvider>
            <a
              href="#main"
              className="sr-only focus:not-sr-only focus:absolute focus:z-10 focus:bg-surface focus:p-3"
            >
              {t('nav.skip')}
            </a>
            <SiteHeader />
            <main id="main" className="mx-auto w-full max-w-6xl grow px-4 py-10 sm:px-6 sm:py-14">
              {children}
            </main>
            <footer className="border-t border-line">
              <p className="mx-auto max-w-6xl px-4 py-6 text-sm text-muted sm:px-6">
                {t('footer.disclaimer')}
              </p>
            </footer>
          </AuthProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
