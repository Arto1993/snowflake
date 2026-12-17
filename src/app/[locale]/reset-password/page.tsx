import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { AuthForm } from '@/features/auth/AuthForm';
import type { Locale } from '@/i18n/routing';
import { SITE_NAME } from '@/lib/site';


export async function generateMetadata({ params }: PageProps<'/[locale]/reset-password'>): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const t = await getTranslations({ locale, namespace: 'auth' });
  return { title: `${t('resetTitle')} · ${SITE_NAME}` };
}

export default async function ResetPasswordPage({ params }: PageProps<'/[locale]/reset-password'>) {
  setRequestLocale((await params).locale as Locale);
  return <AuthForm mode="reset" />;
}
