import type { Metadata } from 'next';
import { useTranslations } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { use } from 'react';
import { LessonList, ModuleProgress } from '@/features/course/ModuleProgress';
import { QUIZ_LENGTH } from '@/features/quiz/length';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { readyModules } from '@/lib/content';
import { fromSlug, quizHref, toSlug } from '@/lib/ids';
import { SITE_NAME } from '@/lib/site';

type Props = PageProps<'/[locale]/course/[module]'>;

export const dynamicParams = false;

export function generateStaticParams() {
  return readyModules.map((module) => ({ module: toSlug(module.id) }));
}

const find = (slug: string) => readyModules.find((module) => module.id === fromSlug(slug))!;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, module } = await params;
  return { title: `${find(module).title[locale as Locale]} · ${SITE_NAME}` };
}

export default function ModulePage({ params }: Props) {
  const { locale, module: slug } = use(params) as { locale: Locale; module: string };
  setRequestLocale(locale);
  const t = useTranslations();
  const module = find(slug);

  return (
    <div className="max-w-3xl">
      <p>
        <Link href="/course" className="link">
          {t('course.title')}
        </Link>
      </p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
        <span className="mr-3 font-normal text-muted tabular-nums">{module.id}</span>{' '}
        {module.title[locale]}
      </h1>
      <ModuleProgress moduleId={module.id} lessonIds={module.lessons.map((lesson) => lesson.id)} />

      <h2 className="mt-10 text-xl font-semibold">{t('course.lessonsTitle')}</h2>
      <LessonList lessons={module.lessons.map(({ id, title }) => ({ id, title: title[locale] }))} />

      <section className="mt-10 border-t border-line pt-8">
        <h2 className="text-xl font-semibold">{t('course.quizTitle')}</h2>
        <p className="mt-2 text-muted">{t('course.quizLead', { count: QUIZ_LENGTH })}</p>
        <Link href={quizHref(module.id)} className="btn-primary mt-5 w-full sm:w-auto">
          {t('course.startQuiz')}
        </Link>
      </section>
    </div>
  );
}
