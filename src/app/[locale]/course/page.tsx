import type { Metadata } from 'next';
import { useTranslations } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { use } from 'react';
import { ModuleProgress } from '@/features/course/ModuleProgress';
import { DOMAIN_TEST_LENGTH } from '@/features/practice/length';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { blueprint, lessonCount, modules } from '@/lib/blueprint';
import { readyModuleIds } from '@/lib/content';
import { domainHref, moduleHref } from '@/lib/ids';
import { SITE_NAME } from '@/lib/site';


export async function generateMetadata({ params }: PageProps<'/[locale]/course'>): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const t = await getTranslations({ locale, namespace: 'course' });
  return { title: `${t('title')} · ${SITE_NAME}` };
}

export default function CoursePage({ params }: PageProps<'/[locale]/course'>) {
  const locale = use(params).locale as Locale;
  setRequestLocale(locale);
  const t = useTranslations('course');

  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{t('title')}</h1>
      <p className="mt-4 max-w-2xl text-lg text-muted">
        {t('lead', {
          domains: blueprint.domains.length,
          modules: modules.length,
          lessons: lessonCount,
        })}
      </p>

      <p className="mt-6 max-w-2xl">
        {t('diagnosticLead')}{' '}
        <Link href="/diagnostic" className="link">
          {t('toDiagnostic')}
        </Link>
      </p>

      {blueprint.domains.map((domain) => (
        <section key={domain.id} className="mt-12">
          <h2 className="text-2xl font-semibold">{domain.title[locale]}</h2>
          <p className="mt-1 text-muted">
            {t('domain', { id: domain.id })}, {t('weight', { weight: domain.weight })}
          </p>
          <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {domain.modules.map((module) => (
              <li key={module.id} className="panel p-5">
                <h3 className="text-lg font-semibold">
                  <span className="mr-2 font-normal text-muted tabular-nums">{module.id}</span>{' '}
                  {readyModuleIds.includes(module.id) ? (
                    <Link href={moduleHref(module.id)} className="link">
                      {module.title[locale]}
                    </Link>
                  ) : (
                    module.title[locale]
                  )}
                </h3>
                <p className="mt-1 text-sm text-muted">
                  {t('lessons', { count: module.lessons.length })}
                </p>
                <ul className="mt-3 flex flex-col gap-1.5">
                  {module.lessons.map((lesson) => (
                    <li key={lesson.id}>{lesson.title[locale]}</li>
                  ))}
                </ul>
                <ModuleProgress moduleId={module.id} lessonIds={module.lessons.map(({ id }) => id)} />
              </li>
            ))}
          </ul>
          <Link href={domainHref(domain.id)} className="btn-quiet mt-5">
            {t('domainTest', { count: DOMAIN_TEST_LENGTH })}
          </Link>
        </section>
      ))}

      <section className="mt-12 border-t border-line pt-10">
        <h2 className="text-2xl font-semibold">{t('examTitle')}</h2>
        <p className="mt-2 max-w-2xl text-muted">{t('examLead')}</p>
        <Link href="/exam" className="btn-primary mt-5">
          {t('toExams')}
        </Link>
      </section>
    </>
  );
}
