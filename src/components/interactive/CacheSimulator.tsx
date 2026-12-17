'use client';

import { useLocale } from 'next-intl';
import { useState } from 'react';
import type { Locale } from '@/i18n/routing';
import {
  answerFrom,
  EVENTS,
  FIRST_QUERY,
  NEXT_QUERY,
  REPEATS,
  type Blocker,
  type Event,
  type Repeat,
  type Source,
} from '@/lib/cacheSimulator';
import { Panel, Select } from './Panel';

type Texts = {
  title: string;
  first: string;
  next: string;
  repeats: Record<Repeat, string>;
  since: string;
  events: Record<Event, string>;
  sources: Record<Source, { name: string; why: string }>;
  needs: string;
  yes: string;
  no: string;
  blocked: string;
  blockers: Record<Blocker, string>;
};

const texts: Record<Locale, Texts> = {
  en: {
    title: 'Cache simulator',
    first: 'This ran in the morning on bi_wh',
    next: 'The next query',
    repeats: {
      same: 'Exactly the same',
      case: 'In lowercase',
      other: 'Another calculation',
      random: 'With RANDOM()',
      count: 'COUNT(*)',
    },
    since: 'What is different now?',
    events: {
      user: 'It’s run by another user with the same role',
      changed: 'New rows were loaded into the table',
      suspended: 'bi_wh was suspended and resumes now',
      warehouse: 'It runs on another warehouse that has just started',
      late: 'More than 24 hours have passed',
      disabled: 'USE_CACHED_RESULT = FALSE',
    },
    sources: {
      result: { name: 'Result cache', why: 'The finished answer is returned at once.' },
      metadata: { name: 'Metadata', why: 'The number of rows is always known and current, whatever happened to the table and the warehouse.' },
      disk: { name: 'Warehouse cache', why: 'The answer is calculated again, but the data is already on the disks of bi_wh.' },
      mixed: { name: 'Warehouse cache and storage', why: 'Old data is on the disks of bi_wh, and the new rows are read from storage.' },
      storage: { name: 'Storage', why: 'The warehouse has nothing on its disks yet, so it reads everything from storage.' },
    },
    needs: 'Is a warehouse needed?',
    yes: 'Yes',
    no: 'No',
    blocked: 'Why not the saved result:',
    blockers: {
      text: 'the text of the query is different',
      random: 'RANDOM() gives a new answer each time',
      changed: 'the data of the table has changed',
      late: 'the result has been deleted after 24 hours',
      disabled: 'reuse is turned off in the session',
    },
  },
  ru: {
    title: 'Симулятор кэша',
    first: 'Утром на bi_wh выполнили это',
    next: 'Следующий запрос',
    repeats: {
      same: 'Точно такой же',
      case: 'Строчными буквами',
      other: 'Другое вычисление',
      random: 'С функцией RANDOM()',
      count: 'COUNT(*)',
    },
    since: 'Что теперь иначе?',
    events: {
      user: 'Его выполняет другой пользователь с той же ролью',
      changed: 'В таблицу загрузили новые строки',
      suspended: 'bi_wh останавливался и сейчас запускается',
      warehouse: 'Он идёт на другом, только что запущенном warehouse',
      late: 'Прошло больше 24 часов',
      disabled: 'USE_CACHED_RESULT = FALSE',
    },
    sources: {
      result: { name: 'Кэш результатов', why: 'Готовый ответ возвращается сразу.' },
      metadata: { name: 'Метаданные', why: 'Число строк всегда известно и актуально, что бы ни случилось с таблицей и warehouse.' },
      disk: { name: 'Кэш warehouse', why: 'Ответ считается заново, но данные уже лежат на дисках bi_wh.' },
      mixed: { name: 'Кэш warehouse и хранилище', why: 'Старые данные есть на дисках bi_wh, а новые строки читаются из хранилища.' },
      storage: { name: 'Хранилище', why: 'На дисках warehouse пока ничего нет, и он читает всё из хранилища.' },
    },
    needs: 'Нужен ли warehouse?',
    yes: 'Да',
    no: 'Нет',
    blocked: 'Почему не сохранённый результат:',
    blockers: {
      text: 'текст запроса другой',
      random: 'RANDOM() каждый раз даёт новый ответ',
      changed: 'данные таблицы изменились',
      late: 'результат удалён через 24 часа',
      disabled: 'повторное использование выключено в сессии',
    },
  },
  hy: {
    title: 'Cache-ի սիմուլյատոր',
    first: 'Առավոտյան bi_wh-ում կատարվել է սա',
    next: 'Հաջորդ հարցումը',
    repeats: {
      same: 'Ճիշտ նույնը',
      case: 'Փոքրատառերով',
      other: 'Ուրիշ հաշվարկ',
      random: 'RANDOM()-ով',
      count: 'COUNT(*)',
    },
    since: 'Ի՞նչն է հիմա տարբեր',
    events: {
      user: 'Կատարում է նույն դերով ուրիշ օգտատեր',
      changed: 'Աղյուսակում նոր տողեր են բեռնվել',
      suspended: 'bi_wh-ը կանգնել էր և հիմա մեկնարկում է',
      warehouse: 'Աշխատում է ուրիշ, նոր միացած warehouse-ում',
      late: 'Անցել է 24 ժամից ավելի',
      disabled: 'USE_CACHED_RESULT = FALSE',
    },
    sources: {
      result: { name: 'Արդյունքների cache', why: 'Պատրաստի պատասխանը վերադարձվում է միանգամից։' },
      metadata: { name: 'Metadata', why: 'Տողերի թիվը միշտ հայտնի է և թարմ, ինչ էլ պատահած լինի աղյուսակի ու warehouse-ի հետ։' },
      disk: { name: 'Warehouse-ի cache', why: 'Պատասխանը նորից է հաշվվում, բայց տվյալներն արդեն bi_wh-ի սկավառակների վրա են։' },
      mixed: { name: 'Warehouse-ի cache և պահոց', why: 'Հին տվյալները bi_wh-ի սկավառակների վրա են, իսկ նոր տողերը կարդացվում են պահոցից։' },
      storage: { name: 'Պահոց', why: 'Warehouse-ի սկավառակներին դեռ ոչինչ չկա, և այն ամեն ինչ կարդում է պահոցից։' },
    },
    needs: 'Warehouse պե՞տք է',
    yes: 'Այո',
    no: 'Ոչ',
    blocked: 'Ինչու ոչ պահված արդյունքը՝',
    blockers: {
      text: 'հարցման տեքստն ուրիշ է',
      random: 'RANDOM()-ն ամեն անգամ նոր պատասխան է տալիս',
      changed: 'աղյուսակի տվյալները փոխվել են',
      late: 'արդյունքը 24 ժամից ջնջվել է',
      disabled: 'session-ում վերաօգտագործումն անջատված է',
    },
  },
};

