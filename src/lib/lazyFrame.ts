/** Steps of a Snowpark DataFrame and what reaches Snowflake, for lesson 1.6.1. */

export const ACTIONS = ['none', 'show', 'count', 'collect', 'save'] as const;
export type Action = (typeof ACTIONS)[number];

export type Steps = { filter: boolean; group: boolean };

/** Rows in the table, after the filter and after grouping by country. */
const ROWS = { all: 10_000_000, filtered: 200_000, grouped: 30 };

export function code({ filter, group }: Steps, action: Action): string {
  const lines = ['df = session.table("shop.sales.orders")'];
  if (filter) lines.push('df = df.filter(col("price") > 1000)');
  if (group) lines.push('df = df.group_by("country").agg(\n    sum("price").alias("total"))');
  if (action === 'save') lines.push('df.write.save_as_table("report")');
  else if (action !== 'none') lines.push(`df.${action}()`);
  return lines.join('\n');
}

/** The query in a simplified form, or null when nothing is sent. */
export function query({ filter, group }: Steps, action: Action): string | null {
  if (action === 'none') return null;
  const select = [
    group ? 'SELECT country, SUM(price) AS total' : 'SELECT *',
    'FROM shop.sales.orders',
    ...(filter ? ['WHERE price > 1000'] : []),
    ...(group ? ['GROUP BY country'] : []),
  ];
  switch (action) {
    case 'show':
      return [...select, 'LIMIT 10'].join('\n');
    case 'count':
      return ['SELECT COUNT(*) FROM (', ...select.map((line) => `  ${line}`), ')'].join('\n');
    case 'collect':
      return select.join('\n');
    case 'save':
      return ['CREATE TABLE report AS', ...select].join('\n');
  }
}

/** How many rows come to the program. */
export function rowsToClient({ filter, group }: Steps, action: Action): number {
  const result = group ? ROWS.grouped : filter ? ROWS.filtered : ROWS.all;
  switch (action) {
    case 'none':
    case 'save':
      return 0;
    case 'count':
      return 1;
    case 'show':
      return Math.min(10, result);
    case 'collect':
      return result;
  }
}
