'use client';

import { useLocale } from 'next-intl';
import { useState } from 'react';
import type { Locale } from '@/i18n/routing';
import { choose, CHOICES, FRONTS, NAMES, NEEDS, SQL, type Data, type Front, type Need, type Service } from '@/lib/cortexChooser';
import { Panel, Select } from './Panel';

type Texts = {
  title: string;
  need: string;
  needs: Record<Need, string>;
  data: string;
  about: Record<Data, string>;
  front: string;
  fronts: Record<Front, string>;
  where: Record<Front, string>;
  why: Record<Service, string>;
};

const texts: Record<Locale, Texts> = {
  en: {
    title: 'Which Cortex service fits?',
    need: 'What do you need?',
    needs: {
      rows: 'A result for every row',
      find: 'A search box',
      ask: 'Answers to questions',
    },
    data: 'Where is the answer?',
    about: { text: 'In texts', tables: 'In tables', both: 'In both' },
    front: 'Where will people ask?',
    fronts: { ready: 'In a ready-made chat', own: 'In our own app' },
    where: {
      ready: 'You don’t have to write a chat: people will find the agent in Snowflake CoWork.',
      own: 'Your app calls the agent through REST.',
    },
    why: {
      functions: 'A model reads the text in each row, and the result is a new column. There is nothing to set up in advance.',
      ml: 'A language model isn’t needed here. Ordinary SQL will calculate it, and for a forecast there are ML Functions, lesson 1.6.3.',
      search: 'It finds passages by words and by meaning and refreshes the index itself.',
      where: 'To find exact values, an ordinary query is enough. It is faster and cheaper.',
      agentText: 'The search finds suitable passages, and the model answers on the basis of them. This is RAG.',
      agentTables: 'The question becomes SQL. First describe the business terms in a semantic view.',
      agentBoth: 'The agent itself decides when to calculate and when to search, and then combines the answers.',
    },
  },
  ru: {
    title: 'Какой сервис Cortex подойдёт?',
    need: 'Что вам нужно?',
    needs: {
      rows: 'Результат для каждой строки',
      find: 'Строка поиска',
      ask: 'Ответы на вопросы',
    },
    data: 'Где ответ?',
    about: { text: 'В текстах', tables: 'В таблицах', both: 'И там, и там' },
    front: 'Где люди будут спрашивать?',
    fronts: { ready: 'В готовом чате', own: 'В нашем приложении' },
    where: {
      ready: 'Писать чат не нужно: люди найдут агента в Snowflake CoWork.',
      own: 'Ваше приложение обращается к агенту через REST.',
    },
    why: {
      functions: 'Модель читает текст в каждой строке, а результат становится новым столбцом. Заранее ничего настраивать не нужно.',
      ml: 'Языковая модель здесь не нужна. Хватит обычного SQL, а для прогноза есть ML Functions, урок 1.6.3.',
      search: 'Находит фрагменты по словам и по смыслу и сам обновляет индекс.',
      where: 'Чтобы найти точное значение, хватит обычного запроса. Это быстрее и дешевле.',
      agentText: 'Поиск находит подходящие фрагменты, и модель отвечает на их основе. Это и есть RAG.',
      agentTables: 'Вопрос превращается в SQL. Сначала опишите бизнес-понятия в semantic view.',
      agentBoth: 'Агент сам решает, когда считать, а когда искать, и потом объединяет ответы.',
    },
  },
  hy: {
    title: 'Cortex-ի ո՞ր ծառայությունն է հարմար',
    need: 'Ի՞նչ է պետք',
    needs: {
      rows: 'Արդյունք՝ ամեն տողի համար',
      find: 'Որոնման դաշտ',
      ask: 'Հարցերի պատասխաններ',
    },
    data: 'Որտե՞ղ է պատասխանը',
    about: { text: 'Տեքստերում', tables: 'Աղյուսակներում', both: 'Երկուսում էլ' },
    front: 'Որտե՞ղ են հարցնելու',
    fronts: { ready: 'Պատրաստի chat-ում', own: 'Մեր հավելվածում' },
    where: {
      ready: 'Chat գրել պետք չէ. մարդիկ agent-ը կգտնեն Snowflake CoWork-ում։',
      own: 'Քո հավելվածն agent-ին դիմում է REST-ով։',
    },
    why: {
      functions: 'Մոդելը կարդում է ամեն տողի տեքստը, և արդյունքը դառնում է նոր սյունակ։ Նախապես ոչինչ կարգավորել պետք չէ։',
      ml: 'Լեզվական մոդել այստեղ պետք չէ։ Սովորական SQL-ը կհաշվի, իսկ կանխատեսման համար կան ML Functions-ը, դաս 1.6.3։',
      search: 'Հատվածները գտնում է և՛ բառերով, և՛ իմաստով, իսկ index-ը թարմացնում է ինքը։',
      where: 'Ճշգրիտ արժեք գտնելու համար սովորական հարցումը բավական է։ Այն ավելի արագ է և էժան։',
      agentText: 'Որոնումը գտնում է հարմար հատվածները, և մոդելը պատասխանում է դրանց հիման վրա։ Սա հենց RAG-ն է։',
      agentTables: 'Հարցը դառնում է SQL։ Նախ բիզնեսի հասկացությունները նկարագրիր semantic view-ում։',
      agentBoth: 'Agent-ն ինքն է որոշում՝ երբ հաշվել, երբ որոնել, հետո միավորում է պատասխանները։',
    },
  },
};

export function CortexChooser() {
  const t = texts[useLocale()];
  const [need, setNeed] = useState<Need>('rows');
  const [data, setData] = useState<Data>('text');
  const [front, setFront] = useState<Front>('ready');
  const options: readonly Data[] = CHOICES[need];
  const service = choose(need, data);

  function changeNeed(next: Need) {
    setNeed(next);
    const allowed: readonly Data[] = CHOICES[next];
    if (!allowed.includes(data)) setData(CHOICES[next][0]);
  }

  return (
    <Panel title={t.title}>
      <div className="grid gap-5 sm:grid-cols-2">
        <Select
          label={t.need}
          value={need}
          options={NEEDS.map((value) => ({ value, label: t.needs[value] }))}
          onChange={changeNeed}
        />
        <Select
          label={t.data}
          value={data}
          options={options.map((value) => ({ value, label: t.about[value] }))}
          onChange={setData}
        />
        {need === 'ask' && (
          <Select
            label={t.front}
            value={front}
            options={FRONTS.map((value) => ({ value, label: t.fronts[value] }))}
            onChange={setFront}
          />
        )}
      </div>
      <div aria-live="polite" className="mt-5 border-t border-line pt-5">
        <p className="text-xl font-semibold">{NAMES[service]}</p>
        <p className="mt-2">{t.why[service]}</p>
        {need === 'ask' && <p className="mt-2">{t.where[front]}</p>}
        <pre className="code mt-4">
          <code>{SQL[service]}</code>
        </pre>
      </div>
    </Panel>
  );
}
