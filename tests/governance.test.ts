import { describe, expect, it } from 'vitest';
import { ACTIONS, alertPrivileges, alertSql } from '@/lib/alertBuilder';
import { keysAt, LAST_MONTH } from '@/lib/keyLife';
import { CUSTOMERS, look, VIEWERS } from '@/lib/roleLens';
import { COLUMNS, protection, protectsNewTables, TAG_LEVELS } from '@/lib/tagShield';

const both = { mask: true, rows: true };

describe('role lens', () => {
  it('shows everything without policies', () => {
    for (const role of VIEWERS) expect(look(role, 'all', { mask: false, rows: false })).toEqual(CUSTOMERS);
  });

  it('hides rows by role', () => {
    const count = (role: (typeof VIEWERS)[number]) => look(role, 'count', both).length;
    expect(VIEWERS.map(count)).toEqual([2, 3, 4, 0]);
  });

  it('masks values by role', () => {
    expect(look('ANALYST', 'all', both)[0]?.email).toBe('*****@mail.am');
    expect(look('SUPPORT', 'all', both)[0]?.email).toBe('ani@mail.am');
    expect(look('ACCOUNTANT', 'all', both)[0]?.email).toBe('*****');
    expect(look('SALES_ADMIN', 'all', { mask: true, rows: false })[0]?.email).toBe('*****');
  });

  it('compares the masked value in WHERE', () => {
    expect(look('SUPPORT', 'filter', both)).toHaveLength(1);
    expect(look('ANALYST', 'filter', both)).toHaveLength(0);
    expect(look('ANALYST', 'filter', { mask: false, rows: true })).toHaveLength(1);
  });
});

describe('tag shield', () => {
  const [id, email, city, birth] = COLUMNS;
  const all = { string: true, date: true, direct: false };

  it('protects only the types that have a policy', () => {
    expect(COLUMNS.map((column) => protection(column, 'table', all))).toEqual(['noPolicy', 'tag', 'tag', 'tag']);
    expect(protection(birth, 'table', { ...all, date: false })).toBe('noPolicy');
    expect(protection(id, 'none', all)).toBe('noTag');
  });

  it('protects one column when the tag is on it', () => {
    expect(protection(email, 'column', all)).toBe('tag');
    expect(protection(city, 'column', all)).toBe('noTag');
  });

  it('prefers the policy of the column', () => {
    for (const level of TAG_LEVELS) expect(protection(email, level, { ...all, direct: true })).toBe('direct');
    expect(TAG_LEVELS.filter(protectsNewTables)).toEqual(['schema']);
  });
});

describe('key life', () => {
  it('rotates every month and keeps old keys for reading', () => {
    expect(keysAt(0, true)).toEqual([{ version: 1, generation: 1, state: 'active' }]);
    expect(keysAt(2, true).map((key) => key.state)).toEqual(['retired', 'retired', 'active']);
    expect(keysAt(LAST_MONTH, false).filter((key) => key.state === 'retired')).toHaveLength(LAST_MONTH);
  });

  it('rekeys the data of April in the next April', () => {
    expect(keysAt(11, true)[0]).toEqual({ version: 1, generation: 1, state: 'retired' });
    expect(keysAt(12, true)[0]).toEqual({ version: 1, generation: 2, state: 'rekeyed' });
    expect(keysAt(12, true)[1]?.state).toBe('retired');
    expect(keysAt(12, false)[0]?.state).toBe('retired');
  });
});

describe('alert builder', () => {
  it('writes only the parameters that fit', () => {
    const scheduled = alertSql({ trigger: 'schedule', compute: 'warehouse', action: 'email' });
    expect(scheduled).toContain('SCHEDULE');
    expect(scheduled).toContain('WAREHOUSE');
    expect(scheduled).not.toContain('CHANGE_TRACKING');
    const serverless = alertSql({ trigger: 'newData', compute: 'serverless', action: 'slack' });
    expect(serverless).not.toMatch(/SCHEDULE|WAREHOUSE/);
    expect(serverless).toContain('CHANGE_TRACKING');
  });

  it('always resumes the alert', () => {
    for (const action of ACTIONS) {
      expect(alertSql({ trigger: 'schedule', compute: 'serverless', action })).toMatch(/RESUME;$/);
    }
  });

  it('lists the privileges of the owner', () => {
    const serverless = alertPrivileges({ trigger: 'schedule', compute: 'serverless', action: 'table' });
    expect(serverless).toContain('EXECUTE MANAGED ALERT ON ACCOUNT');
    expect(serverless.join()).not.toMatch(/WAREHOUSE|INTEGRATION/);
    expect(alertPrivileges({ trigger: 'schedule', compute: 'warehouse', action: 'email' })).toContain(
      'USAGE ON INTEGRATION mail_int',
    );
  });
});
