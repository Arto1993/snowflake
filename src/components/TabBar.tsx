'use client';

import { useTranslations } from 'next-intl';
import type { ComponentType, SVGProps } from 'react';
import { useAuth } from '@/features/auth/AuthProvider';
import { useDueCount } from '@/features/practice/useDueCount';
import { Link, usePathname } from '@/i18n/navigation';
import { BookIcon, ChartIcon, SignInIcon, TimerIcon, UserIcon } from './icons';
import { sectionOf, type Section } from './navigation';
import { Badge } from './SiteHeader';

type Tab = { href: string; section: Section; label: string; Icon: ComponentType<SVGProps<SVGSVGElement>> };

/** The main menu on phones, at the bottom where the thumb reaches it, as in a native app. */
export function TabBar() {
  const t = useTranslations('nav');
  const { status } = useAuth();
  const due = useDueCount();
  const current = sectionOf(usePathname());

  const tabs: Tab[] = [
    { href: '/course', section: 'course', label: t('course'), Icon: BookIcon },
    { href: '/exam', section: 'exam', label: t('exam'), Icon: TimerIcon },
    ...(status === 'signedIn'
      ? ([
          { href: '/dashboard', section: 'progress', label: t('progress'), Icon: ChartIcon },
          { href: '/profile', section: 'profile', label: t('profile'), Icon: UserIcon },
        ] as const)
      : status === 'signedOut'
        ? ([{ href: '/sign-in', section: 'signIn', label: t('signIn'), Icon: SignInIcon }] as const)
        : []),
  ];

  return (
    <nav
      aria-label={t('main')}
      className="tab-bar fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur sm:hidden"
    >
      <ul className="mx-auto flex max-w-md">
        {tabs.map(({ href, section, label, Icon }) => {
          const active = current === section;
          return (
            <li key={section} className="min-w-0 flex-1">
              <Link
                href={href}
                aria-current={active ? 'page' : undefined}
                className="flex h-16 flex-col items-center justify-center gap-1 text-xs text-muted select-none active:bg-tint aria-[current=page]:font-semibold aria-[current=page]:text-primary"
              >
                <span className="relative">
                  <span
                    className={`flex h-8 w-14 items-center justify-center rounded-full transition-colors ${active ? 'bg-tint' : ''}`}
                  >
                    <Icon />
                  </span>
                  {section === 'progress' && due > 0 && (
                    <span className="absolute -top-1 right-0">
                      <Badge count={due} />
                    </span>
                  )}
                </span>
                <span className="max-w-full truncate px-1">{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
