import { levelFill } from '@/features/course/PartitionMap';
import type { MasteryLevel } from '@/lib/mastery';

/** A thin bar for a percentage that is always written out next to it. */
export function LevelBar({ percent, level }: { percent: number; level: MasteryLevel }) {
  return (
    <div className="mt-2 h-2 overflow-hidden rounded-sm bg-line" aria-hidden>
      <div className={`h-full rounded-r-sm ${levelFill[level]}`} style={{ width: `${percent}%` }} />
    </div>
  );
}
