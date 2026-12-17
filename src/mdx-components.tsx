import type { MDXComponents } from 'mdx/types';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { ChevronIcon } from '@/components/icons';
import { AlertBuilder } from '@/components/interactive/AlertBuilder';
import { AppPermissions } from '@/components/interactive/AppPermissions';
import { AuthChooser } from '@/components/interactive/AuthChooser';
import { Check } from '@/components/interactive/Check';
import { CloneStorage } from '@/components/interactive/CloneStorage';
import { CacheSimulator } from '@/components/interactive/CacheSimulator';
import { ClusterLab } from '@/components/interactive/ClusterLab';
import { ClusterTimeline } from '@/components/interactive/ClusterTimeline';
import { CortexChooser } from '@/components/interactive/CortexChooser';
import { CreditCalculator } from '@/components/interactive/CreditCalculator';
import { EditionPicker } from '@/components/interactive/EditionPicker';
import { FrameViewer } from '@/components/interactive/FrameViewer';
import { GrantChecklist } from '@/components/interactive/GrantChecklist';
import { HistoryFinder } from '@/components/interactive/HistoryFinder';
import { InferenceChooser } from '@/components/interactive/InferenceChooser';
import { KeyLife } from '@/components/interactive/KeyLife';
import { LagBuilder } from '@/components/interactive/LagBuilder';
import { LayerMap } from '@/components/interactive/LayerMap';
import { LazyFrame } from '@/components/interactive/LazyFrame';
import { ListingAdvisor } from '@/components/interactive/ListingAdvisor';
import { LoadAdvisor } from '@/components/interactive/LoadAdvisor';
import { LoadSimulator } from '@/components/interactive/LoadSimulator';
import { LocationChecker } from '@/components/interactive/LocationChecker';
import { MonitorSimulator } from '@/components/interactive/MonitorSimulator';
import { NameResolver } from '@/components/interactive/NameResolver';
import { NetworkGate } from '@/components/interactive/NetworkGate';
import { OptimizationTree } from '@/components/interactive/OptimizationTree';
import { ParameterPrecedence } from '@/components/interactive/ParameterPrecedence';
import { PathFinder } from '@/components/interactive/PathFinder';
import { ProfileDoctor } from '@/components/interactive/ProfileDoctor';
import { ProfileReader } from '@/components/interactive/ProfileReader';
import { PruningMap } from '@/components/interactive/PruningMap';
import { QueryAccess } from '@/components/interactive/QueryAccess';
import { RetentionTimeline } from '@/components/interactive/RetentionTimeline';
import { RightsSimulator } from '@/components/interactive/RightsSimulator';
import { RoleLens } from '@/components/interactive/RoleLens';
import { RoleTree } from '@/components/interactive/RoleTree';
import { ScaleFactor } from '@/components/interactive/ScaleFactor';
import { Scenarios } from '@/components/interactive/Scenarios';
import { SessionRoles } from '@/components/interactive/SessionRoles';
import { ShareSimulator } from '@/components/interactive/ShareSimulator';
import { ShareSteps } from '@/components/interactive/ShareSteps';
import { SnowCommand } from '@/components/interactive/SnowCommand';
import { StageBuilder } from '@/components/interactive/StageBuilder';
import { StreamPlayer } from '@/components/interactive/StreamPlayer';
import { TableChooser } from '@/components/interactive/TableChooser';
import { TagShield } from '@/components/interactive/TagShield';
import { UnloadBuilder } from '@/components/interactive/UnloadBuilder';
import { ViewExposure } from '@/components/interactive/ViewExposure';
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

/**
 * Something worth knowing that the exam doesn't ask: folded, and set apart by colour and a label,
 * so it never mixes with what has to be learned.
 */
function Beyond({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  const t = useTranslations('lesson');
  return (
    <details id={id} className="group my-6 max-w-[44rem] rounded-lg border border-dashed border-line bg-surface">
      <summary className="flex min-h-12 cursor-pointer list-none items-center gap-3 px-4 py-3 [&::-webkit-details-marker]:hidden">
        <span className="flex grow flex-col items-start gap-1.5 sm:flex-row sm:items-center sm:gap-3">
          <span className="rounded-full bg-tint px-2.5 py-0.5 text-xs font-semibold text-primary">{t('beyond')}</span>
          <span className="font-medium">{title}</span>
        </span>
        <ChevronIcon className="size-5 shrink-0 text-muted transition-transform group-open:rotate-90" />
      </summary>
      <div className="border-t border-dashed border-line px-4 pb-2 text-muted [&_strong]:text-ink">{children}</div>
    </details>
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
  Beyond,
  Goals,
  Traps,
  Checks,
  Docs,
  Check,
  Scenarios,
  CreditCalculator,
  ClusterTimeline,
  ViewExposure,
  WarehouseBuilder,
  LayerMap,
  EditionPicker,
  LoadSimulator,
  StageBuilder,
  TableChooser,
  UnloadBuilder,
  StreamPlayer,
  LagBuilder,
  LocationChecker,
  FrameViewer,
  PathFinder,
  RetentionTimeline,
  CloneStorage,
  ShareSteps,
  ShareSimulator,
  ListingAdvisor,
  AppPermissions,
  PruningMap,
  QueryAccess,
  SnowCommand,
  NameResolver,
  RightsSimulator,
  ParameterPrecedence,
  LazyFrame,
  CortexChooser,
  InferenceChooser,
  GrantChecklist,
  RoleTree,
  SessionRoles,
  AuthChooser,
  NetworkGate,
  RoleLens,
  TagShield,
  KeyLife,
  AlertBuilder,
  MonitorSimulator,
  HistoryFinder,
  ProfileReader,
  ProfileDoctor,
  LoadAdvisor,
  ClusterLab,
  OptimizationTree,
  ScaleFactor,
  CacheSimulator,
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
