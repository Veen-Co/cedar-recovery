import type { Block, FieldHook, GroupField, TextFieldSingleValidation } from 'payload'
import { text as defaultTextValidate } from 'payload/shared'

// What editors can set on a page section, whatever the block: its background
// and an anchor to link to. Spacing is set in code by block type
// (apps/web/src/lib/sections.ts), so pages keep one rhythm.

// Backgrounds are roles, not colors: each site decides what they look like in
// apps/web/src/styles/global.css (.surface-*), so a rebrand or a new site
// never touches the database. Add one in both places.
export const surfaces = [
  { label: 'Default', value: 'default' },
  { label: 'Muted', value: 'muted' },
  { label: 'Dark', value: 'dark' },
  { label: 'Tint', value: 'tint' },
] as const

// Shared with linkField's Section ID, so anything an editor can link to is
// something a section can be called.
const ANCHOR = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

/** Takes "#Pricing " as typed and stores "pricing". */
export const normalizeAnchor: FieldHook = ({ value }) =>
  typeof value === 'string' ? value.trim().replace(/^#/, '').toLowerCase() : value

export const validateAnchor: TextFieldSingleValidation = (value, args) => {
  // Payload's own check first: a custom validate replaces it.
  const base = defaultTextValidate(value, args)
  if (base !== true || !value) return base
  return (
    ANCHOR.test(value.trim().replace(/^#/, '').toLowerCase()) ||
    'Use letters, numbers and single hyphens, e.g. pricing or our-team.'
  )
}

const sectionSettings = (): GroupField => ({
  name: 'section',
  type: 'group',
  label: 'Section settings',
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'surface',
          type: 'select',
          label: 'Background',
          defaultValue: 'default',
          options: [...surfaces],
          // One Postgres enum for every block, so adding a background is one
          // change rather than one per table.
          enumName: 'enum_section_surface',
          admin: { width: '50%', isClearable: false },
        },
        {
          name: 'anchorId',
          type: 'text',
          label: 'Section ID',
          hooks: { beforeValidate: [normalizeAnchor] },
          validate: validateAnchor,
          admin: {
            width: '50%',
            description: 'Lets links jump here: "pricing" makes /this-page#pricing work.',
          },
        },
      ],
    },
  ],
})

/**
 * A copy of a block with section settings added. A block that draws its own
 * full-width band can opt out with `custom: { sectionSettings: false }`.
 */
export const withSectionSettings = (block: Block): Block =>
  block.custom?.sectionSettings === false
    ? block
    : { ...block, fields: [...block.fields, sectionSettings()] }
