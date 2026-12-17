import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { routing } from '@/i18n/routing';
import { blueprint, modules } from '@/lib/blueprint';
import { EXAMS } from '@/lib/exam';
import { toSlug } from '@/lib/ids';
import { lessonOf, questionSchema, type RawQuestion } from '@/lib/questions';
import { readExtras, readSections } from '@/lib/sections';

// `npm run build` runs these first, so broken or half-translated content never reaches the site.

const LESSONS = 'content/lessons';
const PRACTICE = 'content/questions/practice';
const MOCK = 'content/questions/mock';

const read = (lessonSlug: string, locale: string) =>
  readFileSync(`${LESSONS}/${lessonSlug}/${locale}.mdx`, 'utf8');

const all = (text: string, pattern: RegExp) => [...text.matchAll(pattern)].map((match) => match[1]);

/** Everything that must be identical in every translation of a lesson. */
const skeleton = (mdx: string) => ({
  sections: readSections(mdx).map((section) => section.id),
  extras: readExtras(mdx).map((extra) => extra.id),
  code: all(mdx, /```\w+\n([\s\S]*?)```/g),
  components: all(mdx, /<([A-Z]\w+)/g),
  checks: all(mdx, /<Check answer=\{(\w+)\}/g),
  scenarioAnswers: all(mdx, /answer: '(\w+)'/g),
  layers: all(mdx, /layers: (\[[^\]]*\], warehouse: \w+)/g),
  editions: all(mdx, /edition: '(\w+)'/g),
  links: all(mdx, /\]\((https:[^)]+)\)/g),
  listItems: all(mdx, /^(- )/gm).length,
  tableRows: all(mdx, /^(\|)/gm).length,
});

const lessonSlugs = readdirSync(LESSONS);
const knownLessons = modules.flatMap((module) => module.lessons.map((lesson) => toSlug(lesson.id)));

describe.each(lessonSlugs)('lesson %s', (slug) => {
  it('is in the blueprint', () => expect(knownLessons).toContain(slug));

  it('has the same structure in every language', () => {
    const english = skeleton(read(slug, 'en'));
    expect(english.sections.length).toBeGreaterThan(0);
    expect(english.checks).toHaveLength(3);
    for (const locale of routing.locales) {
      expect(skeleton(read(slug, locale)), locale).toEqual(english);
    }
  });

  it('keeps notes beyond the exam apart from the sections questions point at', () => {
    const mdx = read(slug, 'en');
    const sections = readSections(mdx).map((section) => section.id);
    for (const { id } of readExtras(mdx)) {
      expect(id, slug).toMatch(/^beyond-[a-z0-9-]+$/);
      expect(sections).not.toContain(id);
    }
    // Each note closes before the next section starts, so it is read where it belongs.
    for (const note of mdx.split('<Beyond ').slice(1)) {
      expect(note.split('</Beyond>')[0], slug).not.toContain('<Section ');
    }
  });

  it('is written in the right alphabet', () => {
    expect(read(slug, 'en')).not.toMatch(/[Ѐ-ԯ԰-֏]/);
    expect(read(slug, 'ru')).not.toMatch(/[԰-֏]/);
    expect(read(slug, 'hy')).not.toMatch(/[Ѐ-ԯ]/);
  });
});

const readQuestions = (file: string) =>
  z.array(questionSchema).parse(JSON.parse(readFileSync(file, 'utf8')));

/** Rules for every question, in practice and in the mock exams. */
function checkQuestions(questions: RawQuestion[]) {

  it('points every question at a section that exists', () => {
    for (const question of questions) {
      const lesson = toSlug(lessonOf(question.ref));
      expect(existsSync(`${LESSONS}/${lesson}`), question.ref).toBe(true);
      const sections = readSections(read(lesson, 'en')).map((section) => section.id);
      expect(sections, question.id).toContain(question.ref.split('#')[1]);
    }
  });

  it('says how many answers to pick when there are several', () => {
    for (const question of questions) {
      const correct = question.options.filter((option) => option.correct).length;
      expect(/\bwhich two\b/i.test(question.text.en), question.id).toBe(correct === 2);
      expect(correct, question.id).toBeLessThanOrEqual(2);
    }
  });

  it('is written in the right alphabet', () => {
    for (const { text, options } of questions) {
      for (const item of [text, ...options.flatMap((o) => [o.text, o.why])]) {
        if (typeof item === 'string') continue;
        expect(item.en).not.toMatch(/[Ѐ-֏]/);
        expect(item.ru).not.toMatch(/[԰-֏]/);
        expect(item.hy).not.toMatch(/[Ѐ-ԯ]/);
      }
    }
  });
}

const practice = readdirSync(PRACTICE).map((file) => file.replace('.json', ''));

describe.each(practice)('questions %s', (slug) => {
  const questions = readQuestions(`${PRACTICE}/${slug}.json`);

  it('has at least 20 questions with ids in order', () => {
    const ids = questions.map((question) => question.id);
    const prefix = slug.replace('-', '.');
    expect(ids.length).toBeGreaterThanOrEqual(20);
    expect(ids).toEqual(Array.from({ length: ids.length }, (_, i) => `${prefix}-${String(i + 1).padStart(2, '0')}`));
  });

  checkQuestions(questions);
});

describe.each(EXAMS)('mock exam %s', (exam) => {
  const questions = readQuestions(`${MOCK}/${exam}.json`);

  it('has ids in order', () => {
    expect(questions.map((question) => question.id)).toEqual(
      Array.from({ length: blueprint.exam.questions }, (_, i) => `${exam}-${String(i + 1).padStart(3, '0')}`),
    );
  });

  it('is split between the domains like the real exam', () => {
    for (const domain of blueprint.domains) {
      expect(questions.filter((question) => question.ref[0] === domain.id)).toHaveLength(domain.weight);
    }
  });

  it('covers every module', () => {
    const covered = new Set(questions.map((question) => question.ref.slice(0, 3)));
    expect([...covered].sort()).toEqual(modules.map((module) => module.id).sort());
  });

  checkQuestions(questions);
});

it('never asks the same question twice', () => {
  const files = [...practice.map((slug) => `${PRACTICE}/${slug}.json`), ...EXAMS.map((exam) => `${MOCK}/${exam}.json`)];
  const texts = files.flatMap(readQuestions).map((question) => question.text.en.toLowerCase());
  expect(texts.filter((item, i) => texts.indexOf(item) !== i)).toEqual([]);
});
