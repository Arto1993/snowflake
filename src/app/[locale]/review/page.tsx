import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Review } from '@/features/practice/Review';
import type { Locale } from '@/i18n/routing';
import { modules } from '@/lib/blueprint';
import { getSectionTitles } from '@/lib/content';
import { SITE_NAME } from '@/lib/site';

type Props = PageProps<'/[locale]/review'>;

const lessonIds = modules.flatMap((module) => module.lessons.map((lesson) => lesson.id));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: 'practice' });
  return { title: `${t('reviewTitle')} · ${SITE_NAME}` };
}

export default async function ReviewPage({ params }: Props) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  return <Review sections={getSectionTitles(lessonIds, locale)} />;
}
