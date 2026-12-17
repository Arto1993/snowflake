'use client';

import { useTranslations } from 'next-intl';
import type { Question } from '@/lib/questions';
import { pickQuestions } from '@/lib/quiz';
import type { Section } from '@/lib/sections';
import { QUIZ_LENGTH } from './length';
import { QuizRunner } from './QuizRunner';
import { Results } from './Results';

export type QuizLesson = { id: string; title: string; sections: Section[] };

type Props = {
  moduleId: string;
  moduleTitle: string;
  questions: Question[];
  lessons: QuizLesson[];
};

/** The quiz of one module. */
export function Quiz({ moduleId, moduleTitle, questions, lessons }: Props) {
  const t = useTranslations('quiz');
  const title = t('title', { module: moduleTitle });

  return (
    <QuizRunner
      quizId={moduleId}
      title={title}
      lead={t('lead', { count: QUIZ_LENGTH })}
      questions={questions}
      pick={(all, history) => pickQuestions(all, QUIZ_LENGTH, history)}
    >
      {(finished) => <Results moduleId={moduleId} title={title} lessons={lessons} {...finished} />}
    </QuizRunner>
  );
}
