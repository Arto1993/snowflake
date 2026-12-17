import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Admin } from '@/features/admin/Admin';
import type { Locale } from '@/i18n/routing';
import { SITE_NAME } from '@/lib/site';

type Props = PageProps<'/[locale]/admin'>;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: 'admin' });
  return { title: `${t('title')} · ${SITE_NAME}` };
}

export default async function AdminPage({ params }: Props) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  return <Admin />;
}
