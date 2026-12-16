/** Micro-partitions that a table and its clone point to, for lesson 5.1.1. Time Travel history is left out. */

export const SIZE = 4;

export type CloneState = {
  /** Numbers of the micro-partitions, or `null` when the table doesn't exist. */
  source: number[] | null;
  clone: number[] | null;
  /** Number of the newest micro-partition. */
  last: number;
  action: CloneAction;
};
export type CloneAction = 'reset' | 'clone' | 'changeSource' | 'changeClone' | 'dropSource';

export const START: CloneState = { source: [1, 2, 3, 4], clone: null, last: SIZE, action: 'reset' };

/** A change never edits a micro-partition: it writes a new one and points the table to it. */
function change(table: number[], index: number, id: number): number[] {
  return table.map((old, i) => (i === index ? id : old));
}

export function reduce(state: CloneState, action: CloneAction): CloneState {
  const { source, clone } = state;
  const last = state.last + 1;
  // The source changes from the end and the clone from the start, so it is easy to see which is which.
  const step = (last - 1) % SIZE;
  switch (action) {
    case 'reset':
      return START;
    case 'clone':
      return source && !clone ? { ...state, clone: source, action } : state;
    case 'changeSource':
      return source ? { ...state, source: change(source, SIZE - 1 - step, last), last, action } : state;
    case 'changeClone':
      return clone ? { ...state, clone: change(clone, step, last), last, action } : state;
    case 'dropSource':
      return source && clone ? { ...state, source: null, action } : state;
  }
}

/** Micro-partitions you pay for: shared ones count once. */
export const stored = ({ source, clone }: CloneState) => new Set([...(source ?? []), ...(clone ?? [])]).size;

/** What ordinary copies would take. */
export const copied = ({ source, clone }: CloneState) => (source?.length ?? 0) + (clone?.length ?? 0);
