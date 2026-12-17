import { useLocale } from 'next-intl';
import { levelFill } from '@/features/course/PartitionMap';
import { blueprint } from '@/lib/blueprint';
import { percentOf, type Score } from '@/lib/exam';
import { levelOf } from '@/lib/mastery';

export function DomainScores({ domains }: { domains: Record<string, Score> }) {
  const locale = useLocale();
  return (
    <ul className="mt-5 flex flex-col gap-5">
      {blueprint.domains.map((domain) => {
        const score = domains[domain.id];
        if (!score) return null;
        const percent = percentOf(score);
        return (
          <li key={domain.id}>
            <div className="flex items-baseline justify-between gap-4">
              <h3>{domain.title[locale]}</h3>
              <p className="shrink-0 tabular-nums">
                <span className="text-muted">
                  {score.right} / {score.total}
                </span>{' '}
                <strong className="ml-2">{percent}%</strong>
              </p>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-sm bg-line" aria-hidden>
              <div
                className={`h-full ${levelFill[levelOf(score.right, score.total)]}`}
                style={{ width: `${percent}%` }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
