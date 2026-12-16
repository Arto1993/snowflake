'use client';

import { useLocale } from 'next-intl';
import { useState } from 'react';
import type { Locale } from '@/i18n/routing';
import { ACTIONS, allowed, children, reach, source, type Action, type Role } from '@/lib/roleTree';
import { Panel } from './Panel';

type Texts = {
  title: string;
  hint: string;
  connect: string;
  can: string;
  actions: Record<Action, string>;
  yes: string;
  no: string;
  from: string;
  own: string;
  inherits: string;
  alone: string;
  lost: string;
  grants: string;
};

const texts: Record<Locale, Texts> = {
  en: {
    title: 'Role tree: who sees what?',
    hint: 'Choose a role. The roles it inherits from are highlighted.',
    connect: 'accountant is granted to SYSADMIN',
    can: 'What can it do?',
    actions: {
      sales: 'Read the schema sales',
      finance: 'Read and change the schema finance',
      warehouse: 'Create a warehouse',
      user: 'Create a user',
      grant: 'Grant any privileges',
    },
    yes: 'Yes',
    no: 'No',
    from: 'from',
    own: 'its own privilege',
    inherits: 'Inherits from:',
    alone: 'It inherits from no one.',
    lost: 'The role accountant isn’t connected to the tree. So this administrator doesn’t see the schema finance.',
    grants: 'It can’t read the tables, but it can give itself any role.',
  },
  ru: {
    title: 'Дерево ролей: кто что видит?',
    hint: 'Выберите роль. Подсвечены роли, от которых она наследует права.',
    connect: 'accountant выдана роли SYSADMIN',
    can: 'Что она может?',
    actions: {
      sales: 'Читать схему sales',
      finance: 'Читать и менять схему finance',
      warehouse: 'Создать warehouse',
      user: 'Создать пользователя',
      grant: 'Выдать любые права',
    },
    yes: 'Да',
    no: 'Нет',
    from: 'от',
    own: 'собственное право',
    inherits: 'Наследует от:',
    alone: 'Она ни от кого не наследует.',
    lost: 'Роль accountant не подключена к дереву. Поэтому этот администратор не видит схему finance.',
    grants: 'Она не может читать таблицы, но может выдать себе любую роль.',
  },
  hy: {
    title: 'Դերերի ծառ. ո՞վ ինչ է տեսնում',
    hint: 'Ընտրիր դեր։ Կընդգծվեն այն դերերը, որոնցից այն ժառանգում է։',
    connect: 'accountant-ը տրված է SYSADMIN-ին',
    can: 'Ի՞նչ կարող է անել',
    actions: {
      sales: 'Կարդալ sales schema-ն',
      finance: 'Կարդալ և փոխել finance schema-ն',
      warehouse: 'Ստեղծել warehouse',
      user: 'Ստեղծել օգտատեր',
      grant: 'Տալ ցանկացած իրավունք',
    },
    yes: 'Այո',
    no: 'Ոչ',
    from: 'աղբյուրը՝',
    own: 'սեփական իրավունք',
    inherits: 'Ժառանգում է՝',
    alone: 'Ոչ մեկից չի ժառանգում։',
    lost: 'accountant դերը կապված չէ ծառին։ Դրա համար այս ադմինիստրատորը չի տեսնում finance schema-ն։',
    grants: 'Աղյուսակները կարդալ չի կարող, բայց կարող է իրեն տալ ցանկացած դեր։',
  },
};

export function RoleTree() {
  const locale = useLocale();
  const t = texts[locale];
  const [role, setRole] = useState<Role>('SYSADMIN');
  const [connected, setConnected] = useState(false);
  const reached = reach(role, connected);
  const can = allowed(role, connected);
  const inherited = reached.slice(1);

  function branch(one: Role) {
    const look = one === role ? 'border-primary bg-primary text-on-primary' : reached.includes(one) ? 'border-primary bg-tint' : 'border-line bg-surface';
    const below = children(one, connected);
    return (
      <li key={one}>
        <button
          type="button"
          aria-pressed={one === role}
          onClick={() => setRole(one)}
          className={`min-h-11 cursor-pointer rounded-sm border px-3 py-2 font-mono text-sm ${look}`}
        >
          {one}
        </button>
        {below.length > 0 && <ul className="mt-2 ml-3 flex flex-col gap-2 border-l border-line pl-4 sm:ml-4 sm:pl-5">{below.map(branch)}</ul>}
      </li>
    );
  }

  return (
    <Panel title={t.title}>
      <p>{t.hint}</p>
      <label className="mt-2 flex min-h-11 cursor-pointer items-start gap-3 py-2.5">
        <input
          type="checkbox"
          className="mt-1 size-4 shrink-0 accent-primary"
          checked={connected}
          onChange={(e) => setConnected(e.target.checked)}
        />
        {t.connect}
      </label>
      <div className="mt-3 grid gap-8 sm:grid-cols-2">
        <ul className="flex flex-col gap-4">
          {branch('ACCOUNTADMIN')}
          {!connected && branch('accountant')}
        </ul>
        <div aria-live="polite">
          <p className="font-semibold">
            <code>{role}</code>
          </p>
          <p className="mt-1 text-sm text-muted">{inherited.length ? `${t.inherits} ${inherited.join(', ')}` : t.alone}</p>
          <p className="mt-4 text-sm font-medium">{t.can}</p>
          <ul className="mt-2 flex flex-col gap-2">
            {ACTIONS.map((action) => (
              <li key={action} className={can.includes(action) ? '' : 'text-muted'}>
                {t.actions[action]}
                <span className="block text-sm">
                  <strong>{can.includes(action) ? t.yes : t.no}</strong>
                  {can.includes(action) && `, ${source(action) === role ? t.own : `${t.from} ${source(action)}`}`}
                </span>
              </li>
            ))}
          </ul>
          {!connected && (role === 'SYSADMIN' || role === 'ACCOUNTADMIN') && <p className="mt-4">{t.lost}</p>}
          {role === 'SECURITYADMIN' && <p className="mt-4">{t.grants}</p>}
        </div>
      </div>
    </Panel>
  );
}
