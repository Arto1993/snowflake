'use client';

import { useLocale, useTranslations } from 'next-intl';
import { QuizRunner } from '@/features/quiz/QuizRunner';
import { Link } from '@/i18n/navigation';
import { blueprint } from '@/lib/blueprint';
import { weakModules } from '@/lib/exam';
import { levelOf } from '@/lib/mastery';
import { pickQuestions } from '@/lib/quiz';
import { BankStatus } from './BankStatus';
import { DOMAIN_TEST_LENGTH } from './length';
import { PracticeResults } from './PracticeResults';
import { useBank } from './useBank';
import { WeakModules } from './WeakModules';

const verdicts = { weak: 'domainWeak', mid: 'domainMid', strong: 'domainStrong' } as const;

export function DomainTest({ domainId, sections }: { domainId: string; sections: Record<string, string> }) {
  const t = useTranslations('practice');
  const locale = useLocale();
  const domain = blueprint.domains.find((item) => item.id === domainId)!;
  const bank = useBank(domain.modules.map((module) => module.id));
  const title = t('domainTitle', { domain: domain.title[locale] });

  if (!bank.questions) return <BankStatus title={title} failed={bank.failed} retry={bank.retry} />;

  return (
    <QuizRunner
      quizId={`domain:${domainId}`}
      title={title}
      lead={t('domainLead', { count: DOMAIN_TEST_LENGTH })}
      questions={bank.questions}
      pick={(all, history) => pickQuestions(all, DOMAIN_TEST_LENGTH, history)}
      explain={false}
    >
      {(finished) => {
        const weak = weakModules(finished.results);
        const right = finished.results.filter((result) => result.right).length;
        return (
          <PracticeResults
            {...finished}
            about={{ kind: 'domain', domain: domainId }}
            title={title}
            sections={sections}
            actions={
              <>
                <Link href="/dashboard" className="btn-primary">
                  {t('toDashboard')}
                </Link>
                <button type="button" className="btn-quiet" onClick={finished.onAgain}>
                  {t(weak.length > 0 ? 'weakAgain' : 'again')}
                </button>
              </>
            }
          >
            <p className="mt-4 text-lg text-muted">{t(verdicts[levelOf(right, finished.results.length)])}</p>
            {weak.length > 0 && (
              <section>
                <h2 className="mt-12 text-2xl font-semibold">{t('byModule')}</h2>
                <WeakModules scores={weak} sections={sections} />
              </section>
            )}
          </PracticeResults>
        );
      }}
    </QuizRunner>
  );
}
