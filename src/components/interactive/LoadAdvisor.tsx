'use client';

import { useLocale } from 'next-intl';
import { useId, useState } from 'react';
import type { Locale } from '@/i18n/routing';
import { formatNumber } from '@/lib/format';
import { adviseLoad, type Advice, type Load } from '@/lib/loadAdvice';
import { Panel } from './Panel';

type Switch = 'provisioning' | 'blocked' | 'slow';
type Texts = {
  title: string;
  running: string;
  queued: string;
  switches: Record<Switch, string>;
  load: string;
  advice: Record<Advice, string>;
};

const texts: Record<Locale, Texts> = {
  en: {
    title: 'What does the load chart say?',
    running: 'Running, on average',
    queued: 'Queued, on average',
    switches: {
      slow: 'Users say that queries run slowly',
      provisioning: 'Queued (Provisioning) is visible after each start',
      blocked: 'Blocked is visible',
    },
    load: 'Total load of these two:',
    advice: {
      queued:
        'The warehouse is overloaded. If the queries are alike, add clusters. If they are very different, move the heavy ones to another warehouse.',
      blocked:
        'These queries wait for a lock, not for the warehouse. Find the long transaction that changes the same table. Size and clusters won’t help.',
      provisioning:
        'The warehouse is starting. If this happens all the time, it falls asleep too often: increase AUTO_SUSPEND.',
      resize:
        'The load is low, and the queries are still slow. So they lack resources, not a free place. Look at the profile, then try a larger size.',
      shrink:
        'On average, less than one query is running, and everyone is happy. You may be paying for idle time: check AUTO_SUSPEND and try a smaller size.',
      fine: 'There is no queue, and the warehouse isn’t idle. Nothing needs to be changed.',
    },
  },
  ru: {
    title: 'О чём говорит график нагрузки?',
    running: 'Running, в среднем',
    queued: 'Queued, в среднем',
    switches: {
      slow: 'Пользователи жалуются, что запросы медленные',
      provisioning: 'После каждого старта виден Queued (Provisioning)',
      blocked: 'Виден Blocked',
    },
    load: 'Общая нагрузка этих двух:',
    advice: {
      queued:
        'Warehouse перегружен. Если запросы похожи, добавьте кластеры. Если они очень разные, перенесите тяжёлые на другой warehouse.',
      blocked:
        'Эти запросы ждут блокировку, а не warehouse. Найдите долгую транзакцию, которая меняет ту же таблицу. Размер и кластеры не помогут.',
      provisioning:
        'Warehouse запускается. Если это происходит постоянно, он засыпает слишком часто: увеличьте AUTO_SUSPEND.',
      resize:
        'Нагрузка низкая, а запросы всё равно медленные. Значит, им не хватает ресурсов, а не свободного места. Посмотрите профиль, затем попробуйте больший размер.',
      shrink:
        'В среднем идёт меньше одного запроса, и все довольны. Возможно, вы платите за простой: проверьте AUTO_SUSPEND и попробуйте меньший размер.',
      fine: 'Очереди нет, и warehouse не простаивает. Менять ничего не нужно.',
    },
  },
  hy: {
    title: 'Ի՞նչ է ասում բեռի գրաֆիկը',
    running: 'Running, միջինը',
    queued: 'Queued, միջինը',
    switches: {
      slow: 'Օգտատերերն ասում են, որ հարցումները դանդաղ են',
      provisioning: 'Ամեն մեկնարկից հետո երևում է Queued (Provisioning)',
      blocked: 'Երևում է Blocked',
    },
    load: 'Այս երկուսի ընդհանուր բեռը՝',
    advice: {
      queued:
        'Warehouse-ը գերբեռնված է։ Եթե հարցումները նման են, ավելացրու կլաստերներ։ Եթե շատ տարբեր են, ծանրերը տար այլ warehouse։',
      blocked:
        'Այս հարցումները սպասում են կողպեքի, ոչ թե warehouse-ի։ Գտիր երկար տրանզակցիան, որը փոխում է նույն աղյուսակը։ Չափն ու կլաստերները չեն օգնի։',
      provisioning:
        'Warehouse-ը մեկնարկում է։ Եթե դա անընդհատ է լինում, այն չափից հաճախ է քնում. մեծացրու AUTO_SUSPEND-ը։',
      resize:
        'Բեռը ցածր է, բայց հարցումները դանդաղ են։ Ուրեմն պակասում են ռեսուրսները, ոչ թե ազատ տեղը։ Նայիր պրոֆիլը, հետո փորձիր ավելի մեծ չափ։',
      shrink:
        'Միջինը մեկից պակաս հարցում է աշխատում, և բոլորը գոհ են։ Գուցե վճարում ես պարապուրդի համար. ստուգիր AUTO_SUSPEND-ը և փորձիր ավելի փոքր չափ։',
      fine: 'Հերթ չկա, և warehouse-ը պարապ չէ։ Ոչինչ փոխել պետք չէ։',
    },
  },
};

const SWITCHES = ['slow', 'provisioning', 'blocked'] as const;
const MAX = { running: 8, queued: 4 };

export function LoadAdvisor() {
  const locale = useLocale();
  const t = texts[locale];
  const id = useId();
  const [load, setLoad] = useState<Load>({ running: 6, queued: 2, provisioning: false, blocked: false, slow: true });
  const total = load.running + load.queued;

  return (
    <Panel title={t.title}>
      <div className="grid gap-5 sm:grid-cols-2">
        {(['running', 'queued'] as const).map((key) => (
          <div key={key}>
            <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
              <label htmlFor={id + key} className="font-medium">
                {t[key]}
              </label>
              <span className="tabular-nums">{formatNumber(locale, load[key])}</span>
            </div>
            <input
              id={id + key}
              type="range"
              min={0}
              max={MAX[key]}
              step={0.5}
              value={load[key]}
              aria-valuetext={formatNumber(locale, load[key])}
              onChange={(e) => setLoad({ ...load, [key]: Number(e.target.value) })}
              className="h-11 w-full accent-primary"
            />
          </div>
        ))}
      </div>
      <div className="mt-2">
        {SWITCHES.map((key) => (
          <label key={key} className="flex min-h-11 cursor-pointer items-start gap-3 py-2.5">
            <input
              type="checkbox"
              className="mt-1 size-4 shrink-0 accent-primary"
              checked={load[key]}
              onChange={(e) => setLoad({ ...load, [key]: e.target.checked })}
            />
            {t.switches[key]}
          </label>
        ))}
      </div>
      <div className="mt-5 border-t border-line pt-5">
        <div className="flex h-5 overflow-hidden rounded-sm bg-line" aria-hidden>
          <div className="bg-primary" style={{ width: `${(load.running / 12) * 100}%` }} />
          <div className="bg-level-mid" style={{ width: `${(load.queued / 12) * 100}%` }} />
        </div>
        <p className="mt-2 text-sm text-muted">
          {t.load} <span className="tabular-nums">{formatNumber(locale, total)}</span>
        </p>
        <ul aria-live="polite" className="mt-4 flex flex-col gap-4">
          {adviseLoad(load).map((advice) => (
            <li key={advice} data-advice={advice} className="border-l-4 border-primary pl-4">
              {t.advice[advice]}
            </li>
          ))}
        </ul>
      </div>
    </Panel>
  );
}
