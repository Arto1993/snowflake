import { describe, expect, it } from 'vitest';
import { AGES, AUTHORS, queryAccess, VIEWER_ROLES } from '@/lib/queryAccess';
import { snowCommand, sqlText, type Extra } from '@/lib/snowCommand';

describe('query history access', () => {
  it('always shows your own recent query and its result', () => {
    for (const role of VIEWER_ROLES) {
      expect(queryAccess('me', 'hour', role)).toEqual({ listed: 'yes', result: true });
    }
  });

  it('shows a colleague’s query only to a role with rights', () => {
    expect(queryAccess('colleague', 'hour', 'plain').listed).toBe('hidden');
    expect(queryAccess('colleague', 'hour', 'monitor').listed).toBe('yes');
    expect(queryAccess('colleague', 'hour', 'admin').listed).toBe('yes');
  });

  it('never opens a colleague’s result, even to ACCOUNTADMIN', () => {
    for (const age of AGES) {
      for (const role of VIEWER_ROLES) expect(queryAccess('colleague', age, role).result).toBe(false);
    }
  });

  it('drops everything older than 14 days from the page', () => {
    for (const author of AUTHORS) {
      for (const role of VIEWER_ROLES) expect(queryAccess(author, 'month', role).listed).toBe('old');
    }
  });
});

describe('snow command', () => {
  const extras = (...list: Extra[]) => new Set(list);

  it('changes only the name of the program in a plain request', () => {
    expect(snowCommand('snow', 'file', extras())).toBe('snow sql \\\n  -f report.sql');
    expect(snowCommand('snowsql', 'file', extras())).toBe('snowsql \\\n  -f report.sql');
    expect(snowCommand('snow', 'query', extras('connection'))).toBe(
      'snow sql \\\n  -q "SELECT COUNT(*) FROM shop.sales.orders" \\\n  -c dev',
    );
  });

  it('writes variables in the style of each client', () => {
    expect(sqlText('snow', true)).toContain('<% db %>.sales');
    expect(sqlText('snowsql', true)).toContain('&{db}.sales');
    expect(snowCommand('snowsql', 'query', extras('variable'))).toContain('-o variable_substitution=true');
    expect(snowCommand('snow', 'query', extras('variable'))).not.toContain('variable_substitution');
  });

  it('never gives -o to Snowflake CLI', () => {
    const command = snowCommand('snow', 'query', extras('connection', 'variable', 'csv'));
    expect(command).toContain('--format CSV');
    expect(command).not.toMatch(/ -o /);
  });
});
