import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Diagnostic } from '@/features/practice/Diagnostic';
import type { Locale } from '@/i18n/routing';
import { modules } from '@/lib/blueprint';
import { getSectionTitles } from '@/lib/content';
import { SITE_NAME } from '@/lib/site';

type Props = PageProps<'/[locale]/diagnostic'>;

const lessonIds = modules.flatMap((module) => module.lessons.map((lesson) => lesson.id));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: 'practice' });
  return { title: `${t('diagnosticTitle')} · ${SITE_NAME}` };
}

export default async function DiagnosticPage({ params }: Props) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  return <Diagnostic sections={getSectionTitles(lessonIds, locale)} />;
}
