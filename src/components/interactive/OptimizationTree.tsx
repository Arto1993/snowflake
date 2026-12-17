'use client';

import { useLocale } from 'next-intl';
import { useState } from 'react';
import type { Locale } from '@/i18n/routing';
import { follow, TREE, type Answer, type Answers, type Question, type Tool } from '@/lib/optimizationChoice';
import { Panel } from './Panel';

type Texts = {
  title: string;
  questions: { [Q in Question]: { ask: string; answers: Record<keyof (typeof TREE)[Q], string> } };
  tools: Record<Tool, { name: string; why: string }>;
};

const texts: Record<Locale, Texts> = {
  en: {
    title: 'From the symptom to the tool',
    questions: {
      symptom: {
        ask: 'What do you see in the profile and in the history?',
        answers: { waits: 'The query waits in the queue', spills: 'Data is spilled to disk', reads: 'Too much is read or calculated' },
      },
      search_for: {
        ask: 'What kind of query is it?',
        answers: {
          few: 'It looks for a few rows by an exact value',
          range: 'It takes a range, and so do many others',
          repeated: 'The same calculation is repeated often',
          rare: 'It’s rare and much larger than the rest',
        },
      },
      big: { ask: 'Is the table several terabytes, and are its rows out of order?', answers: { yes: 'Yes', no: 'No' } },
      tables: { ask: 'How many tables does the calculation read?', answers: { one: 'One', several: 'Several' } },
    },
    tools: {
      clusters: { name: 'More clusters or another warehouse', why: 'The query itself is fine. There are too many at once.' },
      size: { name: 'Larger warehouse or smaller parts', why: 'There isn’t enough memory. First check that a join doesn’t multiply the rows.' },
      search: { name: 'Search Optimization', why: 'It remembers which partitions contain each value. The column needs many different values. Enterprise.' },
      key: { name: 'Clustering key', why: 'Similar rows will be stored together, and all the range queries will read less. Any edition.' },
      view: { name: 'Materialized view', why: 'The result is stored and updated automatically. It pays off if the table changes rarely. Enterprise.' },
      dynamic: { name: 'Dynamic table', why: 'A materialized view can’t contain joins. A dynamic table can, but its data may lag a little.' },
      acceleration: { name: 'Query Acceleration', why: 'Additional servers take a part of the large scan, and the warehouse stays the same size. Enterprise.' },
      nothing: { name: 'First, the query itself', why: 'A key will change little here. Check the filter, the columns and the joins, lesson 4.4.4.' },
    },
  },
  ru: {
    title: 'От симптома к инструменту',
    questions: {
      symptom: {
        ask: 'Что вы видите в профиле и в истории?',
        answers: { waits: 'Запрос ждёт в очереди', spills: 'Данные уходят на диск (spilling)', reads: 'Слишком много читается или считается' },
      },
      search_for: {
        ask: 'Что это за запрос?',
        answers: {
          few: 'Ищет несколько строк по точному значению',
          range: 'Берёт диапазон, как и многие другие',
          repeated: 'Одно и то же вычисление повторяется часто',
          rare: 'Редкий и намного больше остальных',
        },
      },
      big: { ask: 'В таблице несколько терабайт, и строки в ней перемешаны?', answers: { yes: 'Да', no: 'Нет' } },
      tables: { ask: 'Сколько таблиц читает вычисление?', answers: { one: 'Одну', several: 'Несколько' } },
    },
    tools: {
      clusters: { name: 'Больше кластеров или другой warehouse', why: 'С самим запросом всё в порядке. Их слишком много одновременно.' },
      size: { name: 'Больший warehouse или меньшие порции', why: 'Не хватает памяти. Но сначала проверьте, не размножает ли join строки.' },
      search: { name: 'Search Optimization', why: 'Она помнит, в каких партициях есть каждое значение. В столбце должно быть много разных значений. Enterprise.' },
      key: { name: 'Clustering key', why: 'Похожие строки будут лежать рядом, и все запросы с диапазоном станут читать меньше. Любая редакция.' },
      view: { name: 'Materialized view', why: 'Результат хранится и обновляется автоматически. Выгодно, если таблица меняется редко. Enterprise.' },
      dynamic: { name: 'Dynamic table', why: 'В materialized view нельзя использовать joins. В dynamic table можно, но её данные могут немного отставать.' },
      acceleration: { name: 'Query Acceleration', why: 'Дополнительные серверы берут на себя часть большого чтения, а размер warehouse не меняется. Enterprise.' },
      nothing: { name: 'Сначала сам запрос', why: 'Ключ здесь мало что изменит. Проверьте фильтр, столбцы и joins, урок 4.4.4.' },
    },
  },
  hy: {
    title: 'Նշանից դեպի գործիք',
    questions: {
      symptom: {
        ask: 'Ի՞նչ ես տեսնում պրոֆիլում և պատմության մեջ',
        answers: { waits: 'Հարցումը սպասում է հերթում', spills: 'Տվյալները գնում են սկավառակ (spilling)', reads: 'Չափից շատ բան է կարդացվում կամ հաշվվում' },
      },
      search_for: {
        ask: 'Ինչպիսի՞ հարցում է',
        answers: {
          few: 'Մի քանի տող է փնտրում ճշգրիտ արժեքով',
          range: 'Միջակայք է վերցնում, ինչպես և շատ ուրիշներ',
          repeated: 'Նույն հաշվարկը հաճախ կրկնվում է',
          rare: 'Հազվադեպ է և մյուսներից շատ ավելի մեծ',
        },
      },
      big: { ask: 'Աղյուսակը մի քանի տերաբայթ է, և տողերը խա՞ռն են', answers: { yes: 'Այո', no: 'Ոչ' } },
      tables: { ask: 'Քանի՞ աղյուսակ է կարդում հաշվարկը', answers: { one: 'Մեկ', several: 'Մի քանի' } },
    },
    tools: {
      clusters: { name: 'Շատ կլաստեր կամ այլ warehouse', why: 'Ինքը հարցումը նորմալ է։ Պարզապես միաժամանակ չափից շատ են։' },
      size: { name: 'Ավելի մեծ warehouse կամ փոքր մասեր', why: 'Հիշողությունը չի հերիքում։ Բայց նախ ստուգիր՝ join-ը տողերը չի՞ բազմապատկում։' },
      search: { name: 'Search Optimization', why: 'Հիշում է, թե ամեն արժեքը որ partition-ներում կա։ Սյունակում պետք է շատ տարբեր արժեքներ լինեն։ Enterprise։' },
      key: { name: 'Clustering key', why: 'Նման տողերն իրար մոտ կպահվեն, և միջակայքով բոլոր հարցումները քիչ կկարդան։ Ցանկացած edition։' },
      view: { name: 'Materialized view', why: 'Արդյունքը պահվում և ինքն իրեն թարմացվում է։ Արդարացնում է, եթե աղյուսակը հազվադեպ է փոխվում։ Enterprise։' },
      dynamic: { name: 'Dynamic table', why: 'Materialized view-ում join չի կարող լինել։ Dynamic table-ում կարող է, բայց տվյալները կարող են մի քիչ ուշանալ։' },
      acceleration: { name: 'Query Acceleration', why: 'Լրացուցիչ սերվերներն իրենց վրա են վերցնում մեծ ընթերցման մի մասը, իսկ warehouse-ի չափը նույնն է մնում։ Enterprise։' },
      nothing: { name: 'Նախ հենց հարցումը', why: 'Key-ն այստեղ քիչ բան կփոխի։ Ստուգիր զտիչը, սյունակներն ու join-երը, 4.4.4 դաս։' },
    },
  },
};

export function OptimizationTree() {
  const t = texts[useLocale()];
  const [answers, setAnswers] = useState<Answers>({});
  const { asked, tool } = follow(answers);

  return (
    <Panel title={t.title}>
      <ol className="flex flex-col gap-6">
        {asked.map((question) => (
          <li key={question}>
            <fieldset>
              <legend className="font-medium">{t.questions[question].ask}</legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {Object.entries(t.questions[question].answers).map(([answer, label]) => (
                  <button
                    key={answer}
                    type="button"
                    aria-pressed={answers[question] === answer}
                    onClick={() => setAnswers({ ...answers, [question]: answer as Answer })}
                    className="btn border border-line bg-surface text-left hover:bg-tint aria-pressed:border-primary aria-pressed:bg-tint"
                  >
                    {label}
                  </button>
                ))}
              </div>
            </fieldset>
          </li>
        ))}
      </ol>
      <div aria-live="polite">
        {tool && (
          <div data-tool={tool} className="mt-6 border-l-4 border-primary pl-4">
            <p className="text-lg font-semibold">{t.tools[tool].name}</p>
            <p className="mt-1">{t.tools[tool].why}</p>
          </div>
        )}
      </div>
    </Panel>
  );
}
