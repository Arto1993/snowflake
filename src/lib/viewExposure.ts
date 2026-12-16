/** What an ordinary and a secure view reveal, for lesson 1.5.3. */

export const KINDS = ['ordinary', 'secure'] as const;
export type Kind = (typeof KINDS)[number];

export const READERS = ['analyst', 'owner'] as const;
export type Reader = (typeof READERS)[number];

export const ACTIONS = ['read', 'trick', 'ddl', 'profile'] as const;
export type Action = (typeof ACTIONS)[number];

export type Note = 'rows' | 'error' | 'noError' | 'text' | 'noText' | 'plan' | 'noPlan' | 'own';
export type Exposure = {
  /** What Snowflake shows, or `null` when it shows nothing. */
  output: string | null;
  note: Note;
  /** The analyst learned something the view should have hidden. */
  leak: boolean;
};

export const COMMANDS: Record<Action, string> = {
  read: 'SELECT * FROM my_orders;',
  trick: "SELECT * FROM my_orders\nWHERE 1 / IFF(\n  customer = 'Pierre', 0, 1\n) = 1;",
  ddl: "SELECT GET_DDL('VIEW', 'my_orders');",
  profile: 'SELECT SUM(price) FROM my_orders;',
};

const ROWS = 'ID | CUSTOMER | PRICE\n 1 | Anna     |   120\n 3 | Levon    |   340';

const definition = (kind: Kind) =>
  `create or replace ${kind === 'secure' ? 'secure ' : ''}view MY_ORDERS(\n  ID, CUSTOMER, PRICE\n) as\nSELECT id, customer, price\nFROM shop.sales.orders\nWHERE country = 'AM';`;

export function expose(kind: Kind, reader: Reader, action: Action): Exposure {
  const secure = kind === 'secure';
  const owner = reader === 'owner';
  switch (action) {
    case 'read':
      return { output: ROWS, note: 'rows', leak: false };
    case 'trick':
      return secure
        ? { output: ROWS, note: 'noError', leak: false }
        : { output: 'Division by zero', note: owner ? 'own' : 'error', leak: !owner };
    case 'ddl':
      if (secure && !owner) return { output: null, note: 'noText', leak: false };
      return { output: definition(kind), note: owner ? 'own' : 'text', leak: !owner };
    case 'profile':
      if (secure) return { output: null, note: 'noPlan', leak: false };
      return {
        output: "TableScan  SHOP.SALES.ORDERS\nFilter     COUNTRY = 'AM'\nAggregate  SUM(PRICE)",
        note: owner ? 'own' : 'plan',
        leak: !owner,
      };
  }
}
