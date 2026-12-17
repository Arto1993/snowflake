import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Dashboard } from '@/features/dashboard/Dashboard';
import type { Locale } from '@/i18n/routing';
import { readyModules } from '@/lib/content';
import { SITE_NAME } from '@/lib/site';


export async function generateMetadata({ params }: PageProps<'/[locale]/dashboard'>): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const t = await getTranslations({ locale, namespace: 'nav' });
  return { title: `${t('dashboard')} · ${SITE_NAME}` };
}

export default async function DashboardPage({ params }: PageProps<'/[locale]/dashboard'>) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  return (
    <Dashboard
      ready={readyModules.map((module) => ({
        id: module.id,
        title: module.title[locale],
        lessons: module.lessons.map(({ id, title }) => ({ id, title: title[locale] })),
      }))}
    />
  );
}
