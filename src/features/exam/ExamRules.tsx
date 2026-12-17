import { useTranslations } from 'next-intl';
import { blueprint } from '@/lib/blueprint';

const rules = ['size', 'clock', 'several', 'blank', 'after'] as const;

export function ExamRules() {
  const t = useTranslations('exam.rules');
  const { questions, minutes } = blueprint.exam;
  return (
    <ul className="mt-5 flex max-w-2xl list-disc flex-col gap-2 pl-5 text-lg">
      {rules.map((rule) => (
        <li key={rule}>{t(rule, { questions, minutes })}</li>
      ))}
    </ul>
  );
}
