/** What to do about the load of a warehouse, for lesson 4.1.3. */

export type Load = {
  running: number;
  queued: number;
  provisioning: boolean;
  blocked: boolean;
  slow: boolean;
};

export const ADVICE = ['queued', 'blocked', 'provisioning', 'resize', 'shrink', 'fine'] as const;
export type Advice = (typeof ADVICE)[number];

export function adviseLoad({ running, queued, provisioning, blocked, slow }: Load): Advice[] {
  const advice: Advice[] = [];
  if (queued > 0) advice.push('queued');
  if (blocked) advice.push('blocked');
  if (provisioning) advice.push('provisioning');
  // Size matters only once nothing is fighting for the warehouse.
  if (queued === 0 && running < 4 && slow) advice.push('resize');
  if (queued === 0 && running < 1 && !slow) advice.push('shrink');
  return advice.length ? advice : ['fine'];
}
