/** What a consumer sees while the provider changes a share, for lesson 5.2.1. */

export type ShareAction =
  | 'reset'
  | 'insert'
  | 'createRefunds'
  | 'grantRefunds'
  | 'removeAccount'
  | 'addAccount'
  | 'createDatabase';

export type ShareState = {
  orders: number;
  refunds: 'none' | 'created' | 'granted';
  /** Whether the consumer's account is in the share. */
  member: boolean;
  /** A database stays broken after its account was removed, even if the account comes back. */
  database: 'works' | 'broken';
  action: ShareAction;
};

export const REFUNDS = 2;
export const START: ShareState = { orders: 3, refunds: 'none', member: true, database: 'works', action: 'reset' };

const allowed: Record<ShareAction, (state: ShareState) => boolean> = {
  reset: () => true,
  insert: () => true,
  createRefunds: ({ refunds }) => refunds === 'none',
  grantRefunds: ({ refunds }) => refunds === 'created',
  removeAccount: ({ member }) => member,
  addAccount: ({ member }) => !member,
  createDatabase: ({ member, database }) => member && database === 'broken',
};
export const can = (state: ShareState, action: ShareAction) => allowed[action](state);

export function reduce(state: ShareState, action: ShareAction): ShareState {
  if (!can(state, action)) return state;
  switch (action) {
    case 'reset':
      return START;
    case 'insert':
      return { ...state, orders: state.orders + 1, action };
    case 'createRefunds':
      return { ...state, refunds: 'created', action };
    case 'grantRefunds':
      return { ...state, refunds: 'granted', action };
    case 'removeAccount':
      return { ...state, member: false, database: 'broken', action };
    case 'addAccount':
      return { ...state, member: true, action };
    case 'createDatabase':
      return { ...state, database: 'works', action };
  }
}

/** Row counts the consumer gets, or `null` when the query fails. */
export const visible = ({ orders, refunds, database }: ShareState) => ({
  orders: database === 'works' ? orders : null,
  refunds: database === 'works' && refunds === 'granted' ? REFUNDS : null,
});
