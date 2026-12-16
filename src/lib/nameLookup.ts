/** How Snowflake completes a short table name, for lesson 1.3.1. */

/** The current schema of the session. With `none` there is no current database either. */
export const CONTEXTS = ['sales', 'public', 'none'] as const;
export type Context = (typeof CONTEXTS)[number];

export const COMMANDS = ['select', 'insert'] as const;
export type Command = (typeof COMMANDS)[number];

export const NAMES = ['orders', 'customers', 'sales.orders', 'shop..customers', 'shop.sales.orders'] as const;
export type Name = (typeof NAMES)[number];

/** The only two tables in the example. */
export const TABLES = ['SHOP.SALES.ORDERS', 'SHOP.PUBLIC.CUSTOMERS'];

export type Lookup = {
  /** Full names in the order Snowflake tries them. */
  tried: string[];
  found: string | null;
  /** The name can't be completed, because the session has no current database. */
  noDatabase: boolean;
};

function candidates(context: Context, command: Command, name: Name): string[] {
  const parts = name.toUpperCase().split('.');
  const table = parts.at(-1)!;
  // Two dots leave the schema empty, and that always means PUBLIC.
  if (parts.length === 3) return [`${parts[0]}.${parts[1] || 'PUBLIC'}.${table}`];
  if (context === 'none') return [];
  if (parts.length === 2) return [`SHOP.${parts[0]}.${table}`];

  const current = `SHOP.${context.toUpperCase()}.${table}`;
  if (command === 'insert') return [current];
  // Only queries use the search path: $current, $public.
  return [...new Set([current, `SHOP.PUBLIC.${table}`])];
}

export function lookUp(context: Context, command: Command, name: Name): Lookup {
  const all = candidates(context, command, name);
  const index = all.findIndex((full) => TABLES.includes(full));
  return {
    tried: index === -1 ? all : all.slice(0, index + 1),
    found: all[index] ?? null,
    noDatabase: all.length === 0,
  };
}
