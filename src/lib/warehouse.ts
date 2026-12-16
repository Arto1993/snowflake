/** Warehouse facts from docs.snowflake.com, checked 2026-12-16. Credits are per cluster-hour, Gen1. */
export const SIZES = [
  { sql: 'XSMALL', label: 'X-Small', credits: 1, maxClusters: 300 },
  { sql: 'SMALL', label: 'Small', credits: 2, maxClusters: 300 },
  { sql: 'MEDIUM', label: 'Medium', credits: 4, maxClusters: 300 },
  { sql: 'LARGE', label: 'Large', credits: 8, maxClusters: 160 },
  { sql: 'XLARGE', label: 'X-Large', credits: 16, maxClusters: 80 },
  { sql: 'XXLARGE', label: '2X-Large', credits: 32, maxClusters: 40 },
  { sql: 'XXXLARGE', label: '3X-Large', credits: 64, maxClusters: 20 },
  { sql: 'X4LARGE', label: '4X-Large', credits: 128, maxClusters: 10 },
  { sql: 'X5LARGE', label: '5X-Large', credits: 256, maxClusters: 10 },
  { sql: 'X6LARGE', label: '6X-Large', credits: 512, maxClusters: 10 },
] as const;

export type SizeSql = (typeof SIZES)[number]['sql'];

const rank = (sql: SizeSql) => SIZES.findIndex((size) => size.sql === sql);

/** Every start bills at least a minute, then by the second. */
export const billedSeconds = (runningSeconds: number) => Math.max(60, runningSeconds);

export function creditsUsed(size: SizeSql, seconds: number, clusters = 1): number {
  return (SIZES[rank(size)]!.credits * clusters * seconds) / 3600;
}

export type Kind = 'gen1' | 'gen2' | 'snowpark';
export type Memory = 'MEMORY_1X' | 'MEMORY_16X' | 'MEMORY_64X';

const memoryLimits: Record<Memory, { min: SizeSql; max: SizeSql }> = {
  MEMORY_1X: { min: 'XSMALL', max: 'X4LARGE' },
  MEMORY_16X: { min: 'MEDIUM', max: 'X6LARGE' },
  MEMORY_64X: { min: 'LARGE', max: 'X4LARGE' },
};

export type BuildProblem =
  | { code: 'gen2TooLarge' }
  | { code: 'tooSmall' | 'tooLarge'; memory: Memory; limit: string };

/** Why Snowflake would reject this combination, or null when it is valid. */
export function findProblem(kind: Kind, size: SizeSql, memory: Memory): BuildProblem | null {
  if (kind === 'gen1') return null;
  if (kind === 'gen2') return rank(size) > rank('X4LARGE') ? { code: 'gen2TooLarge' } : null;
  const { min, max } = memoryLimits[memory];
  const label = (sql: SizeSql) => SIZES[rank(sql)]!.label;
  if (rank(size) < rank(min)) return { code: 'tooSmall', memory, limit: label(min) };
  if (rank(size) > rank(max)) return { code: 'tooLarge', memory, limit: label(max) };
  return null;
}

export function createStatement(kind: Kind, size: SizeSql, memory: Memory): string {
  const lines =
    kind === 'snowpark'
      ? [`WAREHOUSE_TYPE = 'SNOWPARK-OPTIMIZED'`, `WAREHOUSE_SIZE = ${size}`, `RESOURCE_CONSTRAINT = ${memory}`]
      : [`WAREHOUSE_SIZE = ${size}`, `GENERATION = '${kind === 'gen1' ? 1 : 2}'`];
  return ['CREATE WAREHOUSE my_wh', ...lines.map((line) => `  ${line}`)].join('\n') + ';';
}
