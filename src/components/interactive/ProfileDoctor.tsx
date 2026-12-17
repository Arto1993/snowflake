'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import type { Locale } from '@/i18n/routing';
import { formatNumber } from '@/lib/format';
import { CASES, findProblems, PROBLEMS, type Problem } from '@/lib/queryProfile';
import { Panel } from './Panel';
import { ProfileTree } from './ProfileTree';

type Texts = {
  title: string;
  query: string;
  ask: string;
  waited: string;
  ran: string;
  seconds: string;
  problems: Record<Problem, string>;
  /** Why this is the cause, and what to do. */
  why: Record<Problem, string>;
};

const texts: Record<Locale, Texts> = {
  en: {
    title: 'What’s wrong with the query?',
    query: 'Query',
    ask: 'Why is it slow?',
    waited: 'Waited in the queue',
    ran: 'Ran',
    seconds: 's',
    problems: {
      spilling: 'Spilling',
      pruning: 'Poor pruning',
      exploding: 'Exploding join',
      union: 'Extra UNION',
      queuing: 'Queue',
    },
    why: {
      spilling:
        'The numbering didn’t fit in memory, and 190 GB went to remote storage. Take a larger warehouse or process the events in parts.',
      pruning:
        'Almost all the partitions were read, and the filter kept less than 0.1% of the rows. The pattern starts with a wildcard, so nothing can be skipped. Add a filter by date, or use search optimization.',
      exploding:
        '3 million rows went into the join, and 3.1 billion came out. The day repeats on both sides. Add the visit’s key to the condition.',
      union:
        'The step above UnionAll looked for duplicates and removed none: 80 million rows in, 80 million out. The years don’t overlap, so UNION ALL is enough.',
      queuing:
        'The query ran for 2 seconds and waited for 48. There is nothing to fix in it. Add clusters or move some of the work to another warehouse.',
    },
  },
  ru: {
    title: 'Что не так с запросом?',
    query: 'Запрос',
    ask: 'Почему он медленный?',
    waited: 'Ждал в очереди',
    ran: 'Выполнялся',
    seconds: 'с',
    problems: {
      spilling: 'Spilling',
      pruning: 'Плохой pruning',
      exploding: 'Exploding join',
      union: 'Лишний UNION',
      queuing: 'Очередь',
    },
    why: {
      spilling:
        'Нумерация не поместилась в память, и 190 GB ушло в удалённое хранилище. Возьмите warehouse большего размера или обрабатывайте события по частям.',
      pruning:
        'Прочитаны почти все партиции, а фильтр оставил меньше 0,1% строк. Шаблон начинается с %, поэтому пропустить ничего нельзя. Добавьте фильтр по дате или используйте search optimization.',
      exploding:
        'В join вошло 3 миллиона строк, а вышло 3,1 миллиарда. День повторяется с обеих сторон. Добавьте в условие ключ визита.',
      union:
        'Шаг над UnionAll искал дубликаты и не убрал ни одного: вошло 80 миллионов строк, вышло 80 миллионов. Годы не пересекаются, поэтому хватит UNION ALL.',
      queuing:
        'Запрос выполнялся 2 секунды, а ждал 48. Чинить в нём нечего. Добавьте кластеры или перенесите часть работы на другой warehouse.',
    },
  },
  hy: {
    title: 'Ի՞նչն է սխալ հարցման մեջ',
    query: 'Հարցում',
    ask: 'Ինչո՞ւ է դանդաղ',
    waited: 'Սպասել է հերթում',
    ran: 'Կատարվել է',
    seconds: 'վրկ',
    problems: {
      spilling: 'Spilling',
      pruning: 'Վատ pruning',
      exploding: 'Exploding join',
      union: 'Ավելորդ UNION',
      queuing: 'Հերթ',
    },
    why: {
      spilling:
        'Համարակալումը չի տեղավորվել հիշողության մեջ, և 190 GB գնացել է հեռավոր պահոց։ Վերցրու ավելի մեծ warehouse կամ մշակիր իրադարձությունները մաս-մաս։',
      pruning:
        'Կարդացվել են գրեթե բոլոր partition-ները, իսկ զտիչը թողել է տողերի 0,1%-ից քիչը։ Ձևանմուշը սկսվում է %-ով, ուստի ոչինչ բաց թողնել չի լինում։ Ավելացրու ամսաթվի զտիչ կամ օգտագործիր search optimization։',
      exploding:
        'Join է մտել 3 միլիոն տող, իսկ դուրս է եկել 3,1 միլիարդ։ Օրը կրկնվում է երկու կողմում էլ։ Պայմանին ավելացրու այցի բանալին։',
      union:
        'UnionAll-ի վերևի քայլը կրկնություններ է փնտրել և ոչ մեկը չի հանել. մտել է 80 միլիոն տող, դուրս է եկել 80 միլիոն։ Տարիները չեն հատվում, ուստի UNION ALL-ը բավական է։',
      queuing:
        'Հարցումը կատարվել է 2 վայրկյան, իսկ սպասել է 48։ Դրա մեջ ուղղելու բան չկա։ Ավելացրու կլաստերներ կամ աշխատանքի մի մասը տար այլ warehouse։',
    },
  },
};

export function ProfileDoctor() {
  const locale = useLocale();
  const t = texts[locale];
  const common = useTranslations('lesson');
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, Problem>>({});
  const profile = CASES[index]!;
  const answer = answers[profile.id];
  const right = findProblems(profile)[0]!;
  const number = (value: number) => formatNumber(locale, value);
  const stats = [
    [t.waited, `${number(profile.queuedSeconds)} ${t.seconds}`],
    [t.ran, `${number(profile.seconds)} ${t.seconds}`],
    ['Partitions scanned / total', `${number(profile.scanned)} / ${number(profile.total)}`],
    ['Bytes spilled to local storage', `${profile.localGb} GB`],
    ['Bytes spilled to remote storage', `${profile.remoteGb} GB`],
  ];

  return (
    <Panel title={t.title}>
      <div className="flex flex-wrap gap-2">
        {CASES.map(({ id }, i) => (
          <button
            key={id}
            type="button"
            aria-pressed={i === index}
            onClick={() => setIndex(i)}
            className="btn border border-line bg-surface hover:bg-tint aria-pressed:border-primary aria-pressed:bg-tint"
          >
            {t.query} {i + 1}
          </button>
        ))}
      </div>
      <pre className="code mt-5">{profile.sql}</pre>
      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <ProfileTree operators={profile.operators} />
        <dl className="flex flex-col gap-2 text-sm">
          {stats.map(([name, value]) => (
            <div key={name} className="flex items-baseline justify-between gap-3 border-b border-line pb-2">
              <dt className="text-muted">{name}</dt>
              <dd className="shrink-0 font-semibold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <p className="mt-6 font-medium">{t.ask}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {PROBLEMS.map((problem) => (
          <button
            key={problem}
            type="button"
            aria-pressed={answer === problem}
            onClick={() => setAnswers({ ...answers, [profile.id]: problem })}
            className="btn border border-line bg-surface hover:bg-tint aria-pressed:border-primary aria-pressed:bg-tint"
          >
            {t.problems[problem]}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        {answer && (
          <p className="mt-4">
            <strong>{common(answer === right ? 'right' : 'wrong')}</strong>{' '}
            {answer === right ? t.why[right] : common('tryAgain')}
          </p>
        )}
      </div>
    </Panel>
  );
}
