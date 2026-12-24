import type { Block } from 'payload'

/** Joins shared and site blocks, refusing a slug used twice. */
export function withSiteBlocks(list: string, shared: Block[], site: Block[]): Block[] {
  const seen = new Set<string>()
  for (const { slug } of [...shared, ...site]) {
    if (seen.has(slug)) {
      throw new Error(
        `Two ${list} blocks use the slug "${slug}". Give the site block in blocks/site/ its own, prefixed slug.`,
      )
    }
    seen.add(slug)
  }
  return [...shared, ...site]
}
