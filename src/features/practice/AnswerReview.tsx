import { useTranslations } from 'next-intl';
import { OptionList } from '@/features/quiz/OptionList';
import { Link } from '@/i18n/navigation';
import { sectionHref } from '@/lib/ids';
import type { Question } from '@/lib/questions';

type Props = {
  /** Position of the question in the test. */
  number: number;
  question: Question;
  /** Option ids in the order they were shown. */
  order: string[];
  chosen: string[];
  right: boolean;
  /** Time spent on the question, when it was measured. */
  time?: string;
  /** Title of the lesson section behind the question. */
  section: string;
};

/** One question of a finished test, opening into its options and explanations. */
export function AnswerReview({ number, question, order, chosen, right, time, section }: Props) {
  const t = useTranslations();
  const verdict = t(right ? 'quiz.right' : chosen.length === 0 ? 'exam.skipped' : 'quiz.wrong');
  return (
    <details className="panel">
      <summary className="cursor-pointer px-5 py-4 marker:text-muted">
        <span id={`text-${question.id}`} className="font-medium">
          {number}. {question.text}
        </span>
        <span className="mt-1 block text-sm text-muted">{time ? `${verdict} · ${time}` : verdict}</span>
      </summary>
      <div className="px-5 pb-5">
        <OptionList question={question} order={order} chosen={chosen} checked labelledBy={`text-${question.id}`} />
        <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1">
          <Link href={sectionHref(question.ref)} className="link">
            {section}
          </Link>
          <a href={question.docs} target="_blank" rel="noreferrer" className="link">
            {t('quiz.readMore')}
          </a>
        </p>
      </div>
    </details>
  );
}
