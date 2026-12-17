/**
 * Ids use dots ("1.4", "1.4.1"), addresses and file names use dashes ("1-4"):
 * Next.js treats a path segment with a dot as a file and drops its trailing slash.
 */
export const toSlug = (id: string) => id.replaceAll('.', '-');
export const fromSlug = (slug: string) => slug.replaceAll('-', '.');

/** "1.4.1" belongs to module "1.4" and is its lesson number 1. */
export const moduleOf = (lessonId: string) => lessonId.slice(0, lessonId.lastIndexOf('.'));
/** Works for a module, a lesson and a section: "1.4.1#auto" belongs to domain "1". */
export const domainOf = (id: string) => id.slice(0, id.indexOf('.'));
export const numberOf = (lessonId: string) => lessonId.slice(lessonId.lastIndexOf('.') + 1);

export const moduleHref = (moduleId: string) => `/course/${toSlug(moduleId)}`;
export const quizHref = (moduleId: string) => `${moduleHref(moduleId)}/quiz`;
export const lessonHref = (lessonId: string) =>
  `${moduleHref(moduleOf(lessonId))}/${numberOf(lessonId)}`;
export const domainHref = (domainId: string) => `/domain/${domainId}`;
/** A section of a lesson, such as "1.4.1#auto". */
export const sectionHref = (ref: string) => {
  const [lesson = '', section = ''] = ref.split('#');
  return `${lessonHref(lesson)}#${section}`;
};
