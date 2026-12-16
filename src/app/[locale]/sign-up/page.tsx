import { setRequestLocale } from 'next-intl/server';
import { AuthForm } from '@/features/auth/AuthForm';
import type { Locale } from '@/i18n/routing';

export default async function SignUpPage({ params }: PageProps<'/[locale]/sign-up'>) {
  setRequestLocale((await params).locale as Locale);
  return <AuthForm mode="signUp" />;
}
