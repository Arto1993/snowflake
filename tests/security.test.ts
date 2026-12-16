import { describe, expect, it } from 'vitest';
import * as auth from '@/lib/authChooser';
import { KINDS, OBJECTS, PRIVILEGES, review, TASKS } from '@/lib/grantChecklist';
import { check, ETL, inRange, OFFICE, PLACES, policyFor } from '@/lib/networkGate';
import { allowed, reach, source, ACTIONS, ROLES } from '@/lib/roleTree';
import { run } from '@/lib/sessionRoles';

describe('grant checklist', () => {
  it('needs the warehouse, database, schema and table to read', () => {
    expect(review('read', []).missing).toEqual(['warehouseUsage', 'databaseUsage', 'schemaUsage', 'tableSelect']);
    expect(review('read', ['warehouseUsage', 'databaseUsage', 'schemaUsage', 'tableSelect'])).toEqual({ missing: [], extra: [] });
  });

  it('lets any schema privilege open the schema', () => {
    expect(review('read', ['warehouseUsage', 'databaseUsage', 'schemaCreate', 'tableSelect'])).toEqual({ missing: [], extra: [] });
    expect(review('create', ['databaseUsage', 'schemaCreate'])).toEqual({ missing: [], extra: [] });
    expect(review('create', ['databaseUsage', 'schemaUsage']).missing).toEqual(['schemaCreate']);
  });

  it('reports privileges the task does not need', () => {
    expect(review('resize', ['warehouseUsage', 'warehouseModify'])).toEqual({ missing: [], extra: ['warehouseUsage'] });
    expect(review('read', [...PRIVILEGES]).extra).toEqual(['warehouseModify', 'schemaCreate', 'tableInsert']);
    for (const task of TASKS) expect(review(task, [...PRIVILEGES]).missing).toEqual([]);
  });

  it('shows every privilege under one object', () => {
    expect(KINDS.flatMap((kind) => [...OBJECTS[kind].privileges])).toEqual([...PRIVILEGES]);
  });
});

describe('role tree', () => {
  it('passes privileges up and not down', () => {
    expect(allowed('ACCOUNTADMIN', true)).toEqual([...ACTIONS]);
    expect(allowed('SYSADMIN', true)).toEqual(['sales', 'finance', 'warehouse']);
    expect(allowed('analyst', true)).toEqual(['sales']);
    expect(allowed('SECURITYADMIN', true)).toEqual(['user', 'grant']);
    expect(allowed('USERADMIN', true)).toEqual(['user']);
  });

  it('hides finance from administrators when the role is not connected', () => {
    expect(allowed('SYSADMIN', false)).not.toContain('finance');
    expect(allowed('ACCOUNTADMIN', false)).not.toContain('finance');
    expect(allowed('accountant', false)).toEqual(['finance']);
    expect(reach('ACCOUNTADMIN', true)).toHaveLength(ROLES.length);
  });

  it('knows who holds each privilege', () => {
    expect(ACTIONS.map(source)).toEqual(['sales_r', 'finance_rw', 'SYSADMIN', 'USERADMIN', 'SECURITYADMIN']);
  });
});

describe('session roles', () => {
  it('adds privileges together for queries', () => {
    expect(run('analyst', 'NONE', 'join')).toBe('denied');
    expect(run('analyst', 'ALL', 'join')).toBe('together');
    expect(run('analyst', 'NONE', 'sales')).toBe('primary');
    expect(run('accountant', 'ALL', 'sales')).toBe('together');
  });

  it('looks only at the primary role for CREATE', () => {
    expect(run('analyst', 'ALL', 'create')).toBe('primaryOnly');
    expect(run('analyst', 'NONE', 'create')).toBe('denied');
    expect(run('accountant', 'NONE', 'create')).toBe('created');
  });
});

describe('sign-in chooser', () => {
  it('separates people, applications and services', () => {
    expect(auth.choose('person', 'cloud', true)).toBe('sso');
    expect(auth.choose('person', 'cloud', false)).toBe('password');
    expect(auth.choose('app', 'cloud', true)).toBe('externalOauth');
    expect(auth.choose('app', 'cloud', false)).toBe('snowflakeOauth');
    expect(auth.choose('service', 'cloud', false)).toBe('workload');
    expect(auth.choose('service', 'server', false)).toBe('keypair');
    expect(auth.choose('service', 'field', true)).toBe('token');
  });
});

describe('network gate', () => {
  it('understands CIDR ranges', () => {
    expect(inRange('203.0.113.255', '203.0.113.0/24')).toBe(true);
    expect(inRange('203.0.114.0', '203.0.113.0/24')).toBe(false);
    expect(inRange('192.0.2.44', '0.0.0.0/0')).toBe(true);
    expect(inRange('198.51.100.8', '198.51.100.7')).toBe(false);
  });

  it('puts the blocked list first and closes the rest', () => {
    expect(check(OFFICE, PLACES.office)).toBe('allowed');
    expect(check(OFFICE, PLACES.guest)).toBe('blocked');
    expect(check(OFFICE, PLACES.cafe)).toBe('notListed');
    expect(check(null, PLACES.cafe)).toBe('open');
  });

  it('uses only the most specific policy', () => {
    expect(policyFor('etl_svc', true, true)).toBe(ETL);
    expect(check(policyFor('etl_svc', true, true), PLACES.office)).toBe('notListed');
    expect(check(policyFor('etl_svc', true, false), PLACES.server)).toBe('notListed');
    expect(policyFor('anna', true, true)).toBe(OFFICE);
    expect(policyFor('anna', false, true)).toBeNull();
  });
});
