import { describe, expect, it } from 'vitest';
import { answerFrom, EVENTS, type Event, type Repeat } from '@/lib/cacheSimulator';

const source = (repeat: Repeat, ...events: Event[]) => answerFrom(repeat, new Set(events)).source;

describe('where an answer comes from', () => {
  it('reuses a result whatever the user and the warehouse', () => {
    expect(source('same', 'user', 'suspended', 'warehouse')).toBe('result');
  });

  it('answers COUNT(*) from metadata in any case', () => {
    expect(source('count', ...EVENTS)).toBe('metadata');
  });

  it('falls back to the warehouse cache only while it is warm', () => {
    for (const repeat of ['case', 'other', 'random'] as const) expect(source(repeat)).toBe('disk');
    expect(source('same', 'disabled')).toBe('disk');
    expect(source('same', 'late')).toBe('disk');
    expect(source('same', 'changed')).toBe('mixed');
    expect(source('same', 'changed', 'suspended')).toBe('storage');
    expect(source('other', 'warehouse')).toBe('storage');
  });

  it('lists every reason', () => {
    expect(answerFrom('case', new Set(['changed', 'disabled'])).blockers).toEqual(['text', 'changed', 'disabled']);
  });
});
