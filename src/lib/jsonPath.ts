/** Reads a Snowflake path such as `src:items[0].name::STRING` from a document, for lesson 4.4.2. */

export type Json = string | number | boolean | null | Json[] | { [key: string]: Json };

export type PathResult =
  | { kind: 'value'; text: string; type: 'variant' | 'cast' }
  | { kind: 'jsonNull' }
  | { kind: 'sqlNull'; why: 'missing' | 'nullCast' | 'outOfRange' | 'needsIndex' | 'notArray' | 'notObject' }
  | { kind: 'sqlNull'; why: 'case'; key: string }
  | { kind: 'error'; why: 'column' | 'syntax' | 'type' | 'cast' };

const COLUMN = 'src';
const TEXT_TYPES = ['STRING', 'VARCHAR', 'TEXT'];
const NUMBER_TYPES = ['NUMBER', 'INT', 'INTEGER', 'FLOAT'];

/** One step of a path: `.key`, `."key"`, `['key']` or `[0]`. The first key comes after a colon. */
const STEP = /^(?:\.([A-Za-z_][\w$]*)|\."([^"]+)"|\['([^']+)'\]|\[(\d+)\])/;

function parse(path: string): (string | number)[] | null {
  // `src:key` and `src['key']` start differently but mean the same.
  let rest = path.startsWith(':') ? `.${path.slice(1)}` : path;
  if (!path.startsWith(':') && !path.startsWith('[')) return null;
  const steps: (string | number)[] = [];
  while (rest) {
    const match = STEP.exec(rest);
    if (!match) return null;
    const [whole, key, quoted, bracket, index] = match;
    steps.push(index === undefined ? (key ?? quoted ?? bracket ?? '') : Number(index));
    rest = rest.slice(whole.length);
  }
  return steps;
}

function cast(value: Json, type: string): PathResult {
  if (value === null) return { kind: 'sqlNull', why: 'nullCast' };
  if (TEXT_TYPES.includes(type)) {
    return { kind: 'value', type: 'cast', text: typeof value === 'string' ? value : JSON.stringify(value) };
  }
  const isNumber = (typeof value === 'string' && value.trim() !== '') || typeof value === 'number';
  if (!isNumber || Number.isNaN(Number(value))) return { kind: 'error', why: 'cast' };
  return { kind: 'value', type: 'cast', text: String(Number(value)) };
}

export function readPath(input: string, doc: Json): PathResult {
  const [path = '', type, ...extra] = input.trim().replace(/;$/, '').split('::');
  const column = /^\w+/.exec(path)?.[0] ?? '';
  if (column.toLowerCase() !== COLUMN) return { kind: 'error', why: 'column' };
  const steps = path.length === column.length ? [] : parse(path.slice(column.length));
  if (!steps || extra.length) return { kind: 'error', why: 'syntax' };
  const target = type?.trim().toUpperCase();
  if (target !== undefined && ![...TEXT_TYPES, ...NUMBER_TYPES].includes(target)) return { kind: 'error', why: 'type' };

  let value: Json = doc;
  for (const step of steps) {
    if (typeof step === 'number') {
      if (!Array.isArray(value)) return { kind: 'sqlNull', why: 'notArray' };
      const element: Json | undefined = value[step];
      if (element === undefined) return { kind: 'sqlNull', why: 'outOfRange' };
      value = element;
      continue;
    }
    if (Array.isArray(value)) return { kind: 'sqlNull', why: 'needsIndex' };
    if (value === null || typeof value !== 'object') return { kind: 'sqlNull', why: 'notObject' };
    const next: Json | undefined = Object.hasOwn(value, step) ? value[step] : undefined;
    if (next === undefined) {
      const key = Object.keys(value).find((other) => other.toLowerCase() === step.toLowerCase());
      return key ? { kind: 'sqlNull', why: 'case', key } : { kind: 'sqlNull', why: 'missing' };
    }
    value = next;
  }

  if (target !== undefined) return cast(value, target);
  return value === null ? { kind: 'jsonNull' } : { kind: 'value', type: 'variant', text: JSON.stringify(value, null, 2) };
}
