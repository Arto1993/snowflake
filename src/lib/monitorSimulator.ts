/** What a resource monitor does as credits are spent, for lesson 2.3.1. */

export const QUOTAS = ['100', '150'] as const;
export const SUSPEND_AT = ['80', '90', '100', 'none'] as const;
export const IMMEDIATE_AT = ['100', '110', 'none'] as const;
export const NOTIFY_AT = [50, 75] as const;
export const MAX_DEMAND = 160;

export type Setup = {
  quota: (typeof QUOTAS)[number];
  suspend: (typeof SUSPEND_AT)[number];
  immediate: (typeof IMMEDIATE_AT)[number];
};

export type Action = 'NOTIFY' | 'SUSPEND' | 'SUSPEND_IMMEDIATE';
export type Trigger = { action: Action; percent: number; fired: boolean };
export type Outcome = 'quiet' | 'notified' | 'overrun' | 'suspended' | 'stopped';

/**
 * After `SUSPEND` no new query starts, but the running ones finish. The simulator assumes that
 * half of what the warehouses still wanted comes from queries that were already running.
 */
export const RUNNING_SHARE = 0.5;

/** `demand` is how many credits the warehouses would use if nobody stopped them. */
export function simulate(demand: number, { quota, suspend, immediate }: Setup) {
  const credits = Number(quota);
  const stopAt = immediate === 'none' ? Infinity : (credits * Number(immediate)) / 100;
  const suspendAt = suspend === 'none' ? Infinity : (credits * Number(suspend)) / 100;
  const afterSuspend = demand > suspendAt ? suspendAt + (demand - suspendAt) * RUNNING_SHARE : demand;
  const used = Math.round(Math.min(afterSuspend, stopAt));
  const percent = (used / credits) * 100;

  const all: { action: Action; at: number | string }[] = [
    ...NOTIFY_AT.map((at) => ({ action: 'NOTIFY' as const, at })),
    { action: 'SUSPEND', at: suspend },
    { action: 'SUSPEND_IMMEDIATE', at: immediate },
  ];
  const triggers: Trigger[] = all
    .filter(({ at }) => at !== 'none')
    .map(({ action, at }) => ({ action, percent: Number(at), fired: percent >= Number(at) }));
  const fired = (action: Action) => triggers.some((trigger) => trigger.action === action && trigger.fired);

  const outcome: Outcome = fired('SUSPEND_IMMEDIATE')
    ? 'stopped'
    : fired('SUSPEND')
      ? 'suspended'
      : percent >= 100
        ? 'overrun'
        : fired('NOTIFY')
          ? 'notified'
          : 'quiet';

  return { used, percent: Math.round(percent), triggers, outcome };
}
