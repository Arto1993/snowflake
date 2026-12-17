import { useLocale } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { modules } from '@/lib/blueprint';
import type { ModuleScore } from '@/lib/exam';
import { sectionHref } from '@/lib/ids';

/** Modules with mistakes, each with links to the sections behind the wrong answers. */
export function WeakModules({ scores, sections }: { scores: ModuleScore[]; sections: Record<string, string> }) {
  const locale = useLocale();
  return (
    <ul className="mt-5 flex flex-col gap-4">
      {scores.map((score) => (
        <li key={score.module} className="panel p-5">
          <div className="flex items-baseline justify-between gap-4">
            <h3 className="font-semibold">{modules.find((module) => module.id === score.module)!.title[locale]}</h3>
            <span className="shrink-0 tabular-nums">
              {score.right} / {score.total}
            </span>
          </div>
          <ul className="mt-2 flex flex-col">
            {score.missed.map((ref) => (
              <li key={ref}>
                <Link href={sectionHref(ref)} className="link inline-block py-1">
                  {sections[ref]}
                </Link>
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  );
}
