/** The same request in Snowflake CLI and in SnowSQL, for lesson 1.2.2. */

export const EXTRAS = ['connection', 'variable', 'csv'] as const;
export type Extra = (typeof EXTRAS)[number];

export type Source = 'query' | 'file';
export type Client = 'snow' | 'snowsql';

/** The SQL itself. With a variable, the database name is filled in by the client. */
export function sqlText(client: Client, variable: boolean): string {
  // SnowSQL needs the braces because a dot follows the name.
  const database = !variable ? 'shop' : client === 'snow' ? '<% db %>' : '&{db}';
  return `SELECT COUNT(*) FROM ${database}.sales.orders`;
}

export function snowCommand(client: Client, source: Source, extras: ReadonlySet<Extra>): string {
  const variable = extras.has('variable');
  const parts = [
    client === 'snow' ? 'snow sql' : 'snowsql',
    source === 'file' ? '-f report.sql' : `-q "${sqlText(client, variable)}"`,
  ];
  if (extras.has('connection')) parts.push('-c dev');
  if (variable) {
    // SnowSQL leaves variables alone until substitution is turned on.
    if (client === 'snowsql') parts.push('-o variable_substitution=true');
    parts.push('-D "db=shop"');
  }
  if (extras.has('csv')) parts.push(client === 'snow' ? '--format CSV' : '-o output_format=csv');
  return parts.join(' \\\n  ');
}
