'use client';

import { useLocale } from 'next-intl';
import { useState } from 'react';
import type { Locale } from '@/i18n/routing';
import {
  ACTIONS,
  alertPrivileges,
  alertSql,
  COMPUTE,
  TRIGGERS,
  type Action,
  type Compute,
  type Trigger,
} from '@/lib/alertBuilder';
import { Panel, Select } from './Panel';

type Texts = {
  title: string;
  trigger: string;
  triggers: Record<Trigger, string>;
  compute: string;
  computes: Record<Compute, string>;
  action: string;
  actions: Record<Action, string>;
  needs: string;
  usage: string;
  notes: Record<Trigger | Compute | Action, string>;
};

const texts: Record<Locale, Texts> = {
  en: {
    title: 'Build an alert',
    trigger: 'When to check?',
    triggers: { schedule: 'Every 30 minutes', newData: 'When new rows appear' },
    compute: 'On what compute?',
    computes: { warehouse: 'Warehouse etl_wh', serverless: 'Serverless' },
    action: 'What to do?',
    actions: { email: 'Send an email', slack: 'Write to Slack', table: 'Add a row to a table' },
    needs: 'The owner of the alert needs:',
    usage: 'And also USAGE on the database and the schema.',
    notes: {
      schedule: 'The check runs every 30 minutes, even if there are no new orders.',
      newData: 'There is no SCHEDULE. Only new rows are checked, so the condition has no time filter.',
      warehouse: 'Each run starts the warehouse if it’s asleep, and that is billed for at least a minute.',
      serverless: 'There is no WAREHOUSE. Snowflake chooses the compute itself.',
      email: 'Anna must be a user of this account and have a verified address.',
      slack: 'The integration has TYPE = WEBHOOK, and the key from the Slack address is kept in a SECRET.',
      table: 'No integration is needed: nothing leaves Snowflake.',
    },
  },
  ru: {
    title: 'Соберите alert',
    trigger: 'Когда проверять?',
    triggers: { schedule: 'Каждые 30 минут', newData: 'Когда появятся новые строки' },
    compute: 'На чём выполнять?',
    computes: { warehouse: 'Warehouse etl_wh', serverless: 'Serverless' },
    action: 'Что сделать?',
    actions: { email: 'Отправить письмо', slack: 'Написать в Slack', table: 'Добавить строку в таблицу' },
    needs: 'Владельцу alert нужны права:',
    usage: 'А также USAGE на базу и схему.',
    notes: {
      schedule: 'Проверка идёт каждые 30 минут, даже если новых заказов нет.',
      newData: 'SCHEDULE нет. Проверяются только новые строки, поэтому в условии нет фильтра по времени.',
      warehouse: 'Каждый запуск будит warehouse, если он спит, а это оплата минимум за минуту.',
      serverless: 'WAREHOUSE нет. Ресурсы Snowflake подбирает сам.',
      email: 'Anna должна быть пользователем этого аккаунта с подтверждённым адресом.',
      slack: 'У интеграции TYPE = WEBHOOK, а ключ из адреса Slack хранится в SECRET.',
      table: 'Интеграция не нужна: из Snowflake ничего не уходит.',
    },
  },
  hy: {
    title: 'Հավաքիր alert',
    trigger: 'Ե՞րբ ստուգել',
    triggers: { schedule: 'Ամեն 30 րոպեն մեկ', newData: 'Երբ նոր տողեր գան' },
    compute: 'Ինչի՞ վրա աշխատի',
    computes: { warehouse: 'Warehouse etl_wh', serverless: 'Serverless' },
    action: 'Ի՞նչ անել',
    actions: { email: 'Նամակ ուղարկել', slack: 'Գրել Slack-ում', table: 'Տող ավելացնել աղյուսակում' },
    needs: 'Alert-ի տիրոջը պետք են՝',
    usage: 'Եվ նաև USAGE բազայի ու schema-ի վրա։',
    notes: {
      schedule: 'Ստուգումն աշխատում է 30 րոպեն մեկ, նույնիսկ եթե նոր պատվեր չկա։',
      newData: 'SCHEDULE չկա։ Ստուգվում են միայն նոր տողերը, դրա համար պայմանում ժամանակի ֆիլտր չկա։',
      warehouse: 'Ամեն անգամ քնած warehouse-ն արթնանում է, և վճարում ես առնվազն մեկ րոպեի համար։',
      serverless: 'WAREHOUSE չկա։ Ռեսուրսները Snowflake-ն ինքն է ընտրում։',
      email: 'Anna-ն պետք է լինի այս account-ի օգտատեր և հաստատած հասցե ունենա։',
      slack: 'Integration-ն ունի TYPE = WEBHOOK, իսկ Slack-ի հասցեի բանալին պահվում է SECRET-ում։',
      table: 'Integration պետք չէ. Snowflake-ից դուրս ոչինչ չի գնում։',
    },
  },
};

export function AlertBuilder() {
  const t = texts[useLocale()];
  const [trigger, setTrigger] = useState<Trigger>('schedule');
  const [compute, setCompute] = useState<Compute>('warehouse');
  const [action, setAction] = useState<Action>('email');
  const spec = { trigger, compute, action };

  return (
    <Panel title={t.title}>
      <div className="grid gap-5 sm:grid-cols-2">
        <Select
          label={t.trigger}
          value={trigger}
          options={TRIGGERS.map((value) => ({ value, label: t.triggers[value] }))}
          onChange={setTrigger}
        />
        <Select
          label={t.compute}
          value={compute}
          options={COMPUTE.map((value) => ({ value, label: t.computes[value] }))}
          onChange={setCompute}
        />
        <div className="sm:col-span-2">
          <Select
            label={t.action}
            value={action}
            options={ACTIONS.map((value) => ({ value, label: t.actions[value] }))}
            onChange={setAction}
          />
        </div>
      </div>
      <div aria-live="polite" className="mt-5 border-t border-line pt-5">
        <pre className="code">
          <code>{alertSql(spec)}</code>
        </pre>
        <ul className="mt-4 flex flex-col gap-2">
          {[trigger, compute, action].map((key) => (
            <li key={key}>{t.notes[key]}</li>
          ))}
        </ul>
        <p className="mt-5 text-sm font-medium">{t.needs}</p>
        <ul className="mt-2 flex flex-col gap-1.5 text-sm">
          {alertPrivileges(spec).map((privilege) => (
            <li key={privilege}>
              <code>{privilege}</code>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-sm text-muted">{t.usage}</p>
      </div>
    </Panel>
  );
}
