/** Who sees a query on the Query History page, for lesson 1.2.1. */

export const AUTHORS = ['me', 'colleague'] as const;
export type Author = (typeof AUTHORS)[number];

export const AGES = ['hour', 'month'] as const;
export type Age = (typeof AGES)[number];

export const VIEWER_ROLES = ['plain', 'monitor', 'admin'] as const;
export type ViewerRole = (typeof VIEWER_ROLES)[number];

/** `old`: the page only goes back 14 days. `hidden`: the role has no right to see it. */
export type Listed = 'yes' | 'old' | 'hidden';

export function queryAccess(author: Author, age: Age, role: ViewerRole): { listed: Listed; result: boolean } {
  if (age === 'month') return { listed: 'old', result: false };
  const listed = author === 'me' || role !== 'plain' ? 'yes' : 'hidden';
  // No role opens another person's result, not even ACCOUNTADMIN.
  return { listed, result: author === 'me' };
}
