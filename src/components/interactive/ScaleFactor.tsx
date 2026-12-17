'use client';

import { useLocale } from 'next-intl';
import { useState } from 'react';
import type { Locale } from '@/i18n/routing';
import { formatNumber } from '@/lib/format';
import { accelerationLimit, FACTORS, type Factor } from '@/lib/optimizationChoice';
import { SIZES, type SizeSql } from '@/lib/warehouse';
import { Panel, Select } from './Panel';

const texts: Record<
  Locale,
  { title: string; size: string; factor: string; standard: string; none: string; warehouse: string; extra: string; perHour: string; unlimited: string }
> = {
  en: {
    title: 'How much can Query Acceleration add?',
    size: 'Warehouse size',
    factor: 'Scale factor',
    standard: '8 (default)',
    none: '0 (no limit)',
    warehouse: 'The warehouse itself',
    extra: 'Query Acceleration, at most',
    perHour: 'credits per hour',
    unlimited: 'No limit',
  },
  ru: {
    title: 'Сколько может добавить Query Acceleration?',
    size: 'Размер warehouse',
    factor: 'Scale factor',
    standard: '8 (по умолчанию)',
    none: '0 (без лимита)',
    warehouse: 'Сам warehouse',
    extra: 'Query Acceleration, не больше',
    perHour: 'credits в час',
    unlimited: 'Без лимита',
  },
  hy: {
    title: 'Որքա՞ն կարող է ավելացնել Query Acceleration-ը',
    size: 'Warehouse-ի չափը',
    factor: 'Scale factor',
    standard: '8 (լռելյայն)',
    none: '0 (անսահման)',
    warehouse: 'Ինքը warehouse-ը',
    extra: 'Query Acceleration-ը՝ ամենաշատը',
    perHour: 'credit ժամում',
    unlimited: 'Անսահման',
  },
};

export function ScaleFactor() {
  const locale = useLocale();
  const t = texts[locale];
  const [size, setSize] = useState<SizeSql>('MEDIUM');
  const [factor, setFactor] = useState<Factor>(5);
  const limit = accelerationLimit(size, factor);
  const perHour = (credits: number) => `${formatNumber(locale, credits)} ${t.perHour}`;

  return (
    <Panel title={t.title}>
      <div className="grid gap-5 sm:grid-cols-2">
        <Select
          label={t.size}
          value={size}
          options={SIZES.slice(0, 6).map(({ sql, label }) => ({ value: sql, label }))}
          onChange={setSize}
        />
        <Select
          label={t.factor}
          value={String(factor)}
          options={FACTORS.map((value) => ({
            value: String(value),
            label: value === 8 ? t.standard : value === 0 ? t.none : String(value),
          }))}
          onChange={(value) => setFactor(Number(value) as Factor)}
        />
      </div>
      <dl aria-live="polite" className="mt-5 flex flex-wrap gap-x-10 gap-y-4 border-t border-line pt-5">
        <div>
          <dt className="text-sm text-muted">{t.warehouse}</dt>
          <dd className="text-xl font-semibold tabular-nums">{perHour(accelerationLimit(size, 1)!)}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted">{t.extra}</dt>
          <dd className="text-xl font-semibold tabular-nums">{limit === null ? t.unlimited : perHour(limit)}</dd>
        </div>
      </dl>
    </Panel>
  );
}
