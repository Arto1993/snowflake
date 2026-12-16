import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { googleSans } from '@/lib/fonts';
import { SITE_NAME } from '@/lib/site';
import '../globals.css';

export const metadata: Metadata = { title: SITE_NAME };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="hy" className={googleSans.variable}>
      <body>{children}</body>
    </html>
  );
}
