'use client';

import { useLocale } from 'next-intl';
import { useId, useState } from 'react';
import type { Locale } from '@/i18n/routing';
import {
  IMMEDIATE_AT,
  MAX_DEMAND,
  QUOTAS,
  simulate,
  SUSPEND_AT,
  type Outcome,
  type Setup,
} from '@/lib/monitorSimulator';
import { Panel, Select } from './Panel';

type Texts = {
  title: string;
  quota: string;
  suspend: string;
  immediate: string;
  none: string;
  demand: string;
  used: string;
  fired: string;
  waiting: string;
  fresh: string;
  running: string;
  pipe: string;
  runs: string;
  blocked: string;
  finishes: string;
  canceled: string;
  unseen: string;
  outcome: Record<Outcome, string>;
};

const texts: Record<Locale, Texts> = {
  en: {
    title: 'A month with a resource monitor',
    quota: 'Quota, credits',
    suspend: 'SUSPEND at',
    immediate: 'SUSPEND_IMMEDIATE at',
    none: 'Not set',
    demand: 'How much the warehouses want to use',
    used: 'Used:',
    fired: 'fired',
    waiting: 'waiting',
    fresh: 'New queries',
    running: 'A long query that is already running',
    pipe: 'Snowpipe',
    runs: 'run',
    blocked: 'don’t start',
    finishes: 'runs to the end and uses more credits',
    canceled: 'is canceled',
    unseen: 'works, the monitor doesn’t see it',
    outcome: {
      quiet: 'No threshold has been reached.',
      notified: 'Only notifications have been sent. The warehouses run as before.',
      overrun: 'The quota is used up, but nothing stops the warehouses: no action that suspends them has fired.',
      suspended: 'The warehouses accept no new queries until the next month, but queries already running finish, so a little more is spent. A higher quota would open them now.',
      stopped: 'The warehouses are stopped. In reality a little more may be used while they shut down.',
    },
  },
  ru: {
    title: 'Месяц с resource monitor',
    quota: 'Квота, credits',
    suspend: 'SUSPEND на',
    immediate: 'SUSPEND_IMMEDIATE на',
    none: 'Не задан',
    demand: 'Сколько хотят потратить warehouses',
    used: 'Потрачено:',
    fired: 'сработало',
    waiting: 'ждёт',
    fresh: 'Новые запросы',
    running: 'Длинный запрос, который уже идёт',
    pipe: 'Snowpipe',
    runs: 'выполняются',
    blocked: 'не запускаются',
    finishes: 'дойдёт до конца и потратит ещё credits',
    canceled: 'отменён',
    unseen: 'работает, monitor его не видит',
    outcome: {
      quiet: 'Ни один порог не достигнут.',
      notified: 'Отправлены только уведомления. Warehouses работают как раньше.',
      overrun: 'Квота исчерпана, но warehouses ничто не останавливает: ни одно останавливающее действие не сработало.',
      suspended: 'Warehouses не принимают новые запросы до следующего месяца, но уже запущенные запросы завершаются, поэтому тратится ещё немного. Если поднять квоту, они откроются сразу.',
      stopped: 'Warehouses остановлены. В жизни, пока они выключаются, может уйти ещё немного credits.',
    },
  },
  hy: {
    title: 'Մեկ ամիս resource monitor-ով',
    quota: 'Քվոտա, credit',
    suspend: 'SUSPEND',
    immediate: 'SUSPEND_IMMEDIATE',
    none: 'Դրված չէ',
    demand: 'Որքան են ուզում ծախսել warehouse-ները',
    used: 'Ծախսված է՝',
    fired: 'աշխատեց',
    waiting: 'սպասում է',
    fresh: 'Նոր հարցումները',
    running: 'Երկար հարցումը, որն արդեն ընթանում է',
    pipe: 'Snowpipe-ը',
    runs: 'կատարվում են',
    blocked: 'չեն սկսվում',
    finishes: 'կհասնի մինչև վերջ և էլի credit կծախսի',
    canceled: 'չեղարկվում է',
    unseen: 'աշխատում է, monitor-ն այն չի տեսնում',
    outcome: {
      quiet: 'Ոչ մի շեմի չի հասել։',
      notified: 'Միայն ծանուցումներ են գնացել։ Warehouse-ներն աշխատում են ինչպես առաջ։',
      overrun: 'Քվոտան սպառվել է, բայց warehouse-ները ոչինչ չի կանգնեցնում. կանգնեցնող ոչ մի գործողություն չի աշխատել։',
      suspended: 'Warehouse-ները նոր հարցում չեն ընդունում մինչև հաջորդ ամիս, բայց արդեն աշխատող հարցումներն ավարտվում են, ուստի մի քիչ էլ է ծախսվում։ Եթե քվոտան բարձրացնես, կբացվեն հենց հիմա։',
      stopped: 'Warehouse-ները կանգնած են։ Իրականում, մինչև անջատվեն, կարող է մի քիչ էլ ծախսվել։',
    },
  },
};

