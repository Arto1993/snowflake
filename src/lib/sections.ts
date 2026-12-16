export type Section = { id: string; title: string };

/** Lists the `<Section id="…" title="…">` blocks of a lesson, in order. */
export function readSections(mdx: string): Section[] {
  return [...mdx.matchAll(/<Section id="([^"]+)" title="([^"]+)">/g)].map((match) => ({
    id: match[1]!,
    title: match[2]!,
  }));
}
