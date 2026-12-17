import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { CompleteLesson } from '@/features/lesson/CompleteLesson';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { getSections, readyModules } from '@/lib/content';
import { fromSlug, lessonHref, moduleHref, numberOf, quizHref, toSlug } from '@/lib/ids';
import { SITE_NAME } from '@/lib/site';

type Props = PageProps<'/[locale]/course/[module]/[lesson]'>;

export const dynamicParams = false;

export function generateStaticParams() {
  return readyModules.flatMap((module) =>
    module.lessons.map((lesson) => ({ module: toSlug(module.id), lesson: numberOf(lesson.id) })),
  );
}

async function resolve(params: Props['params']) {
  const { locale, module: slug, lesson: number } = await params;
  const module = readyModules.find((item) => item.id === fromSlug(slug))!;
  const index = module.lessons.findIndex((item) => numberOf(item.id) === number);
  return { locale: locale as Locale, module, index, lesson: module.lessons[index]! };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, lesson } = await resolve(params);
  return { title: `${lesson.title[locale]} · ${SITE_NAME}` };
}

export default async function LessonPage({ params }: Props) {
  const { locale, module, index, lesson } = await resolve(params);
  setRequestLocale(locale);
  const t = await getTranslations('lesson');
  const { default: Body } = await import(`@content/lessons/${toSlug(lesson.id)}/${locale}.mdx`);
  const previous = module.lessons[index - 1];
  const next = module.lessons[index + 1];
  const sections = getSections(lesson.id, locale);

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,44rem)_16rem] lg:justify-between lg:gap-12">
      <article>
        <p>
          <Link href={moduleHref(module.id)} className="link">
            {module.title[locale]}
          </Link>
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">{lesson.title[locale]}</h1>
        <p className="mt-3 mb-8 text-muted">
          {t('position', { n: index + 1, total: module.lessons.length })}
        </p>

        {/* Phones have no room for the side list, so the contents fold open here. */}
        <details className="panel mb-8 lg:hidden">
          <summary className="flex min-h-12 cursor-pointer items-center px-4 font-medium marker:text-muted">
            {t('contentsOpen')}
          </summary>
          <ul className="flex flex-col border-t border-line px-4 py-2">
            {sections.map((section) => (
              <li key={section.id}>
                <a href={`#${section.id}`} className="flex min-h-11 items-center text-muted">
                  {section.title}
                </a>
              </li>
            ))}
          </ul>
        </details>

        <div className="prose">
          <Body />
        </div>

        <footer className="mt-12 flex flex-col gap-6 border-t border-line pt-8">
          <CompleteLesson lessonId={lesson.id} />
          <nav className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            {previous && (
              <Link href={lessonHref(previous.id)} className="btn-quiet">
                {t('previous', { title: previous.title[locale] })}
              </Link>
            )}
            <Link href={next ? lessonHref(next.id) : quizHref(module.id)} className="btn-quiet order-first sm:order-none">
              {next ? t('next', { title: next.title[locale] }) : t('toQuiz')}
            </Link>
          </nav>
        </footer>
      </article>

      <nav aria-labelledby="contents" className="hidden lg:block">
        <div className="sticky top-22">
          <h2 id="contents" className="text-sm font-semibold">
            {t('contents')}
          </h2>
          <ul className="mt-3 flex flex-col gap-2 border-l border-line pl-4 text-sm">
            {sections.map((section) => (
              <li key={section.id}>
                <a href={`#${section.id}`} className="text-muted hover:text-ink">
                  {section.title}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </nav>
    </div>
  );
}
