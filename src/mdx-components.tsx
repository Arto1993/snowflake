import type { MDXComponents } from 'mdx/types';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { Check } from '@/components/interactive/Check';
import { ClusterTimeline } from '@/components/interactive/ClusterTimeline';
import { CreditCalculator } from '@/components/interactive/CreditCalculator';
import { EditionPicker } from '@/components/interactive/EditionPicker';
import { LayerMap } from '@/components/interactive/LayerMap';
import { Scenarios } from '@/components/interactive/Scenarios';
import { WarehouseBuilder } from '@/components/interactive/WarehouseBuilder';

/** `id` is what questions and review links point at, so keep it stable. */
function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-6">
      <h2 className="mt-12 text-2xl font-semibold">{title}</h2>
      {children}
    </section>
  );
}

function Goals({ children }: { children: ReactNode }) {
  const t = useTranslations('lesson');
  return (
    <section className="border-l-4 border-primary bg-tint px-5 py-4">
      <h2 className="font-semibold">{t('goals')}</h2>
      {children}
    </section>
  );
}

function Traps({ children }: { children: ReactNode }) {
  const t = useTranslations('lesson');
  return (
    <section>
      <h2 className="mt-12 text-2xl font-semibold">{t('traps')}</h2>
      {children}
    </section>
  );
}

function Checks({ children }: { children: ReactNode }) {
  const t = useTranslations('lesson');
  return (
    <section>
      <h2 className="mt-12 text-2xl font-semibold">{t('checks')}</h2>
      {children}
    </section>
  );
}

function Docs({ children }: { children: ReactNode }) {
  const t = useTranslations('lesson');
  return (
    <section>
      <h2 className="mt-12 text-lg font-semibold">{t('docs')}</h2>
      {children}
    </section>
  );
}

const components: MDXComponents = {
  Section,
  Goals,
  Traps,
  Checks,
  Docs,
  Check,
  Scenarios,
  CreditCalculator,
  ClusterTimeline,
  WarehouseBuilder,
  LayerMap,
  EditionPicker,
  // Wide tables scroll on their own instead of stretching the page.
  table: (props) => (
    <div className="my-5 overflow-x-auto">
      <table {...props} />
    </div>
  ),
  pre: (props) => <pre className="code" {...props} />,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
