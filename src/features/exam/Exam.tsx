'use client';

import { useLocale } from 'next-intl';
import { useEffect, useMemo } from 'react';
import { usePathname, useRouter } from '@/i18n/navigation';
import { finish, gradeExam, type ExamId } from '@/lib/exam';
import type { Question } from '@/lib/questions';
import { ExamResults } from './ExamResults';
import { ExamRoom } from './ExamRoom';
import { ExamStart } from './ExamStart';
import { useExamSession } from './useExamSession';

type Props = {
  exam: ExamId;
  questions: Question[];
  /** Titles of the lesson sections behind the questions, by `ref`. */
  sections: Record<string, string>;
};

export function Exam({ exam, questions, sections }: Props) {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const byId = useMemo(() => new Map(questions.map((question) => [question.id, question])), [questions]);
  const knownIds = useMemo(() => new Set(byId.keys()), [byId]);
  const { session, ready, uid, store } = useExamSession(exam, knownIds);
  const results = useMemo(() => (session?.finishedAt ? gradeExam(session, byId) : null), [session, byId]);

  // The exam stays in the language it was started in, wherever it is reopened from.
  const elsewhere = session && !session.finishedAt && session.locale !== locale ? session.locale : null;
  useEffect(() => {
    if (elsewhere) router.replace(pathname, { locale: elsewhere });
  }, [elsewhere, router, pathname]);

  if (!ready || elsewhere) return null;
  if (!session) return <ExamStart exam={exam} questions={questions} uid={uid} onStart={store} />;
  if (results) {
    return (
      <ExamResults
        exam={exam}
        session={session}
        results={results}
        sections={sections}
        onSaved={() => store({ ...session, saved: true })}
        onAgain={() => store(null)}
      />
    );
  }
  return (
    <ExamRoom
      exam={exam}
      session={session}
      byId={byId}
      onChange={store}
      onFinish={() => {
        store(finish(session, Date.now()));
        if (session.home !== locale) router.replace(pathname, { locale: session.home });
      }}
    />
  );
}
