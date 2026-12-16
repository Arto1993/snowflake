import { describe, expect, it } from 'vitest';
import en from '../messages/en.json';
import hy from '../messages/hy.json';
import ru from '../messages/ru.json';

type Tree = { [key: string]: string | Tree };

function flatten(tree: Tree, prefix = ''): Record<string, string> {
  return Object.entries(tree).reduce<Record<string, string>>((all, [key, value]) => {
    const path = prefix + key;
    return typeof value === 'string'
      ? { ...all, [path]: value }
      : { ...all, ...flatten(value, `${path}.`) };
  }, {});
}

/** Names of the ICU arguments used in a message, ignoring the text inside plural branches. */
const args = (text: string) =>
  [...new Set([...text.matchAll(/\{(\w+)(?=[,}])/g)].map((match) => match[1]))].sort();

const english = flatten(en);

describe.each([
  ['hy', flatten(hy)],
  ['ru', flatten(ru)],
])('%s messages', (_, translated) => {
  it('has the same keys as English', () => {
    expect(Object.keys(translated).sort()).toEqual(Object.keys(english).sort());
  });

  it('has no empty text and keeps every placeholder', () => {
    for (const [key, text] of Object.entries(translated)) {
      expect(text.trim(), key).not.toBe('');
      expect(args(text), key).toEqual(args(english[key]!));
    }
  });
});
