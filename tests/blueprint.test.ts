import { describe, expect, it } from 'vitest';
import { blueprint, lessonCount, modules } from '@/lib/blueprint';
import { addAnswers, mastery } from '@/lib/mastery';

describe('blueprint', () => {
  it('matches the COF-C03 outline', () => {
    expect(blueprint.domains.map((domain) => domain.weight)).toEqual([31, 20, 18, 21, 10]);
    expect(modules).toHaveLength(19);
    expect(lessonCount).toBe(50);
  });

  it('numbers modules and lessons under their parent, without gaps', () => {
    for (const domain of blueprint.domains) {
      domain.modules.forEach((module, i) => {
        expect(module.id).toBe(`${domain.id}.${i + 1}`);
        module.lessons.forEach((lesson, j) => expect(lesson.id).toBe(`${module.id}.${j + 1}`));
      });
    }
  });
});

describe('mastery', () => {
  const recent = (right: number, wrong: number) => '1'.repeat(right) + '0'.repeat(wrong);

  it.each([
    ['', 'none', null],
    [recent(9, 0), 'none', null],
    [recent(6, 4), 'weak', 60],
    [recent(7, 3), 'mid', 70],
    // 84.6% must not be shown as 85%, the next level.
    [recent(11, 2), 'mid', 84],
    [recent(17, 3), 'strong', 85],
  ] as const)('%s is %s, %s%%', (answers, level, percent) => {
    expect(mastery(answers)).toEqual({ level, percent });
  });

  it('keeps only the latest 20 answers', () => {
    expect(addAnswers('0'.repeat(20), Array(5).fill(true))).toBe('0'.repeat(15) + '1'.repeat(5));
  });
});
