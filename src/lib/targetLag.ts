/** How the target lags of two chained dynamic tables work together, for lesson 3.2.3. */

export const LAGS = ['DOWNSTREAM', '5 minutes', '10 minutes', '1 hour'] as const;
export type Lag = (typeof LAGS)[number];
export type LagResult = 'recommended' | 'works' | 'stuck' | 'idle' | 'invalid';

const minutes: Record<Exclude<Lag, 'DOWNSTREAM'>, number> = { '5 minutes': 5, '10 minutes': 10, '1 hour': 60 };

/** `first` is read by `last`, and nothing reads `last`. */
export function lagResult(first: Lag, last: Lag): LagResult {
  if (last === 'DOWNSTREAM') return first === 'DOWNSTREAM' ? 'idle' : 'stuck';
  if (first === 'DOWNSTREAM') return 'recommended';
  return minutes[first] > minutes[last] ? 'invalid' : 'works';
}
