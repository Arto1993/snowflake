/** What a procedure may do with owner's and caller's rights, for lesson 1.3.2. */

export const MODES = ['owner', 'caller'] as const;
export type Mode = (typeof MODES)[number];

/** The role that calls the procedure. Both have USAGE on it, only `full` has DELETE on the table. */
export const CALLERS = ['usage', 'full'] as const;
export type Caller = (typeof CALLERS)[number];

export const ACTIONS = ['delete', 'variable', 'session', 'name'] as const;
export type Action = (typeof ACTIONS)[number];

export type Reason =
  | 'ownerDeletes'
  | 'callerDeletes'
  | 'callerCannot'
  | 'noVariables'
  | 'seesVariables'
  | 'noSession'
  | 'changesSession'
  | 'procedureSchema'
  | 'callerSchema';

export type Outcome = { works: boolean; reason: Reason };

/** The owner of the procedure has all rights on the table. */
export function procedureRights(mode: Mode, caller: Caller): Record<Action, Outcome> {
  if (mode === 'owner') {
    return {
      delete: { works: true, reason: 'ownerDeletes' },
      variable: { works: false, reason: 'noVariables' },
      session: { works: false, reason: 'noSession' },
      name: { works: true, reason: 'procedureSchema' },
    };
  }
  const canDelete = caller === 'full';
  return {
    delete: { works: canDelete, reason: canDelete ? 'callerDeletes' : 'callerCannot' },
    variable: { works: true, reason: 'seesVariables' },
    session: { works: true, reason: 'changesSession' },
    name: { works: true, reason: 'callerSchema' },
  };
}
