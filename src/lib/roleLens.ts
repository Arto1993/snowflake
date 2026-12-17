/** The table `customers` as different roles see it, for lesson 2.2.1. */

export const VIEWERS = ['ANALYST', 'SUPPORT', 'ACCOUNTANT', 'SALES_ADMIN'] as const;
export type Viewer = (typeof VIEWERS)[number];

export type Customer = { name: string; country: string; email: string };

export const CUSTOMERS: readonly Customer[] = [
  { name: 'Ani', country: 'AM', email: 'ani@mail.am' },
  { name: 'Davit', country: 'AM', email: 'davit@mail.am' },
  { name: 'Nino', country: 'GE', email: 'nino@mail.ge' },
  { name: 'Marie', country: 'FR', email: 'marie@mail.fr' },
];

/** The mapping table `role_countries`. */
const COUNTRIES: Partial<Record<Viewer, readonly string[]>> = { ANALYST: ['AM'], SUPPORT: ['AM', 'GE'] };

export function maskEmail(role: Viewer, email: string): string {
  if (role === 'SUPPORT') return email;
  return role === 'ANALYST' ? email.replace(/.+@/, '*****@') : '*****';
}

export function rowVisible(role: Viewer, country: string): boolean {
  return role === 'ACCOUNTANT' || (COUNTRIES[role]?.includes(country) ?? false);
}

export const QUERIES = ['all', 'count', 'filter'] as const;
export type Query = (typeof QUERIES)[number];

export const SQL: Record<Query, string> = {
  all: 'SELECT name, country, email\nFROM customers;',
  count: 'SELECT COUNT(*)\nFROM customers;',
  filter: "SELECT name, country, email\nFROM customers\nWHERE email = 'ani@mail.am';",
};

/** The row access policy goes first, then the mask, and only then the condition of the query. */
export function look(role: Viewer, query: Query, policies: { mask: boolean; rows: boolean }): Customer[] {
  return CUSTOMERS.filter((row) => !policies.rows || rowVisible(role, row.country))
    .map((row) => (policies.mask ? { ...row, email: maskEmail(role, row.email) } : row))
    .filter((row) => query !== 'filter' || row.email === 'ani@mail.am');
}
