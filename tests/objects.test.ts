import { describe, expect, it } from 'vitest';
import { COMMANDS, CONTEXTS, lookUp } from '@/lib/nameLookup';
import { effective, PARAMETERS, showParameters, SPECS } from '@/lib/parameterLevels';
import { CALLERS, procedureRights } from '@/lib/procedureRights';

describe('object name lookup', () => {
  it('finds a full name in any context', () => {
    for (const context of CONTEXTS) {
      for (const command of COMMANDS) {
        expect(lookUp(context, command, 'shop.sales.orders').found).toBe('SHOP.SALES.ORDERS');
        expect(lookUp(context, command, 'shop..customers').found).toBe('SHOP.PUBLIC.CUSTOMERS');
      }
    }
  });

  it('tries PUBLIC after the current schema, but only in a query', () => {
    expect(lookUp('sales', 'select', 'customers')).toEqual({
      tried: ['SHOP.SALES.CUSTOMERS', 'SHOP.PUBLIC.CUSTOMERS'],
      found: 'SHOP.PUBLIC.CUSTOMERS',
      noDatabase: false,
    });
    expect(lookUp('sales', 'insert', 'customers')).toEqual({
      tried: ['SHOP.SALES.CUSTOMERS'],
      found: null,
      noDatabase: false,
    });
  });

  it('never looks in another ordinary schema', () => {
    expect(lookUp('public', 'select', 'orders')).toEqual({
      tried: ['SHOP.PUBLIC.ORDERS'],
      found: null,
      noDatabase: false,
    });
  });

  it('needs a current database for short names', () => {
    for (const name of ['orders', 'customers', 'sales.orders'] as const) {
      expect(lookUp('none', 'select', name)).toEqual({ tried: [], found: null, noDatabase: true });
    }
  });
});

describe('procedure rights', () => {
  it('lets the caller use the privileges of the owner', () => {
    for (const caller of CALLERS) expect(procedureRights('owner', caller).delete.works).toBe(true);
    expect(procedureRights('caller', 'usage').delete.works).toBe(false);
    expect(procedureRights('caller', 'full').delete.works).toBe(true);
  });

  it('opens the session only to a procedure with caller’s rights', () => {
    for (const caller of CALLERS) {
      for (const action of ['variable', 'session'] as const) {
        expect(procedureRights('owner', caller)[action].works).toBe(false);
        expect(procedureRights('caller', caller)[action].works).toBe(true);
      }
    }
  });
});

describe('parameter levels', () => {
  it('falls back to the default', () => {
    for (const parameter of PARAMETERS) {
      expect(effective(parameter, {})).toMatchObject({ value: SPECS[parameter].default, level: null });
    }
  });

  it('takes the closest level that is set', () => {
    expect(effective('TIMEZONE', { account: 'UTC', user: 'Asia/Yerevan' })).toEqual({
      value: 'Asia/Yerevan',
      level: 'user',
    });
    expect(effective('DATA_RETENTION_TIME_IN_DAYS', { account: '90', schema: '0' })).toEqual({
      value: '0',
      level: 'schema',
    });
  });

  it('takes the lower of the session and the warehouse timeout', () => {
    const timeout = 'STATEMENT_TIMEOUT_IN_SECONDS';
    expect(effective(timeout, { session: '3600', warehouse: '600' })).toMatchObject({ value: '600', level: 'warehouse' });
    expect(effective(timeout, { session: '600', warehouse: '3600' })).toMatchObject({ value: '600', level: 'session' });
    // The example in the documentation: the user level is overridden, even though it is the lowest.
    expect(effective(timeout, { user: '10', session: '20', warehouse: '15' })).toEqual({
      value: '15',
      level: 'warehouse',
      sides: { session: '20', warehouse: '15' },
    });
  });

  it('writes the level only when a value is set', () => {
    expect(showParameters('TIMEZONE', { user: 'UTC' })).toContain('level    USER');
    expect(showParameters('TIMEZONE', {})!.endsWith('level')).toBe(true);
    expect(showParameters('STATEMENT_TIMEOUT_IN_SECONDS', {})).toBeNull();
  });
});
