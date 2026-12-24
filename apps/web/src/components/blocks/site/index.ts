// This site's own block components, keyed by block slug. They match the
// lists in apps/cms/src/blocks/site/index.ts. The template leaves these empty
// and never edits this folder.
//
// A site component can import anything shared: primitives (Button,
// Container, Prose, Card, Carousel), SectionHeader, and lib/links.
//
//   import AcmeTimeline from './AcmeTimeline.astro'
//   export const siteBlocks = { acmeTimeline: AcmeTimeline }
//
// Each component receives the block's fields as props. A page block renders
// inside a <section> that already has its background, ID and vertical spacing,
// so start from a Container, not another <section>.

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type BlockComponent = (props: any) => any

/** Page blocks: rendered by PageBlockRenderer for slugs it doesn't know. */
export const siteBlocks: Record<string, BlockComponent> = {}

/** Cell blocks: rendered by ContentLayout for slugs it doesn't know. */
export const siteCellBlocks: Record<string, BlockComponent> = {}
