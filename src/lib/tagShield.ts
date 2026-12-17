/** Which columns a tag-based masking policy protects, for lesson 2.2.2. */

export const TAG_LEVELS = ['schema', 'table', 'column', 'none'] as const;
export type TagLevel = (typeof TAG_LEVELS)[number];

export const COLUMNS = [
  { name: 'id', type: 'NUMBER' },
  { name: 'email', type: 'STRING' },
  { name: 'city', type: 'STRING' },
  { name: 'birth_date', type: 'DATE' },
] as const;
export type Column = (typeof COLUMNS)[number];

export type Shield = { string: boolean; date: boolean; direct: boolean };

/** `direct` is the policy on `email` itself, `tag` is the one that comes with the tag. */
export type Protection = 'direct' | 'tag' | 'noPolicy' | 'noTag';

/** The tag on one column is set on `email`. */
export function tagged(column: Column, level: TagLevel): boolean {
  return level === 'schema' || level === 'table' || (level === 'column' && column.name === 'email');
}

export function protection(column: Column, level: TagLevel, shield: Shield): Protection {
  if (shield.direct && column.name === 'email') return 'direct';
  if (!tagged(column, level)) return 'noTag';
  const covered = (column.type === 'STRING' && shield.string) || (column.type === 'DATE' && shield.date);
  return covered ? 'tag' : 'noPolicy';
}

/** Columns that appear in the same schema later, in a new table. */
export function protectsNewTables(level: TagLevel): boolean {
  return level === 'schema';
}
