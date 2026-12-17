import 'server-only';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { z } from 'zod';
import type { Locale } from '@/i18n/routing';
import { modules } from './blueprint';
import type { ExamId } from './exam';
import { toSlug } from './ids';
import { localize, questionSchema, type Question } from './questions';
import { readSections } from './sections';

// Runs only while the site is being built; the result is static HTML.
const root = join(process.cwd(), 'content');
const lessonFile = (lessonId: string, locale: Locale) =>
  join(root, 'lessons', toSlug(lessonId), `${locale}.mdx`);
const questionFile = (moduleId: string) =>
  join(root, 'questions', 'practice', `${toSlug(moduleId)}.json`);

/** Modules that have every lesson and a question bank. The others are shown but not linked. */
export const readyModules = modules.filter(
  (module) =>
    existsSync(questionFile(module.id)) &&
    module.lessons.every((lesson) => existsSync(lessonFile(lesson.id, 'hy'))),
);

export const readyModuleIds = readyModules.map((module) => module.id);

function readQuestions(file: string, locale: Locale): Question[] {
  const raw = JSON.parse(readFileSync(file, 'utf8'));
  return z
    .array(questionSchema)
    .parse(raw)
    .map((question) => localize(question, locale));
}

export const getQuestions = (moduleId: string, locale: Locale) =>
  readQuestions(questionFile(moduleId), locale);

export const getExamQuestions = (exam: ExamId, locale: Locale) =>
  readQuestions(join(root, 'questions', 'mock', `${exam}.json`), locale);

/** Titles of the sections of these lessons, by `ref` such as "1.4.1#auto". */
export const getSectionTitles = (lessonIds: Iterable<string>, locale: Locale): Record<string, string> =>
  Object.fromEntries(
    [...lessonIds].flatMap((lesson) =>
      getSections(lesson, locale).map(({ id, title }) => [`${lesson}#${id}`, title]),
    ),
  );

export function getSections(lessonId: string, locale: Locale) {
  return readSections(readFileSync(lessonFile(lessonId, locale), 'utf8'));
}
