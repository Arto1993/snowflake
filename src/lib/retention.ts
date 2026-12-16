/** Who can bring back changed or deleted data, for lesson 5.1.1. */

export type RetentionEdition = 'standard' | 'enterprise';
export type TableType = 'permanent' | 'transient' | 'temporary';
export type Stage = 'travel' | 'failsafe' | 'gone';

const CHOICES = [0, 1, 7, 30, 90];

/** Allowed lengths of Time Travel, in days. Only permanent tables in Enterprise and higher go past 1. */
export function retentionChoices(edition: RetentionEdition, table: TableType): number[] {
  const max = edition === 'enterprise' && table === 'permanent' ? 90 : 1;
  return CHOICES.filter((days) => days <= max);
}

export const failSafeDays = (table: TableType) => (table === 'permanent' ? 7 : 0);

/** `daysPassed` counts full days, so with 1 day of Time Travel the first 24 hours are day 0. */
export function stageOn(daysPassed: number, retention: number, table: TableType): Stage {
  if (daysPassed < retention) return 'travel';
  return daysPassed < retention + failSafeDays(table) ? 'failsafe' : 'gone';
}
