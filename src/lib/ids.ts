/**
 * Ids use dots ("1.4", "1.4.1"), addresses and file names use dashes ("1-4"):
 * Next.js treats a path segment with a dot as a file and drops its trailing slash.
 */
export const toSlug = (id: string) => id.replaceAll('.', '-');
export const fromSlug = (slug: string) => slug.replaceAll('-', '.');

/** "1.4.1" belongs to module "1.4" and is its lesson number 1. */
export const moduleOf = (lessonId: string) => lessonId.slice(0, lessonId.lastIndexOf('.'));
export const numberOf = (lessonId: string) => lessonId.slice(lessonId.lastIndexOf('.') + 1);

export const moduleHref = (moduleId: string) => `/course/${toSlug(moduleId)}`;
export const quizHref = (moduleId: string) => `${moduleHref(moduleId)}/quiz`;
export const lessonHref = (lessonId: string) =>
  `${moduleHref(moduleOf(lessonId))}/${numberOf(lessonId)}`;
