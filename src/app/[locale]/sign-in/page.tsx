import { setRequestLocale } from 'next-intl/server';
import { AuthForm } from '@/features/auth/AuthForm';
import type { Locale } from '@/i18n/routing';

export default async function SignInPage({ params }: PageProps<'/[locale]/sign-in'>) {
  setRequestLocale((await params).locale as Locale);
  return <AuthForm mode="signIn" />;
}
