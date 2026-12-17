/** The life of the keys of one table, for lesson 2.2.3. Month 0 is April. */

export const LAST_MONTH = 15;

export type KeyState = 'active' | 'retired' | 'rekeyed';

export type TableKey = {
  /** The key of month `version - 1`. */
  version: number;
  generation: 1 | 2;
  state: KeyState;
};

/** A key is rotated after a month. With rekeying its data gets a new key a year after it was made. */
export function keysAt(month: number, rekeying: boolean): TableKey[] {
  return Array.from({ length: month + 1 }, (_, made) => {
    const rekeyed = rekeying && month - made >= 12;
    return {
      version: made + 1,
      generation: rekeyed ? 2 : 1,
      state: made === month ? 'active' : rekeyed ? 'rekeyed' : 'retired',
    };
  });
}
