'use client';

import { Link, usePathname } from '@/i18n/navigation';
import { rememberPage } from './returnTo';

/** A sign-in link that brings the visitor back to this page afterwards. */
export function SignInLink({ children, className = 'link' }: { children: string; className?: string }) {
  const pathname = usePathname();
  return (
    <Link href="/sign-in" className={className} onClick={() => rememberPage(pathname)}>
      {children}
    </Link>
  );
}
