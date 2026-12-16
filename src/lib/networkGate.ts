/** Network policy evaluation for IPv4, for lesson 2.1.4. */

export type Policy = { name: string; allowed: readonly string[]; blocked: readonly string[] };

function toNumber(address: string): number {
  return address.split('.').reduce((sum, part) => sum * 256 + Number(part), 0);
}

/** Checks an address against an address or a CIDR range. */
export function inRange(address: string, range: string): boolean {
  const [base, bits = '32'] = range.split('/');
  const size = 2 ** (32 - Number(bits));
  return Math.floor(toNumber(address) / size) === Math.floor(toNumber(base!) / size);
}

export type Verdict = 'open' | 'allowed' | 'blocked' | 'notListed';

export function check(policy: Policy | null, address: string): Verdict {
  if (!policy) return 'open';
  if (policy.blocked.some((range) => inRange(address, range))) return 'blocked';
  return policy.allowed.some((range) => inRange(address, range)) ? 'allowed' : 'notListed';
}

export const OFFICE: Policy = { name: 'office_only', allowed: ['203.0.113.0/24'], blocked: ['203.0.113.99'] };
export const ETL: Policy = { name: 'etl_only', allowed: ['198.51.100.7'], blocked: [] };

export const WHO = ['anna', 'etl_svc'] as const;
export type Who = (typeof WHO)[number];

export const PLACES = { office: '203.0.113.15', guest: '203.0.113.99', server: '198.51.100.7', cafe: '192.0.2.44' } as const;
export type Place = keyof typeof PLACES;
export const PLACE_NAMES = Object.keys(PLACES) as Place[];

/** The policy of the user replaces the policy of the account. */
export function policyFor(who: Who, account: boolean, user: boolean): Policy | null {
  if (who === 'etl_svc' && user) return ETL;
  return account ? OFFICE : null;
}
