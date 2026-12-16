import { expect, it } from 'vitest';
import { lowestEdition } from '@/lib/editions';

it('picks the highest edition among the requirements', () => {
  expect(lowestEdition([])).toBe('standard');
  expect(lowestEdition(['standard', 'enterprise'])).toBe('enterprise');
  expect(lowestEdition(['critical', 'standard', 'enterprise'])).toBe('critical');
  expect(lowestEdition(['vps', 'critical'])).toBe('vps');
});
