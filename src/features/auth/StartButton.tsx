'use client';

import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { useAuth } from './AuthProvider';

/** The main call to action: sign up, or go to the dashboard when already signed in. */
export function StartButton() {
  const t = useTranslations('home');
  const signedIn = useAuth().status === 'signedIn';
  return (
    <Link href={signedIn ? '/dashboard' : '/sign-up'} className="btn-primary">
      {t(signedIn ? 'open' : 'start')}
    </Link>
  );
}
