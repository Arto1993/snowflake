'use client';

import type { User } from 'firebase/auth';
import { useTranslations } from 'next-intl';
import { useEffect, type ReactNode } from 'react';
import type { Profile } from '@/features/profile/profile';
import { useRouter } from '@/i18n/navigation';
import { useAuth } from './AuthProvider';

/** Renders its content only once the user and their profile are loaded; sends visitors to sign in. */
export function RequireAuth({
  children,
}: {
  children: (session: { user: User; profile: Profile }) => ReactNode;
}) {
  const t = useTranslations('common');
  const { status, user, profile } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (status === 'signedOut') router.replace('/sign-in');
  }, [status, router]);

  if (!user || !profile) {
    return (
      <p role="status" className="text-muted">
        {t('loading')}
      </p>
    );
  }
  return children({ user, profile });
}
