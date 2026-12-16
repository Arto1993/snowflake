import { describe, expect, it } from 'vitest';
import { billedSeconds, createStatement, creditsUsed, findProblem } from '@/lib/warehouse';

describe('credits', () => {
  // The billing table in docs.snowflake.com/en/user-guide/warehouses-overview.
  it.each([
    ['XSMALL', 30, 0.017],
    ['XSMALL', 61, 0.017],
    ['XLARGE', 60, 0.267],
    ['XLARGE', 61, 0.271],
    ['XSMALL', 600, 0.167],
    ['X5LARGE', 3600, 256],
  ] as const)('%s running %i s uses %f', (size, seconds, credits) => {
    expect(creditsUsed(size, billedSeconds(seconds))).toBeCloseTo(credits, 3);
  });

  it('bills 121 s for 61 s, a suspend, and a short second run', () => {
    expect(billedSeconds(61) + billedSeconds(20)).toBe(121);
  });

  it('multiplies by clusters', () => {
    expect(creditsUsed('MEDIUM', 2 * 3600, 3)).toBe(24);
  });
});

describe('findProblem', () => {
  it.each([
    ['gen1', 'X6LARGE', 'MEMORY_16X', undefined],
    ['gen2', 'X4LARGE', 'MEMORY_16X', undefined],
    ['gen2', 'X5LARGE', 'MEMORY_16X', 'gen2TooLarge'],
    ['snowpark', 'XSMALL', 'MEMORY_1X', undefined],
    ['snowpark', 'SMALL', 'MEMORY_16X', 'tooSmall'],
    ['snowpark', 'MEDIUM', 'MEMORY_16X', undefined],
    ['snowpark', 'MEDIUM', 'MEMORY_64X', 'tooSmall'],
    ['snowpark', 'X5LARGE', 'MEMORY_64X', 'tooLarge'],
  ] as const)('%s %s %s → %s', (kind, size, memory, code) => {
    expect(findProblem(kind, size, memory)?.code).toBe(code);
  });

  it('writes SQL with the generation in quotes', () => {
    expect(createStatement('gen2', 'SMALL', 'MEMORY_16X')).toContain("GENERATION = '2'");
    expect(createStatement('snowpark', 'MEDIUM', 'MEMORY_16X')).not.toContain('GENERATION');
  });
});
