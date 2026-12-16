/** Lowest to highest. Every edition includes the features of the ones before it. */
export const EDITIONS = ['standard', 'enterprise', 'critical', 'vps'] as const;

export type Edition = (typeof EDITIONS)[number];

export const editionNames: Record<Edition, string> = {
  standard: 'Standard',
  enterprise: 'Enterprise',
  critical: 'Business Critical',
  vps: 'Virtual Private Snowflake',
};

/** The cheapest edition that covers every requirement. */
export function lowestEdition(needs: readonly Edition[]): Edition {
  return EDITIONS[Math.max(0, ...needs.map((need) => EDITIONS.indexOf(need)))]!;
}
