'use client';

import { useTranslations } from 'next-intl';
import { useStats } from '@/features/progress/useStats';
import { Link } from '@/i18n/navigation';
import { lessonHref } from '@/lib/ids';
import { mastery } from '@/lib/mastery';
import { levelFill } from './PartitionMap';

/** Mastery of one module. Shows nothing until the learner has done something in it. */
export function ModuleProgress({ moduleId, lessonIds }: { moduleId: string; lessonIds: string[] }) {
  const t = useTranslations();
  const stats = useStats();
  if (!stats) return null;

  const done = lessonIds.filter((id) => id in stats.lessons).length;
  const module = stats.modules[moduleId];
  if (done === 0 && !module) return null;
  const { level, percent } = mastery(module?.recent);

  return (
    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
      <p>{t('course.lessonsDone', { done, total: lessonIds.length })}</p>
      {module && (
        <p className="flex items-center gap-2">
          <span className={`size-3 rounded-sm ${levelFill[level]}`} aria-hidden />
          {percent !== null && <span className="font-semibold tabular-nums">{percent}%</span>}
          {t(`mastery.${level}`)}
        </p>
      )}
    </div>
  );
}

export function LessonList({ lessons }: { lessons: { id: string; title: string }[] }) {
  const t = useTranslations('course');
  const stats = useStats();

  return (
    <ol className="mt-4 flex flex-col gap-3">
      {lessons.map((lesson, i) => (
        <li key={lesson.id}>
          <Link
            href={lessonHref(lesson.id)}
            className="panel flex min-h-14 items-center gap-4 px-5 py-3 hover:bg-tint"
          >
            <span className="text-muted tabular-nums">{i + 1}</span>
            <span className="grow font-medium">{lesson.title}</span>
            {stats && lesson.id in stats.lessons && (
              <span className="shrink-0 text-sm text-muted">✓ {t('done')}</span>
            )}
          </Link>
        </li>
      ))}
    </ol>
  );
}
