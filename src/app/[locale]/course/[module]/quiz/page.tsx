import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Quiz } from '@/features/quiz/Quiz';
import type { Locale } from '@/i18n/routing';
import { getQuestions, getSections, readyModules } from '@/lib/content';
import { fromSlug, toSlug } from '@/lib/ids';
import { SITE_NAME } from '@/lib/site';

type Props = PageProps<'/[locale]/course/[module]/quiz'>;

export const dynamicParams = false;

export function generateStaticParams() {
  return readyModules.map((module) => ({ module: toSlug(module.id) }));
}

const find = (slug: string) => readyModules.find((module) => module.id === fromSlug(slug))!;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, module } = (await params) as { locale: Locale; module: string };
  const t = await getTranslations({ locale, namespace: 'quiz' });
  return { title: `${t('title', { module: find(module).title[locale] })} · ${SITE_NAME}` };
}

export default async function QuizPage({ params }: Props) {
  const { locale, module: slug } = (await params) as { locale: Locale; module: string };
  setRequestLocale(locale);
  const module = find(slug);

  return (
    <Quiz
      moduleId={module.id}
      moduleTitle={module.title[locale]}
      questions={getQuestions(module.id, locale)}
      lessons={module.lessons.map(({ id, title }) => ({
        id,
        title: title[locale],
        sections: getSections(id, locale),
      }))}
    />
  );
}
