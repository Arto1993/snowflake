/** The commands that open a table to another account, for lesson 5.2.1. */

export type ShareStep = 'share' | 'database' | 'schema' | 'table' | 'accounts' | 'import' | 'privileges';

export const ORDER: readonly ShareStep[] = ['share', 'database', 'schema', 'table', 'accounts', 'import', 'privileges'];

/** Fixed on purpose: a random order would differ between the server and the browser. */
export const SHUFFLED: readonly ShareStep[] = ['accounts', 'table', 'import', 'database', 'privileges', 'share', 'schema'];

export const SQL: Record<ShareStep, string> = {
  share: 'CREATE SHARE orders_share;',
  database: 'GRANT USAGE ON DATABASE shop TO SHARE orders_share;',
  schema: 'GRANT USAGE ON SCHEMA shop.sales TO SHARE orders_share;',
  table: 'GRANT SELECT ON TABLE shop.sales.orders TO SHARE orders_share;',
  accounts: 'ALTER SHARE orders_share ADD ACCOUNTS = partner.analytics;',
  import: 'CREATE DATABASE shop_data FROM SHARE xy12345.orders_share;',
  privileges: 'GRANT IMPORTED PRIVILEGES ON DATABASE shop_data TO ROLE analyst;',
};

export const sideOf = (step: ShareStep): 'provider' | 'consumer' =>
  step === 'import' || step === 'privileges' ? 'consumer' : 'provider';

export type StepsState = {
  /** How many steps of `ORDER` are in place. */
  done: number;
  /** The step that was picked too early, or `null`. */
  early: ShareStep | null;
};
export const START: StepsState = { done: 0, early: null };

export function pick(state: StepsState, step: ShareStep | 'reset'): StepsState {
  if (step === 'reset') return START;
  if (ORDER.indexOf(step) < state.done) return state;
  return ORDER[state.done] === step ? { done: state.done + 1, early: null } : { ...state, early: step };
}
