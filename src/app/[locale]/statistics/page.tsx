import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Statistics } from '@/features/statistics/Statistics';
import type { Locale } from '@/i18n/routing';
import { SITE_NAME } from '@/lib/site';

type Props = PageProps<'/[locale]/statistics'>;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: 'statistics' });
  return { title: `${t('title')} · ${SITE_NAME}` };
}

export default async function StatisticsPage({ params }: Props) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  return <Statistics />;
}
