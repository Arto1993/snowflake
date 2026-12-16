/** The rules of COPY INTO that the lessons of module 3.1 let people try out. */

export const ON_ERROR = ['ABORT_STATEMENT', 'CONTINUE', 'SKIP_FILE', 'SKIP_FILE_20', 'SKIP_FILE_20%'] as const;
export type OnError = (typeof ON_ERROR)[number];

export type StagedFile = { name: string; rows: number; bad: number };
export type FileResult = { status: 'loaded' | 'partial' | 'skipped' | 'aborted'; loaded: number };

export function loadFiles(files: readonly StagedFile[], onError: OnError): FileResult[] {
  const anyBad = files.some((file) => file.bad > 0);
  return files.map(({ rows, bad }) => {
    // One statement is one transaction: an error in any file leaves the table unchanged.
    if (onError === 'ABORT_STATEMENT' && anyBad) return { status: 'aborted', loaded: 0 };
    if (bad === 0) return { status: 'loaded', loaded: rows };
    if (skips(onError, rows, bad)) return { status: 'skipped', loaded: 0 };
    return { status: 'partial', loaded: rows - bad };
  });
}

function skips(onError: OnError, rows: number, bad: number) {
  if (onError === 'SKIP_FILE') return true;
  const limit = /^SKIP_FILE_(\d+)(%?)$/.exec(onError);
  if (!limit) return false;
  const value = Number(limit[1]);
  // A count skips from "equal to or more", a percentage only from "more".
  return limit[2] ? (bad / rows) * 100 > value : bad >= value;
}

export const loadStatement = (onError: OnError) => `COPY INTO orders
  FROM @orders_stage
  FILE_FORMAT = (FORMAT_NAME = 'csv_format')
  ON_ERROR = ${onError.endsWith('%') ? `'${onError}'` : onError};`;

export type StageNeeds = { links: boolean; triSecret: boolean; list: boolean };

/** Undefined when one internal stage cannot satisfy both encryption requirements. */
export function stageStatement({ links, triSecret, list }: StageNeeds): string | undefined {
  if (links && triSecret) return undefined;
  const lines = ['CREATE STAGE docs_stage'];
  if (list) lines.push('  DIRECTORY = (ENABLE = TRUE)');
  if (links) lines.push("  ENCRYPTION = (TYPE = 'SNOWFLAKE_SSE')");
  if (triSecret) lines.push("  ENCRYPTION = (TYPE = 'SNOWFLAKE_FULL')");
  return `${lines.join('\n')};`;
}

export type UnloadFormat = 'CSV' | 'PARQUET';
export type UnloadFiles = 'several' | 'one' | 'byDate';
export type Unload = { format: UnloadFormat; files: UnloadFiles; header: boolean; overwrite: boolean };

const extensions: Record<UnloadFormat, string> = { CSV: 'csv.gz', PARQUET: 'snappy.parquet' };

export const unloadConflict = ({ files, overwrite }: Unload) => files === 'byDate' && overwrite;

export function unloadStatement({ format, files, header, overwrite }: Unload) {
  const lines = [
    `COPY INTO @orders_stage/export/${files === 'one' ? `orders.${extensions[format]}` : ''}`,
    '  FROM orders',
  ];
  if (files === 'byDate') lines.push("  PARTITION BY ('date=' || TO_VARCHAR(order_date, 'YYYY-MM-DD'))");
  lines.push(`  FILE_FORMAT = (TYPE = ${format})`);
  if (files === 'one') lines.push('  SINGLE = TRUE', '  MAX_FILE_SIZE = 4900000000');
  if (overwrite) lines.push('  OVERWRITE = TRUE');
  if (header) lines.push('  HEADER = TRUE');
  return `${lines.join('\n')};`;
}

export function unloadedFiles({ format, files }: Unload): string[] {
  const end = extensions[format];
  if (files === 'one') return [`export/orders.${end}`];
  if (files === 'several') return [0, 1, 2].map((n) => `export/data_0_${n}_0.${end}`);
  return ['2026-12-15', '2026-12-16'].map((day) => `export/date=${day}/data_<query_id>_0_0_0.${end}`);
}
