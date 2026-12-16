'use client';

import { useLocale } from 'next-intl';
import { useState } from 'react';
import type { Locale } from '@/i18n/routing';
import {
  createStatement,
  findProblem,
  SIZES,
  type BuildProblem,
  type Kind,
  type Memory,
  type SizeSql,
} from '@/lib/warehouse';
import { Panel, Select } from './Panel';

type Texts = {
  title: string;
  kind: string;
  size: string;
  memory: string;
  accepted: string;
  rejected: string;
  problem: (problem: BuildProblem) => string;
};

const texts: Record<Locale, Texts> = {
  en: {
    title: 'Build a warehouse',
    kind: 'Type',
    size: 'Size',
    memory: 'Memory',
    accepted: 'This combination is valid.',
    rejected: 'This combination is not available.',
    problem: (p) =>
      p.code === 'gen2TooLarge'
        ? 'Gen2 goes up to 4X-Large.'
        : p.code === 'tooSmall'
          ? `${p.memory} needs at least ${p.limit}.`
          : `${p.memory} goes up to ${p.limit}.`,
  },
  ru: {
    title: 'Соберите warehouse',
    kind: 'Тип',
    size: 'Размер',
    memory: 'Память',
    accepted: 'Такое сочетание допустимо.',
    rejected: 'Такое сочетание недоступно.',
    problem: (p) =>
      p.code === 'gen2TooLarge'
        ? 'Gen2 доступен до размера 4X-Large.'
        : p.code === 'tooSmall'
          ? `Для ${p.memory} нужен размер не меньше ${p.limit}.`
          : `${p.memory} доступен до размера ${p.limit}.`,
  },
  hy: {
    title: 'Հավաքիր warehouse',
    kind: 'Տեսակ',
    size: 'Չափ',
    memory: 'Հիշողություն',
    accepted: 'Այս համադրությունը թույլատրելի է։',
    rejected: 'Այս համադրությունը հասանելի չէ։',
    problem: (p) =>
      p.code === 'gen2TooLarge'
        ? 'Gen2-ը հասանելի է մինչև 4X-Large չափը։'
        : p.code === 'tooSmall'
          ? `${p.memory}-ի համար պետք է առնվազն ${p.limit} չափ։`
          : `${p.memory}-ը հասանելի է մինչև ${p.limit} չափը։`,
  },
};

const kinds: { value: Kind; label: string }[] = [
  { value: 'gen1', label: 'Standard, Gen1' },
  { value: 'gen2', label: 'Standard, Gen2' },
  { value: 'snowpark', label: 'Snowpark-optimized' },
];

const memories: { value: Memory; label: string }[] = [
  { value: 'MEMORY_1X', label: 'MEMORY_1X' },
  { value: 'MEMORY_16X', label: 'MEMORY_16X' },
  { value: 'MEMORY_64X', label: 'MEMORY_64X' },
];

export function WarehouseBuilder() {
  const t = texts[useLocale()];
  const [kind, setKind] = useState<Kind>('snowpark');
  const [size, setSize] = useState<SizeSql>('SMALL');
  const [memory, setMemory] = useState<Memory>('MEMORY_16X');
  const problem = findProblem(kind, size, memory);

  return (
    <Panel title={t.title}>
      <div className="grid gap-5 sm:grid-cols-3">
        <Select label={t.kind} value={kind} options={kinds} onChange={setKind} />
        <Select
          label={t.size}
          value={size}
          options={SIZES.map(({ sql, label }) => ({ value: sql, label }))}
          onChange={setSize}
        />
        {kind === 'snowpark' && (
          <Select label={t.memory} value={memory} options={memories} onChange={setMemory} />
        )}
      </div>
      <div aria-live="polite" className="mt-6">
        {problem ? (
          <p className="border-l-4 border-level-weak pl-4">
            <strong>{t.rejected}</strong> {t.problem(problem)}
          </p>
        ) : (
          <p className="border-l-4 border-level-strong pl-4">{t.accepted}</p>
        )}
      </div>
      <pre className={`code mt-4 ${problem ? 'opacity-50' : ''}`}>
        <code>{createStatement(kind, size, memory)}</code>
      </pre>
    </Panel>
  );
}
