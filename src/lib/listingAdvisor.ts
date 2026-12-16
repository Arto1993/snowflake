/** Direct share or listing, and what each choice takes, for lesson 5.3.1. */

export const WISHES = ['region', 'public', 'paid', 'stats'] as const;
export type Wish = (typeof WISHES)[number];

export type Step = 'share' | 'account' | 'listing' | 'terms' | 'profile' | 'review' | 'payout' | 'fulfillment';
export type Way = 'direct' | 'private' | 'market';

export function advise(wishes: ReadonlySet<Wish>): { way: Way; steps: Step[] } {
  if (wishes.size === 0) return { way: 'direct', steps: ['share', 'account'] };
  const open = wishes.has('public');
  const paid = wishes.has('paid');
  const steps: Step[] = ['share', 'listing'];
  // Free private listings need neither the Marketplace terms nor a provider profile.
  if (open || paid) steps.push('terms', 'profile');
  if (paid) steps.push('payout');
  if (wishes.has('region')) steps.push('fulfillment');
  if (open) steps.push('review');
  return { way: open ? 'market' : 'private', steps };
}
