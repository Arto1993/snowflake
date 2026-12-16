export type MasteryLevel = 'none' | 'weak' | 'mid' | 'strong';

/** How many of the latest answers count, so old mistakes stop mattering once a topic is learned. */
export const WINDOW = 20;
/** Fewer answers than this say too little to judge. */
export const MIN_ANSWERS = 10;

export type Mastery = { level: MasteryLevel; percent: number | null };

/** `recent` is the latest answers in a module as a string, oldest first: "1" right, "0" wrong. */
export function mastery(recent = ''): Mastery {
  if (recent.length < MIN_ANSWERS) return { level: 'none', percent: null };
  const correct = recent.split('1').length - 1;
  // Rounded down, so the number shown never claims a level the learner has not reached.
  return { level: levelOf(correct, recent.length), percent: Math.floor((correct / recent.length) * 100) };
}

/** Below 70% is weak, 85% and up is strong. */
export function levelOf(correct: number, total: number): 'weak' | 'mid' | 'strong' {
  const share = correct / total;
  return share < 0.7 ? 'weak' : share < 0.85 ? 'mid' : 'strong';
}

export function addAnswers(recent: string, answers: boolean[]): string {
  return (recent + answers.map((right) => (right ? '1' : '0')).join('')).slice(-WINDOW);
}
