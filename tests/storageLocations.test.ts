import { expect, it } from 'vitest';
import { checkLocation } from '@/lib/storageLocations';

const ORDERS = 's3://shop-data/orders/';
const PRIVATE = 's3://shop-data/private/';

it.each([
  ['s3://shop-data/orders/', [ORDERS], [], 'allowed'],
  ['s3://shop-data/orders/2026/', [ORDERS], [], 'allowed'],
  ['s3://shop-data/returns/', [ORDERS], [], 'notAllowed'],
  ['s3://shop-data/', [ORDERS], [], 'notAllowed'],
  ['s3://partner-files/', ['*'], [PRIVATE], 'allowed'],
  ['s3://shop-data/private/salaries/', ['*'], [PRIVATE], 'blocked'],
  ['s3://shop-data/private/salaries/', [ORDERS], [PRIVATE], 'notAllowed'],
] as const)('%s with allowed %j and blocked %j: %s', (url, allowed, blocked, result) => {
  expect(checkLocation(url, allowed, blocked)).toBe(result);
});
