import { expect, it } from 'vitest';
import { isCode, localize } from '@/lib/questions';

it('uses the code font for SQL and values, not for names', () => {
  for (const text of ['SHOW TABLES;', 'CREATE TABLE b CLONE a;', 'ECONOMY', '172800']) expect(isCode(text), text).toBe(true);
  for (const text of ['Standard', 'Hybrid table', 'Tri-Secret Secure']) expect(isCode(text), text).toBe(false);
});

it('marks every option as right or wrong, though the file names only the right ones', () => {
  const say = (text: string) => ({ hy: text, ru: text, en: text });
  const question = localize(
    {
      id: '1.4-01',
      ref: '1.4.1#billing',
      difficulty: 1,
      docs: 'https://docs.snowflake.com/',
      text: say('?'),
      options: [{ text: '1', correct: true, why: say('yes') }, ...['2', '3', '4'].map((text) => ({ text, why: say('no') }))],
    },
    'en',
  );
  expect(question.options.map((option) => option.correct)).toEqual([true, false, false, false]);
});
