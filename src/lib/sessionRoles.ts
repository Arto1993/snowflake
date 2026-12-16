/** Primary and secondary roles of one user, for lesson 2.1.2. */

export const PRIMARY = ['analyst', 'accountant'] as const;
export type Primary = (typeof PRIMARY)[number];

export const SECONDARY = ['ALL', 'NONE'] as const;
export type Secondary = (typeof SECONDARY)[number];

export const STATEMENTS = ['sales', 'join', 'create'] as const;
export type Statement = (typeof STATEMENTS)[number];

type Privilege = 'readSales' | 'readFinance' | 'createFinance';

const HAS: Record<Primary, readonly Privilege[]> = {
  analyst: ['readSales'],
  accountant: ['readFinance', 'createFinance'],
};
const NEEDS: Record<Statement, readonly Privilege[]> = {
  sales: ['readSales'],
  join: ['readSales', 'readFinance'],
  create: ['createFinance'],
};

export type Outcome = 'primary' | 'together' | 'created' | 'denied' | 'primaryOnly';

export function run(primary: Primary, secondary: Secondary, statement: Statement): Outcome {
  const covers = (roles: readonly Primary[]) => NEEDS[statement].every((need) => roles.some((role) => HAS[role].includes(need)));
  const byPrimary = covers([primary]);
  if (statement === 'create') {
    if (byPrimary) return 'created';
    return secondary === 'ALL' ? 'primaryOnly' : 'denied';
  }
  if (byPrimary) return 'primary';
  return secondary === 'ALL' && covers(PRIMARY) ? 'together' : 'denied';
}

export const SQL: Record<Statement, string> = {
  sales: 'SELECT * FROM shop.sales.orders;',
  join: 'SELECT *\nFROM shop.sales.orders AS o\nJOIN shop.finance.invoices AS i\n  ON i.order_id = o.id;',
  create: 'CREATE TABLE shop.finance.report (id INT);',
};
