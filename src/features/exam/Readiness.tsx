'use client';

import { useTranslations } from 'next-intl';
import { DOMAIN_PERCENT, isReady, passedExams, PASS_PERCENT } from '@/lib/exam';
import { useExams } from './useExams';

/** Whether the learner can book the real exam. Shows nothing to visitors. */
export function Readiness() {
  const t = useTranslations('exam');
  const exams = useExams();
  if (!exams) return null;
  const passed = passedExams(exams);

  return (
    <>
      <p className="text-xl font-semibold">
        {isReady(exams)
          ? t('ready')
          : t('notReady', { passed: passed.length })}
      </p>
      <p className="mt-1 text-muted">{t('readyRule', { percent: PASS_PERCENT, domain: DOMAIN_PERCENT })}</p>
    </>
  );
}
