import { useLocale } from 'next-intl';
import { LevelBar } from '@/components/LevelBar';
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
            <LevelBar percent={percent} level={levelOf(score.right, score.total)} />
          </li>
        );
      })}
    </ul>
  );
}
