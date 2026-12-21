import type { Block } from 'payload'

// This site's own blocks. The template leaves these lists empty and never
// edits this folder, so template updates merge without conflicts.
//
// - Give each block a slug with this site's prefix (acmeTimeline, not
//   timeline), so a block the template adds later can't take the same name.
//   blocks/registry.ts refuses duplicates at startup.
// - Site blocks can use anything shared: fields like linkField, linkGroup
//   and sectionHeaderField, or a shared block's fields.
// - Page blocks get section settings (background, section ID) automatically.
//   One that draws its own full-width band can set
//   `custom: { sectionSettings: false }`.
// - Each block needs a matching Astro component, registered in
//   apps/web/src/components/blocks/site/index.ts under the same slug.

/** Offered in every page type's `layout`, after the shared blocks. */
export const sitePageBlocks: Block[] = []

/** Offered as a Content Layout column, after the shared cell blocks. Each gets a width. */
export const siteCellBlocks: Block[] = []
