/** A small role hierarchy and the privileges in it, for lesson 2.1.2. */

export const ROLES = [
  'ACCOUNTADMIN',
  'SYSADMIN',
  'analyst',
  'sales_r',
  'accountant',
  'finance_rw',
  'SECURITYADMIN',
  'USERADMIN',
] as const;
export type Role = (typeof ROLES)[number];

export const ACTIONS = ['sales', 'finance', 'warehouse', 'user', 'grant'] as const;
export type Action = (typeof ACTIONS)[number];

const OWN: Partial<Record<Role, Action>> = {
  sales_r: 'sales',
  finance_rw: 'finance',
  SYSADMIN: 'warehouse',
  USERADMIN: 'user',
  SECURITYADMIN: 'grant',
};

/** Roles granted directly to this one. `connected` means accountant was granted to SYSADMIN. */
export function children(role: Role, connected: boolean): Role[] {
  switch (role) {
    case 'ACCOUNTADMIN':
      return ['SYSADMIN', 'SECURITYADMIN'];
    case 'SYSADMIN':
      return connected ? ['analyst', 'accountant'] : ['analyst'];
    case 'analyst':
      return ['sales_r'];
    case 'accountant':
      return ['finance_rw'];
    case 'SECURITYADMIN':
      return ['USERADMIN'];
    default:
      return [];
  }
}

/** The role itself and everything it inherits. */
export function reach(role: Role, connected: boolean): Role[] {
  return [role, ...children(role, connected).flatMap((child) => reach(child, connected))];
}

export function allowed(role: Role, connected: boolean): Action[] {
  const roles = reach(role, connected);
  return ACTIONS.filter((action) => roles.some((one) => OWN[one] === action));
}

/** The role that holds the privilege itself. */
export function source(action: Action): Role {
  return ROLES.find((role) => OWN[role] === action)!;
}
