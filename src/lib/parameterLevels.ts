/** Which value of a parameter applies, for lesson 1.3.3. */

export const PARAMETERS = ['TIMEZONE', 'DATA_RETENTION_TIME_IN_DAYS', 'STATEMENT_TIMEOUT_IN_SECONDS'] as const;
export type Parameter = (typeof PARAMETERS)[number];

export type Level = 'account' | 'user' | 'session' | 'database' | 'schema' | 'table' | 'warehouse';
export type Values = Partial<Record<Level, string>>;

type Spec = { levels: readonly Level[]; values: readonly string[]; default: string };

/** Levels go from the top down, so the last one that is set wins. */
export const SPECS: Record<Parameter, Spec> = {
  TIMEZONE: {
    levels: ['account', 'user', 'session'],
    values: ['UTC', 'Asia/Yerevan', 'Europe/London'],
    default: 'America/Los_Angeles',
  },
  DATA_RETENTION_TIME_IN_DAYS: {
    levels: ['account', 'database', 'schema', 'table'],
    values: ['0', '7', '30', '90'],
    default: '1',
  },
  STATEMENT_TIMEOUT_IN_SECONDS: {
    levels: ['user', 'session', 'warehouse'],
    values: ['600', '3600', '14400'],
    default: '172800',
  },
};

export type Effective = {
  value: string;
  /** Where the value comes from, or null for the default. */
  level: Level | null;
  /** Only for the timeout: both sides before the lower one is taken. */
  sides?: { session: string; warehouse: string };
};

function closest(levels: readonly Level[], values: Values, fallback: string): Effective {
  const level = levels.findLast((candidate) => values[candidate] !== undefined) ?? null;
  return { value: (level && values[level]) ?? fallback, level };
}

export function effective(parameter: Parameter, values: Values): Effective {
  const spec = SPECS[parameter];
  if (parameter !== 'STATEMENT_TIMEOUT_IN_SECONDS') return closest(spec.levels, values, spec.default);

  // The warehouse isn't one more step of the session chain: the lower of the two sides applies.
  const session = closest(['user', 'session'], values, spec.default);
  const warehouse = closest(['warehouse'], values, spec.default);
  const winner = Number(warehouse.value) < Number(session.value) ? warehouse : session;
  return { ...winner, sides: { session: session.value, warehouse: warehouse.value } };
}

const OBJECTS: Partial<Record<Parameter, string>> = {
  TIMEZONE: 'SESSION',
  DATA_RETENTION_TIME_IN_DAYS: 'TABLE shop.sales.orders',
};

/**
 * The command and its answer, one column per line so that it fits on a phone.
 * Null for the timeout: there the result depends on two objects, and no single command shows it.
 */
export function showParameters(parameter: Parameter, values: Values): string | null {
  const object = OBJECTS[parameter];
  if (!object) return null;
  const { value, level } = effective(parameter, values);
  return [
    `SHOW PARAMETERS LIKE '${parameter}'`,
    `  IN ${object};`,
    '',
    `value    ${value}`,
    `default  ${SPECS[parameter].default}`,
    `level    ${level?.toUpperCase() ?? ''}`.trimEnd(),
  ].join('\n');
}
