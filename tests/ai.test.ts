import { describe, expect, it } from 'vitest';
import { choose, CHOICES, NEEDS, SQL } from '@/lib/cortexChooser';
import * as inference from '@/lib/inferenceChooser';
import { ACTIONS, code, query, rowsToClient } from '@/lib/lazyFrame';

describe('lazy DataFrame', () => {
  const both = { filter: true, group: true };

  it('sends nothing until there is an action', () => {
    expect(query(both, 'none')).toBeNull();
    expect(rowsToClient(both, 'none')).toBe(0);
    expect(code(both, 'none')).not.toContain('show');
  });

  it('turns all the steps into one query', () => {
    for (const action of ACTIONS.filter((value) => value !== 'none')) {
      const sql = query(both, action)!;
      expect(sql).toContain('WHERE price > 1000');
      expect(sql).toContain('GROUP BY country');
      expect(code(both, action).split('\n').at(-1)).toContain(action);
    }
  });

  it('brings all the rows only with collect()', () => {
    const plain = { filter: false, group: false };
    expect(rowsToClient(plain, 'collect')).toBe(10_000_000);
    expect(rowsToClient({ filter: true, group: false }, 'collect')).toBe(200_000);
    expect(rowsToClient(both, 'collect')).toBe(30);
    expect(rowsToClient(plain, 'show')).toBe(10);
    expect(rowsToClient(plain, 'count')).toBe(1);
    expect(rowsToClient(plain, 'save')).toBe(0);
  });
});

describe('cortex chooser', () => {
  it('takes functions for rows, search for texts and agents for questions', () => {
    expect(choose('rows', 'text')).toBe('functions');
    expect(choose('rows', 'tables')).toBe('ml');
    expect(choose('find', 'text')).toBe('search');
    expect(choose('find', 'tables')).toBe('where');
    expect(choose('ask', 'text')).toBe('agentText');
    expect(choose('ask', 'tables')).toBe('agentTables');
    expect(choose('ask', 'both')).toBe('agentBoth');
  });

  it('falls back when the data does not fit the need', () => {
    expect(choose('find', 'both')).toBe('search');
  });

  it('gives an agent a semantic view for numbers and a search service for texts', () => {
    expect(SQL.agentTables).toContain('semantic_view');
    expect(SQL.agentTables).not.toContain('search_service');
    expect(SQL.agentText).toContain('search_service');
    expect(SQL.agentText).not.toContain('semantic_view');
    expect(SQL.agentBoth).toMatch(/semantic_view[^]*search_service/);
  });

  it('has an example for every path', () => {
    for (const need of NEEDS) for (const data of CHOICES[need]) expect(SQL[choose(need, data)]).toBeTruthy();
  });
});

describe('where a model predicts', () => {
  it('uses a warehouse only for rows of a table and a small model without GPU', () => {
    expect(inference.choose('table', [])).toBe('warehouse');
    expect(inference.choose('table', ['gpu'])).toBe('serviceSql');
    expect(inference.choose('table', ['large'])).toBe('serviceSql');
  });

  it('answers requests from a service and reads files in a job', () => {
    expect(inference.choose('request', [])).toBe('serviceRest');
    expect(inference.choose('files', ['gpu', 'large'])).toBe('job');
  });
});
