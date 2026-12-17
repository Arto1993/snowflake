'use client';

import { useLocale, useTranslations } from 'next-intl';
import { QuizRunner } from '@/features/quiz/QuizRunner';
import { Link } from '@/i18n/navigation';
import { modules } from '@/lib/blueprint';
import { lessonHref, moduleOf, quizHref } from '@/lib/ids';
import { lessonOf, type Question } from '@/lib/questions';
import { pickQuestions, shuffle, type Result } from '@/lib/quiz';
import { BankStatus } from './BankStatus';
import { DIAGNOSTIC_PER_MODULE } from './length';
import { PracticeResults } from './PracticeResults';
import { useBank } from './useBank';

const moduleIds = modules.map((module) => module.id);
const moduleOfRef = (ref: string) => moduleOf(lessonOf(ref));

/** The same number from every module, so no module is judged by more evidence than another. */
function pickDiagnostic(questions: Question[]): Question[] {
  const byModule = Map.groupBy(questions, (question) => moduleOfRef(question.ref));
  return shuffle([...byModule.values()].flatMap((bank) => pickQuestions(bank, DIAGNOSTIC_PER_MODULE)));
}

const groups = ['learn', 'check', 'known'] as const;

/** Nothing right: study it. Everything right: the quiz will tell. Otherwise something is missing. */
function groupModules(results: Result[]) {
  return Object.groupBy(
    modules.map((module) => ({
      module,
      right: results.filter((result) => result.right && moduleOfRef(result.question.ref) === module.id).length,
    })),
    ({ right }) => (right === 0 ? 'learn' : right < DIAGNOSTIC_PER_MODULE ? 'check' : 'known'),
  );
}

export function Diagnostic({ sections }: { sections: Record<string, string> }) {
  const t = useTranslations('practice');
  const locale = useLocale();
  const bank = useBank(moduleIds);
  const title = t('diagnosticTitle');

  if (!bank.questions) return <BankStatus title={title} failed={bank.failed} retry={bank.retry} />;

  return (
    <QuizRunner
      quizId="diagnostic"
      title={title}
      lead={t('diagnosticLead', { count: modules.length * DIAGNOSTIC_PER_MODULE, each: DIAGNOSTIC_PER_MODULE })}
      questions={bank.questions}
      pick={pickDiagnostic}
      explain={false}
      unknown
    >
      {(finished) => {
        const grouped = groupModules(finished.results);
        return (
          <PracticeResults
            {...finished}
            about={{ kind: 'diagnostic' }}
            title={title}
            sections={sections}
            actions={
              <>
                <Link href="/dashboard" className="btn-primary">
                  {t('toDashboard')}
                </Link>
                <button type="button" className="btn-quiet" onClick={finished.onAgain}>
                  {t('again')}
                </button>
              </>
            }
          >
            <p className="mt-4 text-lg text-muted">{t('diagnosticNote', { each: DIAGNOSTIC_PER_MODULE })}</p>
            {groups.map(
              (group) =>
                grouped[group] && (
                  <section key={group}>
                    <h2 className="mt-10 text-2xl font-semibold">{t(`groups.${group}.title`)}</h2>
                    <p className="mt-2 text-muted">{t(`groups.${group}.lead`)}</p>
                    <ul className="mt-3 flex flex-col">
                      {grouped[group].map(({ module }) => (
                        <li key={module.id} className="flex gap-3">
                          <span className="py-1 text-muted tabular-nums">{module.id}</span>
                          <Link
                            href={group === 'known' ? quizHref(module.id) : lessonHref(module.lessons[0]!.id)}
                            className="link py-1"
                          >
                            {module.title[locale]}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </section>
                ),
            )}
          </PracticeResults>
        );
      }}
    </QuizRunner>
  );
}
