import { expect, it } from 'vitest';
import { readPath } from '@/lib/jsonPath';

const doc = {
  id: 1042,
  customer: { name: 'Anna', City: 'Yerevan' },
  items: [{ name: 'Lamp', price: 45 }, { name: 'Desk', price: 210 }],
  coupon: null,
};

it.each([
  ['src:id', { kind: 'value', type: 'variant', text: '1042' }],
  ['src:customer.name', { kind: 'value', type: 'variant', text: '"Anna"' }],
  ['SRC:customer.name', { kind: 'value', type: 'variant', text: '"Anna"' }],
  ['src:customer.name::STRING', { kind: 'value', type: 'cast', text: 'Anna' }],
  ["src['customer']['name']::varchar", { kind: 'value', type: 'cast', text: 'Anna' }],
  ['src:"customer"."City"', { kind: 'value', type: 'variant', text: '"Yerevan"' }],
  ['src:items[1].price::NUMBER', { kind: 'value', type: 'cast', text: '210' }],
  ['src:Customer.name', { kind: 'sqlNull', why: 'case', key: 'customer' }],
  ['src:customer.city', { kind: 'sqlNull', why: 'case', key: 'City' }],
  ['src:discount', { kind: 'sqlNull', why: 'missing' }],
  ['src:items.name', { kind: 'sqlNull', why: 'needsIndex' }],
  ['src:items[2].name', { kind: 'sqlNull', why: 'outOfRange' }],
  ['src:customer[0]', { kind: 'sqlNull', why: 'notArray' }],
  ['src:id.name', { kind: 'sqlNull', why: 'notObject' }],
  ['src:coupon', { kind: 'jsonNull' }],
  ['src:coupon::STRING', { kind: 'sqlNull', why: 'nullCast' }],
  ['src:customer.name::NUMBER', { kind: 'error', why: 'cast' }],
  ['src:id::COLOR', { kind: 'error', why: 'type' }],
  ['orders:id', { kind: 'error', why: 'column' }],
  ['src.customer.name', { kind: 'error', why: 'syntax' }],
  ['src:customer..name', { kind: 'error', why: 'syntax' }],
  ['', { kind: 'error', why: 'column' }],
])('%s', (path, result) => {
  expect(readPath(path, doc)).toEqual(result);
});

it('returns the whole document for the column alone', () => {
  expect(readPath('src', doc)).toEqual({ kind: 'value', type: 'variant', text: JSON.stringify(doc, null, 2) });
});
