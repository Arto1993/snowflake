import 'server-only';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { z } from 'zod';
import type { Locale } from '@/i18n/routing';
import { modules } from './blueprint';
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

export function getQuestions(moduleId: string, locale: Locale): Question[] {
  const raw = JSON.parse(readFileSync(questionFile(moduleId), 'utf8'));
  return z
    .array(questionSchema)
    .parse(raw)
    .map((question) => localize(question, locale));
}

export function getSections(lessonId: string, locale: Locale) {
  return readSections(readFileSync(lessonFile(lessonId, locale), 'utf8'));
}
