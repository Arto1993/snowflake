import { useLocale, useTranslations } from 'next-intl';
import { blueprint } from '@/lib/blueprint';
import { mastery, type MasteryLevel } from '@/lib/mastery';

const levels: MasteryLevel[] = ['none', 'weak', 'mid', 'strong'];

export const levelFill: Record<MasteryLevel, string> = {
  none: 'bg-level-none',
  weak: 'bg-level-weak',
  mid: 'bg-level-mid',
  strong: 'bg-level-strong',
};

/**
 * The whole exam as a strip of blocks, after the micro-partitions Snowflake stores tables in.
 * One block per lesson; on wide screens a domain is as wide as its weight in the exam.
 */
export function PartitionMap({
  recent = {},
  legend = false,
}: {
  /** Latest answers per module id, see `mastery`. */
  recent?: Record<string, string>;
  legend?: boolean;
}) {
  const t = useTranslations();
  const locale = useLocale();

  return (
    <div>
      <ol className="flex flex-col gap-6 lg:flex-row lg:gap-3">
        {blueprint.domains.map((domain) => (
          <li key={domain.id} className="min-w-0 lg:basis-0" style={{ flexGrow: domain.weight }}>
            <p className="mb-2 text-2xl font-semibold tabular-nums">{domain.weight}%</p>
            <div className="flex flex-wrap gap-1.5 lg:min-h-20 lg:content-start">
              {domain.modules.map((module) => {
                const level = mastery(recent[module.id]).level;
                return (
                  <div
                    key={module.id}
                    role="img"
                    aria-label={`${module.id} ${module.title[locale]}: ${t(`mastery.${level}`)}`}
                    title={`${module.id} ${module.title[locale]}`}
                    className="flex gap-0.5"
                  >
                    {module.lessons.map((lesson) => (
                      <span key={lesson.id} className={`block h-9 w-5 rounded-sm ring-1 ring-ink/25 ring-inset ${levelFill[level]}`} />
                    ))}
                  </div>
                );
              })}
            </div>
            <p className="mt-2 text-sm text-muted">{domain.title[locale]}</p>
          </li>
        ))}
      </ol>
      {legend && (
        <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
          {levels.map((level) => (
            <li key={level} className="flex items-center gap-2">
              <span className={`size-3.5 rounded-sm ${levelFill[level]}`} aria-hidden />
              {t(`mastery.${level}`)}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
