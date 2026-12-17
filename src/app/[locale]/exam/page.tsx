import type { Metadata } from 'next';
import { useTranslations } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { use } from 'react';
import { ExamHome } from '@/features/exam/ExamHome';
import { ExamRules } from '@/features/exam/ExamRules';
import type { Locale } from '@/i18n/routing';
import { SITE_NAME } from '@/lib/site';

type Props = PageProps<'/[locale]/exam'>;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const t = await getTranslations({ locale, namespace: 'exam' });
  return { title: `${t('title')} · ${SITE_NAME}` };
}

export default function ExamHomePage({ params }: Props) {
  setRequestLocale(use(params).locale as Locale);
  const t = useTranslations('exam');

  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{t('title')}</h1>
      <p className="mt-4 max-w-2xl text-lg text-muted">{t('lead')}</p>
      <ExamRules />
      <ExamHome />
      <p className="mt-10 max-w-2xl text-sm text-muted">{t('scaled')}</p>
    </>
  );
}
