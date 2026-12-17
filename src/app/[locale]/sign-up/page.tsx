import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { AuthForm } from '@/features/auth/AuthForm';
import type { Locale } from '@/i18n/routing';
import { SITE_NAME } from '@/lib/site';


export async function generateMetadata({ params }: PageProps<'/[locale]/sign-up'>): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const t = await getTranslations({ locale, namespace: 'auth' });
  return { title: `${t('signUpTitle')} · ${SITE_NAME}` };
}

export default async function SignUpPage({ params }: PageProps<'/[locale]/sign-up'>) {
  setRequestLocale((await params).locale as Locale);
  return <AuthForm mode="signUp" />;
}