export function CacheSimulator() {
  const t = texts[useLocale()];
  const [repeat, setRepeat] = useState<Repeat>('same');
  const [events, setEvents] = useState<ReadonlySet<Event>>(new Set());
  const { source, blockers } = answerFrom(repeat, events);

  const toggle = (event: Event) => {
    const next = new Set(events);
    if (!next.delete(event)) next.add(event);
    setEvents(next);
  };

  return (
    <Panel title={t.title}>
      <p className="text-sm font-medium">{t.first}</p>
      <pre className="code mt-1.5">{FIRST_QUERY}</pre>
      <div className="mt-5 sm:max-w-sm">
        <Select
          label={t.next}
          value={repeat}
          options={REPEATS.map((value) => ({ value, label: t.repeats[value] }))}
          onChange={setRepeat}
        />
      </div>
      <pre className="code mt-3">{NEXT_QUERY[repeat]}</pre>
      <fieldset className="mt-5">
        <legend className="font-medium">{t.since}</legend>
        <div className="mt-1">
          {EVENTS.map((event) => (
            <label key={event} className="flex min-h-11 cursor-pointer items-start gap-3 py-2.5">
              <input
                type="checkbox"
                className="mt-1 size-4 shrink-0 accent-primary"
                checked={events.has(event)}
                onChange={() => toggle(event)}
              />
              <span className="min-w-0">{t.events[event]}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div aria-live="polite" data-source={source} className="mt-5 border-t border-line pt-5">
        <div className="border-l-4 border-primary pl-4">
          <p className="text-lg font-semibold">{t.sources[source].name}</p>
          <p className="mt-1">{t.sources[source].why}</p>
          <p className="mt-2">
            {t.needs} <strong>{source === 'result' || source === 'metadata' ? t.no : t.yes}</strong>
          </p>
        </div>
        {blockers.length > 0 && (
          <div className="mt-5 border-l-4 border-line pl-4">
            <p>{t.blocked}</p>
            <ul className="mt-1 list-disc pl-5">
              {blockers.map((blocker) => (
                <li key={blocker}>{t.blockers[blocker]}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </Panel>
  );
}
