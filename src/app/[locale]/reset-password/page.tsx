import { setRequestLocale } from 'next-intl/server';
import { AuthForm } from '@/features/auth/AuthForm';
import type { Locale } from '@/i18n/routing';

export default async function ResetPasswordPage({ params }: PageProps<'/[locale]/reset-password'>) {
  setRequestLocale((await params).locale as Locale);
  return <AuthForm mode="reset" />;
}
