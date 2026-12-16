import { describe, expect, it } from 'vitest';
import { ABILITIES, isPossible, PERMISSIONS, type Permission } from '@/lib/appPermissions';
import { advise, type Wish } from '@/lib/listingAdvisor';

describe('listing advisor', () => {
  const ask = (...wishes: Wish[]) => advise(new Set(wishes));

  it('keeps a direct share when nothing else is needed', () => {
    expect(ask()).toEqual({ way: 'direct', steps: ['share', 'account'] });
  });

  it('needs no terms or profile for a free private listing', () => {
    expect(ask('stats')).toEqual({ way: 'private', steps: ['share', 'listing'] });
    expect(ask('region')).toEqual({ way: 'private', steps: ['share', 'listing', 'fulfillment'] });
  });

  it('can charge without being public', () => {
    expect(ask('paid')).toEqual({ way: 'private', steps: ['share', 'listing', 'terms', 'profile', 'payout'] });
  });

  it('asks for a review only on the Marketplace', () => {
    expect(ask('public').way).toBe('market');
    expect(ask('public').steps).toContain('review');
    expect(ask('public').steps).not.toContain('payout');
    expect(ask('region', 'public', 'paid', 'stats').steps).toHaveLength(7);
  });
});

describe('app permissions', () => {
  const possible = (...granted: Permission[]) => ABILITIES.filter((ability) => isPossible(ability, new Set(granted)));

  it('gives a new app only its own objects', () => expect(possible()).toEqual(['own']));

  it('opens exactly what the consumer allows', () => {
    expect(possible('table')).toEqual(['own', 'table']);
    expect(possible('events')).toEqual(['own', 'events']);
  });

  it('never lets the provider in or shows the code', () => {
    expect(possible(...PERMISSIONS)).toEqual(['own', 'table', 'network', 'events']);
  });
});
