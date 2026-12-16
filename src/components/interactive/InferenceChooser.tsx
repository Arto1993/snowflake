'use client';

import { useLocale } from 'next-intl';
import { useState } from 'react';
import type { Locale } from '@/i18n/routing';
import { choose, CODE, INPUTS, type Input, type Obstacle, type Place } from '@/lib/inferenceChooser';
import { Panel, Select } from './Panel';

type Texts = {
  title: string;
  input: string;
  inputs: Record<Input, string>;
  obstacles: Record<Obstacle, string>;
  places: Record<Place, string>;
  why: Record<Place, string>;
  pay: Record<Place, string>;
};

const texts: Record<Locale, Texts> = {
  en: {
    title: 'Where should the model run?',
    input: 'What comes to the model?',
    inputs: { table: 'Rows of a table', request: 'Requests from an app', files: 'Photos on a stage' },
    obstacles: { gpu: 'The model needs a GPU', large: 'The model is larger than 15 GB' },
    places: {
      warehouse: 'On a warehouse',
      serviceSql: 'In a container, called from SQL',
      serviceRest: 'In a container, called through REST',
      job: 'In a job on a compute pool',
    },
    why: {
      warehouse: 'The model is called like an ordinary function in SQL. Nothing else has to be set up.',
      serviceSql: 'A warehouse can’t run this model. Deploy it as a service, and SQL will send the rows there.',
      serviceRest: 'The user is waiting for an answer, so the model has to be loaded and ready at all times.',
      job: 'The job reads the files, saves the predictions to a stage and stops by itself.',
    },
    pay: {
      warehouse: 'You pay for the warehouse while the query runs.',
      serviceSql: 'You pay for the compute pool and also for the warehouse that runs the query.',
      serviceRest: 'You pay for the compute pool while the service is running, even between requests.',
      job: 'You pay for the compute pool while the job runs.',
    },
  },
  ru: {
    title: 'Где запускать модель?',
    input: 'Что приходит в модель?',
    inputs: { table: 'Строки таблицы', request: 'Запросы из приложения', files: 'Фотографии в stage' },
    obstacles: { gpu: 'Модели нужен GPU', large: 'Модель больше 15 GB' },
    places: {
      warehouse: 'На warehouse',
      serviceSql: 'В контейнере, вызов из SQL',
      serviceRest: 'В контейнере, вызов через REST',
      job: 'В задании на compute pool',
    },
    why: {
      warehouse: 'Модель вызывается в SQL как обычная функция. Больше ничего настраивать не нужно.',
      serviceSql: 'Warehouse не может запустить такую модель. Разверните её как сервис, и SQL отправит строки туда.',
      serviceRest: 'Пользователь ждёт ответа, поэтому модель должна быть всегда загружена и готова.',
      job: 'Задание читает файлы, сохраняет прогнозы в stage и само останавливается.',
    },
    pay: {
      warehouse: 'Вы платите за warehouse, пока выполняется запрос.',
      serviceSql: 'Вы платите за compute pool и ещё за warehouse, который выполняет запрос.',
      serviceRest: 'Вы платите за compute pool, пока сервис работает, даже между запросами.',
      job: 'Вы платите за compute pool, пока выполняется задание.',
    },
  },
  hy: {
    title: 'Որտե՞ղ աշխատեցնել մոդելը',
    input: 'Ի՞նչ է գալիս մոդելին',
    inputs: { table: 'Աղյուսակի տողեր', request: 'Հավելվածի հարցումներ', files: 'Լուսանկարներ stage-ից' },
    obstacles: { gpu: 'Մոդելին GPU է պետք', large: 'Մոդելը 15 GB-ից մեծ է' },
    places: {
      warehouse: 'Warehouse-ի վրա',
      serviceSql: 'Կոնտեյներում, կանչը՝ SQL-ից',
      serviceRest: 'Կոնտեյներում, կանչը՝ REST-ով',
      job: 'Job-ում, compute pool-ի վրա',
    },
    why: {
      warehouse: 'Մոդելը SQL-ում կանչվում է սովորական ֆունկցիայի պես։ Ուրիշ ոչինչ կարգավորել պետք չէ։',
      serviceSql: 'Warehouse-ն այսպիսի մոդել աշխատեցնել չի կարող։ Տեղադրիր այն որպես service, և SQL-ը տողերն այնտեղ կուղարկի։',
      serviceRest: 'Օգտատերը սպասում է պատասխանի, դրա համար մոդելը պետք է միշտ բեռնված և պատրաստ լինի։',
      job: 'Job-ը կարդում է ֆայլերը, կանխատեսումները պահում է stage-ում և ինքն էլ կանգնում է։',
    },
    pay: {
      warehouse: 'Վճարում ես warehouse-ի համար, քանի դեռ հարցումն աշխատում է։',
      serviceSql: 'Վճարում ես compute pool-ի, նաև հարցումը կատարող warehouse-ի համար։',
      serviceRest: 'Վճարում ես compute pool-ի համար, քանի դեռ service-ն աշխատում է, նույնիսկ հարցումների արանքում։',
      job: 'Վճարում ես compute pool-ի համար, քանի դեռ job-ն աշխատում է։',
    },
  },
};

const OBSTACLES = ['gpu', 'large'] as const;

export function InferenceChooser() {
  const t = texts[useLocale()];
  const [input, setInput] = useState<Input>('table');
  const [obstacles, setObstacles] = useState<readonly Obstacle[]>([]);
  const place = choose(input, obstacles);

  return (
    <Panel title={t.title}>
      <div className="grid gap-5 sm:grid-cols-2">
        <Select
          label={t.input}
          value={input}
          options={INPUTS.map((value) => ({ value, label: t.inputs[value] }))}
          onChange={setInput}
        />
        <div>
          {OBSTACLES.map((obstacle) => (
            <label key={obstacle} className="flex min-h-11 cursor-pointer items-start gap-3 py-2.5">
              <input
                type="checkbox"
                className="mt-1 size-4 shrink-0 accent-primary"
                checked={obstacles.includes(obstacle)}
                onChange={(e) =>
                  setObstacles(e.target.checked ? [...obstacles, obstacle] : obstacles.filter((one) => one !== obstacle))
                }
              />
              {t.obstacles[obstacle]}
            </label>
          ))}
        </div>
      </div>
      <div aria-live="polite" className="mt-5 border-t border-line pt-5">
        <p className="text-xl font-semibold">{t.places[place]}</p>
        <p className="mt-2">{t.why[place]}</p>
        <p className="mt-2 text-muted">{t.pay[place]}</p>
        <pre className="code mt-4">
          <code>{CODE[place]}</code>
        </pre>
      </div>
    </Panel>
  );
}
