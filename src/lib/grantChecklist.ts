/** Privileges a role needs for a task, for lesson 2.1.1. */

export const PRIVILEGES = [
  'warehouseUsage',
  'warehouseModify',
  'databaseUsage',
  'schemaUsage',
  'schemaCreate',
  'tableSelect',
  'tableInsert',
] as const;
export type Privilege = (typeof PRIVILEGES)[number];

export const TASKS = ['read', 'insert', 'create', 'resize'] as const;
export type Task = (typeof TASKS)[number];

const NEEDS: Record<Task, readonly Privilege[]> = {
  read: ['warehouseUsage', 'databaseUsage', 'schemaUsage', 'tableSelect'],
  insert: ['warehouseUsage', 'databaseUsage', 'schemaUsage', 'tableInsert'],
  create: ['databaseUsage', 'schemaCreate'],
  resize: ['warehouseModify'],
};

/** Any privilege on a schema lets a role inside, not only USAGE. */
function opened(granted: readonly Privilege[], need: Privilege): boolean {
  return granted.includes(need) || (need === 'schemaUsage' && granted.includes('schemaCreate'));
}

export function review(task: Task, granted: readonly Privilege[]): { missing: Privilege[]; extra: Privilege[] } {
  const missing = NEEDS[task].filter((need) => !opened(granted, need));
  const useful = (one: Privilege) =>
    NEEDS[task].includes(one) || (one === 'schemaCreate' && NEEDS[task].includes('schemaUsage') && !granted.includes('schemaUsage'));
  return { missing, extra: PRIVILEGES.filter((one) => granted.includes(one) && !useful(one)) };
}

export const NAMES: Record<Privilege, string> = {
  warehouseUsage: 'USAGE',
  warehouseModify: 'MODIFY',
  databaseUsage: 'USAGE',
  schemaUsage: 'USAGE',
  schemaCreate: 'CREATE TABLE',
  tableSelect: 'SELECT',
  tableInsert: 'INSERT',
};

export const OBJECTS = {
  warehouse: { name: 'etl_wh', privileges: ['warehouseUsage', 'warehouseModify'] },
  database: { name: 'shop', privileges: ['databaseUsage'] },
  schema: { name: 'shop.sales', privileges: ['schemaUsage', 'schemaCreate'] },
  table: { name: 'shop.sales.orders', privileges: ['tableSelect', 'tableInsert'] },
} as const satisfies Record<string, { name: string; privileges: readonly Privilege[] }>;
export type ObjectKind = keyof typeof OBJECTS;
export const KINDS = Object.keys(OBJECTS) as ObjectKind[];

export const STATEMENTS: Record<Task, string> = {
  read: 'SELECT * FROM shop.sales.orders;',
  insert: "INSERT INTO shop.sales.orders\n  VALUES (1, 'Anna', 25);",
  create: 'CREATE TABLE shop.sales.returns (id INT);',
  resize: "ALTER WAREHOUSE etl_wh\n  SET WAREHOUSE_SIZE = 'LARGE';",
};
