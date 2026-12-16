import { setRequestLocale } from 'next-intl/server';
import { ProfileSettings } from '@/features/profile/ProfileSettings';
import type { Locale } from '@/i18n/routing';

export default async function ProfilePage({ params }: PageProps<'/[locale]/profile'>) {
  setRequestLocale((await params).locale as Locale);
  return <ProfileSettings />;
}
