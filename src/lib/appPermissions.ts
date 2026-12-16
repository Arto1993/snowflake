/** What an installed Native App and its provider can do, for lesson 5.3.1. */

export const PERMISSIONS = ['table', 'network', 'events'] as const;
export type Permission = (typeof PERMISSIONS)[number];

export const ABILITIES = ['own', 'table', 'network', 'events', 'provider', 'code'] as const;
export type Ability = (typeof ABILITIES)[number];

/** `own` always works; `provider` and `code` never do, whatever the consumer allows. */
export function isPossible(ability: Ability, granted: ReadonlySet<Permission>): boolean {
  switch (ability) {
    case 'own':
      return true;
    case 'provider':
    case 'code':
      return false;
    default:
      return granted.has(ability);
  }
}
