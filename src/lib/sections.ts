export type Section = { id: string; title: string };

/** Lists the `<Section id="…" title="…">` blocks of a lesson, in order. */
export type Extra = { id: string; title: string };

/**
 * Lists the `<Beyond id="…" title="…">` notes of a lesson: things worth knowing that the exam
 * doesn't ask. No question may point at them.
 */
export function readExtras(mdx: string): Extra[] {
  return [...mdx.matchAll(/<Beyond id="([^"]+)" title="([^"]+)">/g)].map((match) => ({
    id: match[1]!,
    title: match[2]!,
  }));
}

export function readSections(mdx: string): Section[] {
  return [...mdx.matchAll(/<Section id="([^"]+)" title="([^"]+)">/g)].map((match) => ({
    id: match[1]!,
    title: match[2]!,
  }));
}
