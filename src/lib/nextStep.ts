import { mastery, MIN_ANSWERS } from './mastery';

export type StepModule = { id: string; lessons: { id: string }[] };

export type Step =
  | { kind: 'lesson'; module: string; lesson: string }
  | { kind: 'quiz' | 'review'; module: string };

/**
 * What to do next: finish the lessons of the first unfinished module, then its quiz.
 * Once everything has been tried, go back to the weakest module that is not solid yet.
 */
export function nextStep(
  ready: readonly StepModule[],
  stats: { lessons: Record<string, unknown>; modules: Record<string, { recent: string }> },
): Step | null {
  for (const module of ready) {
    const lesson = module.lessons.find((item) => !(item.id in stats.lessons));
    if (lesson) return { kind: 'lesson', module: module.id, lesson: lesson.id };
    // A mock exam adds a few answers to every module, which doesn't replace its quiz.
    if ((stats.modules[module.id]?.recent.length ?? 0) < MIN_ANSWERS) return { kind: 'quiz', module: module.id };
  }
  const [weakest] = ready
    .map((module) => ({ id: module.id, ...mastery(stats.modules[module.id]?.recent) }))
    .filter((module) => module.level !== 'strong')
    .sort((a, b) => (a.percent ?? 0) - (b.percent ?? 0));
  return weakest ? { kind: 'review', module: weakest.id } : null;
}
