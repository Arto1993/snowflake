'use client';

import { useTranslations } from 'next-intl';
import { useIsAdmin } from '@/features/admin/useIsAdmin';
import { useAuth } from '@/features/auth/AuthProvider';
import { useDueCount } from '@/features/practice/useDueCount';
import { Link, usePathname, useRouter } from '@/i18n/navigation';
import { SITE_NAME } from '@/lib/site';
import { LocaleSwitcher } from './LocaleSwitcher';
import { sectionOf, type Section } from './navigation';
import { ThemeToggle } from './ThemeToggle';

const navLink =
  'flex min-h-11 items-center gap-1.5 text-muted hover:text-ink aria-[current=page]:font-medium aria-[current=page]:text-ink';

/** Logo, language and theme everywhere; on wider screens also the menu, which phones keep in the tab bar. */
export function SiteHeader() {
  const t = useTranslations('nav');
  const { status, signOut } = useAuth();
  const isAdmin = useIsAdmin();
  const due = useDueCount();
  const current = sectionOf(usePathname());
  const router = useRouter();

  const item = (href: string, section: Section, label: string, badge = 0) => (
    <Link href={href} className={navLink} aria-current={current === section ? 'page' : undefined}>
      {label}
      {badge > 0 && <Badge count={badge} />}
    </Link>
  );

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface/95 pt-[env(safe-area-inset-top)] backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-x-6 px-4 sm:px-6">
        <Link href="/" className="flex min-h-11 shrink-0 items-center gap-2 text-lg font-semibold">
          <span aria-hidden className="flex gap-0.5">
            <span className="h-5 w-1.5 rounded-[2px] bg-primary" />
            <span className="h-5 w-1.5 rounded-[2px] bg-primary/60" />
            <span className="h-5 w-1.5 rounded-[2px] bg-primary/30" />
          </span>
          {SITE_NAME}
        </Link>
        <nav aria-label={t('main')} className="hidden grow gap-x-5 sm:flex">
          {item('/course', 'course', t('course'))}
          {item('/exam', 'exam', t('exam'))}
          {status === 'signedIn' && (
            <>
              {item('/dashboard', 'progress', t('dashboard'), due)}
              {item('/profile', 'profile', t('profile'))}
              {isAdmin && (
                <Link href="/admin" className={navLink}>
                  {t('admin')}
                </Link>
              )}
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
          {status === 'signedOut' && item('/sign-in', 'signIn', t('signIn'))}
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <LocaleSwitcher />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}

export function Badge({ count }: { count: number }) {
  const t = useTranslations('nav');
  return (
    <span className="min-w-5 rounded-full bg-badge px-1.5 text-center text-xs leading-5 font-semibold text-white tabular-nums">
      <span aria-hidden>{count > 99 ? '99+' : count}</span>
      <span className="sr-only">{t('due', { count })}</span>
    </span>
  );
}
