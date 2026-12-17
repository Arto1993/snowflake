import { domainOf } from './ids';
import { mastery, MIN_ANSWERS } from './mastery';

export type StepModule = { id: string; lessons: { id: string }[] };

export type Step =
  | { kind: 'lesson'; module: string; lesson: string }
  | { kind: 'quiz' | 'review'; module: string }
  | { kind: 'domain'; domain: string };

/**
 * What to do next: finish the lessons of the first unfinished module, then its quiz,
 * and after the last module of a domain the domain test.
 * Once everything has been tried, go back to the weakest module that is not solid yet.
 */
export function nextStep(
  ready: readonly StepModule[],
  stats: {
    lessons: Record<string, unknown>;
    modules: Record<string, { recent: string; quizzed?: boolean }>;
    domains: Record<string, unknown>;
  },
): Step | null {
  for (const [i, module] of ready.entries()) {
    const lesson = module.lessons.find((item) => !(item.id in stats.lessons));
    if (lesson) return { kind: 'lesson', module: module.id, lesson: lesson.id };
    // A mock exam adds a few answers to every module, which doesn't replace its quiz.
    // Data saved before the flag existed falls back to counting answers.
    const own = stats.modules[module.id];
    if (!(own?.quizzed ?? (own?.recent.length ?? 0) >= MIN_ANSWERS)) return { kind: 'quiz', module: module.id };
    const domain = domainOf(module.id);
    const next = ready[i + 1];
    const last = !next || domainOf(next.id) !== domain;
    if (last && !(domain in stats.domains)) return { kind: 'domain', domain };
  }
  const [weakest] = ready
    .map((module) => ({ id: module.id, ...mastery(stats.modules[module.id]?.recent) }))
    .filter((module) => module.level !== 'strong')
    .sort((a, b) => (a.percent ?? 0) - (b.percent ?? 0));
  return weakest ? { kind: 'review', module: weakest.id } : null;
}
