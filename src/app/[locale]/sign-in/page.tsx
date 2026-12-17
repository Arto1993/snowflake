import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { AuthForm } from '@/features/auth/AuthForm';
import type { Locale } from '@/i18n/routing';
import { SITE_NAME } from '@/lib/site';


export async function generateMetadata({ params }: PageProps<'/[locale]/sign-in'>): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const t = await getTranslations({ locale, namespace: 'auth' });
  return { title: `${t('signInTitle')} · ${SITE_NAME}` };
}

export default async function SignInPage({ params }: PageProps<'/[locale]/sign-in'>) {
  setRequestLocale((await params).locale as Locale);
  return <AuthForm mode="signIn" />;
}
