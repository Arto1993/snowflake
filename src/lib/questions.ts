import { z } from 'zod';
import type { Locale } from '@/i18n/routing';

const translated = z.object({ hy: z.string().min(1), ru: z.string().min(1), en: z.string().min(1) });
/** A plain string is for text that reads the same everywhere: numbers and SQL. */
const text = z.union([z.string().min(1), translated]);

const option = z.object({ text, correct: z.boolean().default(false), why: translated });

export const questionSchema = z
  .object({
    /** "1.4-07" in a module's practice bank, "b-042" in a mock exam. */
    id: z.string().regex(/^(\d\.\d-\d{2}|[a-c]-\d{3})$/),
    /** The lesson section that answers it, such as "1.4.1#billing". */
    ref: z.string().regex(/^\d\.\d\.\d#[a-z0-9-]+$/),
    difficulty: z.number().int().min(1).max(3),
    docs: z.url().startsWith('https://docs.snowflake.com/'),
    text: translated,
    options: z.array(option).min(4).max(5),
  })
  .refine((question) => question.options.some((item) => item.correct), 'needs a correct option')
  .refine((question) => question.options.some((item) => !item.correct), 'needs a wrong option');

/** A question as written in the file, where wrong options don't say that they are wrong. */
export type RawQuestion = z.input<typeof questionSchema>;

/** A question in one language, ready to send to the browser. */
export type Question = {
  id: string;
  ref: string;
  docs: string;
  text: string;
  /** How many options are correct. The exam always states it, so the quiz does too. */
  choose: number;
  options: { id: string; text: string; code: boolean; correct: boolean; why: string }[];
};

/** SQL and parameter values are set in the code font; names such as "Hybrid table" are not. */
export const isCode = (text: string) => text.endsWith(';') || !/[a-z]/.test(text);

export function localize(question: RawQuestion, locale: Locale): Question {
  return {
    id: question.id,
    ref: question.ref,
    docs: question.docs,
    text: question.text[locale],
    choose: question.options.filter((item) => item.correct).length,
    options: question.options.map((item, i) => ({
      id: 'abcde'[i]!,
      text: typeof item.text === 'string' ? item.text : item.text[locale],
      code: typeof item.text === 'string' && isCode(item.text),
      correct: item.correct ?? false,
      why: item.why[locale],
    })),
  };
}

export const lessonOf = (ref: string) => ref.slice(0, ref.indexOf('#'));
