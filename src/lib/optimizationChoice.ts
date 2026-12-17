/** Which tool to take by the symptom, and the limit of Query Acceleration, for lesson 4.2.2. */

import { SIZES, type SizeSql } from './warehouse';

export const TOOLS = ['clusters', 'size', 'search', 'key', 'view', 'dynamic', 'acceleration', 'nothing'] as const;
export type Tool = (typeof TOOLS)[number];

/** Each answer leads to the next question or to a tool. */
export const TREE = {
  symptom: { waits: 'clusters', spills: 'size', reads: 'search_for' },
  search_for: { few: 'search', range: 'big', repeated: 'tables', rare: 'acceleration' },
  big: { yes: 'key', no: 'nothing' },
  tables: { one: 'view', several: 'dynamic' },
} as const;

export type Question = keyof typeof TREE;
export type Answer = { [Q in Question]: keyof (typeof TREE)[Q] }[Question];
export type Answers = Partial<Record<Question, Answer>>;

const isQuestion = (id: string): id is Question => id in TREE;

/** The questions asked so far, and the tool once the answers lead to one. */
export function follow(answers: Answers): { asked: Question[]; tool?: Tool } {
  const asked: Question[] = [];
  let next: string | undefined = 'symptom';
  while (next && isQuestion(next)) {
    asked.push(next);
    const answer: Answer | undefined = answers[next];
    next = answer && (TREE[next] as Record<string, string>)[answer];
  }
  return { asked, tool: next as Tool | undefined };
}

export const FACTORS = [1, 2, 5, 8, 0] as const;
export type Factor = (typeof FACTORS)[number];

/** The most credits per hour Query Acceleration may add. A factor of 0 means there is no limit. */
export const accelerationLimit = (size: SizeSql, factor: Factor) =>
  factor === 0 ? null : SIZES.find(({ sql }) => sql === size)!.credits * factor;
