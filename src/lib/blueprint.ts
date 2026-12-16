import { z } from 'zod';
import raw from '@content/blueprint.json';

const text = z.object({ hy: z.string().min(1), ru: z.string().min(1), en: z.string().min(1) });

const lesson = z.object({ id: z.string().regex(/^\d\.\d\.\d$/), title: text });
const courseModule = z.object({
  id: z.string().regex(/^\d\.\d$/),
  title: text,
  lessons: z.array(lesson).min(1),
});
const domain = z.object({
  id: z.string().regex(/^\d$/),
  weight: z.number().int().positive(),
  title: text,
  modules: z.array(courseModule).min(1),
});

export type Lesson = z.infer<typeof lesson>;
export type CourseModule = z.infer<typeof courseModule>;
export type Domain = z.infer<typeof domain>;

/** The exam outline. Parsed at build time, so a malformed file fails the build. */
export const blueprint = z
  .object({
    exam: z.object({ code: z.string(), questions: z.number(), minutes: z.number() }),
    domains: z.array(domain),
  })
  .parse(raw);

export const modules = blueprint.domains.flatMap((item) => item.modules);
export const lessonCount = modules.reduce((sum, item) => sum + item.lessons.length, 0);
