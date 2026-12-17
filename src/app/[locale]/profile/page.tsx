import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ProfileSettings } from '@/features/profile/ProfileSettings';
import type { Locale } from '@/i18n/routing';
import { SITE_NAME } from '@/lib/site';


export async function generateMetadata({ params }: PageProps<'/[locale]/profile'>): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const t = await getTranslations({ locale, namespace: 'profile' });
  return { title: `${t('title')} · ${SITE_NAME}` };
}

export default async function ProfilePage({ params }: PageProps<'/[locale]/profile'>) {
  setRequestLocale((await params).locale as Locale);
  return <ProfileSettings />;
}
