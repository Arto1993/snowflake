import type { Metadata } from 'next';
import { LanguageChoice } from '@/components/LanguageChoice';
import { googleSans } from '@/lib/fonts';
import { SITE_NAME } from '@/lib/site';
import './globals.css';

export const metadata: Metadata = { title: `404 · ${SITE_NAME}` };

export default function GlobalNotFound() {
  return (
    <html lang="hy" className={googleSans.variable}>
      <body>
        <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-4 px-6">
          <h1 className="text-3xl font-semibold">404</h1>
          <p>Այս էջը չգտնվեց։</p>
          <p lang="ru">Страница не найдена.</p>
          <p lang="en">This page was not found.</p>
          <LanguageChoice />
        </main>
      </body>
    </html>
  );
}
