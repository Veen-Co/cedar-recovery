import type { Block, BlocksField, SelectField } from 'payload'

// What this site leaves out of the template. Only the admin hides these: their
// tables stay, so the schema matches the template's and its later migrations
// apply here unchanged. To bring one back, delete its line.
//
// Forms are out on purpose. A submission holds a visitor's personal details,
// and this site is for sharing resources without collecting any.
const unused = {
  documents: ['projects', 'projects-page', 'testimonials', 'forms', 'form-submissions'],
  blocks: ['form', 'testimonials'],
  options: ['projects'],
}

/** For each collection and global in payload.config.ts. */
export const hideUnused = <T extends { slug: string; admin?: object }>(config: T): T =>
  unused.documents.includes(config.slug)
    ? { ...config, admin: { ...config.admin, hidden: true } }
    : config

/**
 * The blocks editors can add to a page. Scripts have no user and get them all,
 * so the template's sample content and its tests still work.
 */
export const offeredBlocks =
  (blocks: Block[]): BlocksField['filterOptions'] =>
  ({ user }) =>
    user ? blocks.map(({ slug }) => slug).filter((slug) => !unused.blocks.includes(slug)) : true

/** The same, for a select that lists content types: link targets, Collection List. */
export const offeredOptions: SelectField['filterOptions'] = ({ options, req }) =>
  req.user
    ? options.filter(
        (option) => !unused.options.includes(typeof option === 'string' ? option : option.value),
      )
    : options
