'use client';

import { useTranslations } from 'next-intl';
import { useAuth } from '@/features/auth/AuthProvider';
import { useIsAdmin } from '@/features/admin/useIsAdmin';
import { Link, usePathname, useRouter } from '@/i18n/navigation';
import { SITE_NAME } from '@/lib/site';
import { LocaleSwitcher } from './LocaleSwitcher';

const navLink =
  'flex min-h-11 items-center text-muted hover:text-ink aria-[current=page]:font-medium aria-[current=page]:text-ink';

export function SiteHeader() {
  const t = useTranslations('nav');
  const { status, signOut } = useAuth();
  const isAdmin = useIsAdmin();
  // `trailingSlash` in next.config.ts makes this '/course/', while links are written '/course'.
  const pathname = usePathname().replace(/(.)\/$/, '$1');
  const router = useRouter();

  const item = (href: string, label: string) => (
    <Link href={href} className={navLink} aria-current={pathname === href ? 'page' : undefined}>
      {label}
    </Link>
  );

  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 px-4 py-1 sm:px-6">
        <Link href="/" className="flex min-h-11 items-center gap-2 text-lg font-semibold">
          <span aria-hidden className="flex gap-0.5">
            <span className="h-5 w-1.5 rounded-[2px] bg-primary" />
            <span className="h-5 w-1.5 rounded-[2px] bg-primary/60" />
            <span className="h-5 w-1.5 rounded-[2px] bg-primary/30" />
          </span>
          {SITE_NAME}
        </Link>
        <div className="order-last flex w-full flex-wrap gap-x-5 text-sm sm:order-none sm:w-auto sm:grow sm:text-base">
          {item('/course', t('course'))}
          {item('/exam', t('exam'))}
          {status === 'signedIn' && (
            <>
              {item('/dashboard', t('dashboard'))}
              {item('/profile', t('profile'))}
              {isAdmin && item('/admin', t('admin'))}
              <button
                type="button"
                className={navLink}
                onClick={async () => {
                  await signOut();
                  router.push('/');
                }}
              >
                {t('signOut')}
              </button>
            </>
          )}
          {status === 'signedOut' && item('/sign-in', t('signIn'))}
        </div>
        <div className="ml-auto">
          <LocaleSwitcher />
        </div>
      </div>
    </header>
  );
}
