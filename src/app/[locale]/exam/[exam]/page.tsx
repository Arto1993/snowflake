import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Exam } from '@/features/exam/Exam';
import type { Locale } from '@/i18n/routing';
import { getExamQuestions, getSections } from '@/lib/content';
import { EXAMS, type ExamId } from '@/lib/exam';
import { lessonOf } from '@/lib/questions';
import { SITE_NAME } from '@/lib/site';

type Props = PageProps<'/[locale]/exam/[exam]'>;
type Params = { locale: Locale; exam: ExamId };

export const dynamicParams = false;

export function generateStaticParams() {
  return EXAMS.map((exam) => ({ exam }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, exam } = (await params) as Params;
  const t = await getTranslations({ locale, namespace: 'exam' });
  return { title: `${t('name', { exam: exam.toUpperCase() })} · ${SITE_NAME}` };
}

export default async function ExamPage({ params }: Props) {
  const { locale, exam } = (await params) as Params;
  setRequestLocale(locale);
  const questions = getExamQuestions(exam, locale);
  const lessons = new Set(questions.map((question) => lessonOf(question.ref)));
  const sections = Object.fromEntries(
    [...lessons].flatMap((lesson) =>
      getSections(lesson, locale).map(({ id, title }) => [`${lesson}#${id}`, title]),
    ),
  );

  return <Exam exam={exam} questions={questions} sections={sections} />;
}