export function MonitorSimulator() {
  const t = texts[useLocale()];
  const slider = useId();
  const [demand, setDemand] = useState(60);
  const [setup, setSetup] = useState<Setup>({ quota: '100', suspend: '90', immediate: '100' });
  const { used, percent, triggers, outcome } = simulate(demand, setup);
  const closed = outcome === 'suspended' || outcome === 'stopped';
  const threshold = <T extends string>(values: readonly T[]) =>
    values.map((value) => ({ value, label: value === 'none' ? t.none : `${value}%` }));
  const states = [
    { name: t.fresh, text: closed ? t.blocked : t.runs, stopped: closed },
    {
      name: t.running,
      text: outcome === 'stopped' ? t.canceled : t.finishes,
      stopped: outcome === 'stopped',
    },
    { name: t.pipe, text: t.unseen, stopped: false },
  ];

  return (
    <Panel title={t.title}>
      <div className="grid gap-5 sm:grid-cols-3">
        <Select
          label={t.quota}
          value={setup.quota}
          options={QUOTAS.map((value) => ({ value, label: value }))}
          onChange={(quota) => setSetup({ ...setup, quota })}
        />
        <Select
          label={t.suspend}
          value={setup.suspend}
          options={threshold(SUSPEND_AT)}
          onChange={(suspend) => setSetup({ ...setup, suspend })}
        />
        <Select
          label={t.immediate}
          value={setup.immediate}
          options={threshold(IMMEDIATE_AT)}
          onChange={(immediate) => setSetup({ ...setup, immediate })}
        />
      </div>
      <div className="mt-5 mb-1.5 flex items-baseline justify-between gap-3 text-sm">
        <label htmlFor={slider} className="font-medium">
          {t.demand}
        </label>
        <span className="shrink-0 tabular-nums">{demand} credit</span>
      </div>
      <input
        id={slider}
        type="range"
        min={0}
        max={MAX_DEMAND}
        step={5}
        value={demand}
        aria-valuetext={`${demand} credit`}
        onChange={(e) => setDemand(Number(e.target.value))}
        className="h-11 w-full accent-primary"
      />
      <div aria-live="polite" className="mt-4 border-t border-line pt-5">
        <p>
          {t.used}{' '}
          <strong className="tabular-nums">
            {used} / {setup.quota} ({percent}%)
          </strong>
        </p>
        <ul className="mt-3 flex flex-col gap-1.5">
          {triggers.map(({ action, percent: at, fired }) => (
            <li
              key={`${action}${at}`}
              data-fired={fired}
              className={`border-l-4 pl-3 ${fired ? 'border-primary' : 'border-line text-muted'}`}
            >
              <span className="tabular-nums">{at}%</span> <code>{action}</code> {fired ? t.fired : t.waiting}
            </li>
          ))}
        </ul>
        <p className="mt-5">{t.outcome[outcome]}</p>
        <dl className="mt-4 grid gap-x-6 gap-y-3 sm:grid-cols-3">
          {states.map(({ name, text, stopped }) => (
            <div key={name}>
              <dt className="text-sm text-muted">{name}</dt>
              <dd className={stopped ? 'font-semibold' : undefined}>{text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Panel>
  );
}
