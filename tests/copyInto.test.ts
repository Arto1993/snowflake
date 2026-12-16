import { describe, expect, it } from 'vitest';
import { loadFiles, loadStatement, stageStatement, unloadConflict, unloadedFiles, unloadStatement } from '@/lib/copyInto';

const files = [
  { name: 'a', rows: 100, bad: 0 },
  { name: 'b', rows: 100, bad: 2 },
  { name: 'c', rows: 100, bad: 20 },
];

describe('loading', () => {
  it.each([
    ['ABORT_STATEMENT', [0, 0, 0]],
    ['CONTINUE', [100, 98, 80]],
    ['SKIP_FILE', [100, 0, 0]],
    // 20 bad rows reach the number 20, but 20% is not more than 20%.
    ['SKIP_FILE_20', [100, 98, 0]],
    ['SKIP_FILE_20%', [100, 98, 80]],
  ] as const)('%s loads %j', (onError, loaded) => {
    expect(loadFiles(files, onError).map((item) => item.loaded)).toEqual(loaded);
  });

  it('loads clean files with every option', () => {
    expect(loadFiles([files[0]!], 'ABORT_STATEMENT')).toEqual([{ status: 'loaded', loaded: 100 }]);
  });

  it('quotes only the percentage', () => {
    expect(loadStatement('SKIP_FILE_20%')).toContain("ON_ERROR = 'SKIP_FILE_20%';");
    expect(loadStatement('SKIP_FILE_20')).toContain('ON_ERROR = SKIP_FILE_20;');
  });
});

it('builds a stage, unless links and Tri-Secret Secure are both needed', () => {
  expect(stageStatement({ links: false, triSecret: false, list: false })).toBe('CREATE STAGE docs_stage;');
  expect(stageStatement({ links: true, triSecret: false, list: true })).toBe(
    "CREATE STAGE docs_stage\n  DIRECTORY = (ENABLE = TRUE)\n  ENCRYPTION = (TYPE = 'SNOWFLAKE_SSE');",
  );
  expect(stageStatement({ links: true, triSecret: true, list: true })).toBeUndefined();
});

it('builds an unload', () => {
  const byDate = { format: 'PARQUET', files: 'byDate', header: true, overwrite: false } as const;
  expect(unloadConflict(byDate)).toBe(false);
  expect(unloadConflict({ ...byDate, overwrite: true })).toBe(true);
  expect(unloadStatement(byDate)).toMatch(/FROM orders\n  PARTITION BY .*\n  FILE_FORMAT = \(TYPE = PARQUET\)\n  HEADER = TRUE;$/);
  expect(unloadedFiles({ ...byDate, files: 'one', format: 'CSV' })).toEqual(['export/orders.csv.gz']);
});
