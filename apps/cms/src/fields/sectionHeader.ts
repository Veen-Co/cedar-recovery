import type { GroupField } from 'payload'

import { headlineEditor, headlineHelp } from './headlineEditor'
import { linkGroup } from './link'

// The heading area every section opens with: eyebrow, heading, intro, and up
// to two links. Shared, so every block (a site's own included) starts the
// same way and edits the same way. Everything is optional unless the block
// says otherwise; an empty header renders nothing.
// apps/web/src/components/blocks/SectionHeader.astro draws it.
export const headerLayouts = [
  { label: 'Left', value: 'left' },
  { label: 'Centered', value: 'center' },
  { label: 'Right', value: 'right' },
  { label: 'Split (intro beside the heading)', value: 'split' },
] as const

export interface SectionHeaderOptions {
  /** Refuse a section with no heading. Default `false`. */
  requireHeading?: boolean
  /** Starting layout. Default `left`. */
  layout?: (typeof headerLayouts)[number]['value']
}

export function sectionHeaderField({
  requireHeading = false,
  layout = 'left',
}: SectionHeaderOptions = {}): GroupField {
  return {
    name: 'header',
    type: 'group',
    label: 'Section header',
    fields: [
      {
        type: 'row',
        fields: [
          { name: 'eyebrow', type: 'text', admin: { width: '50%' } },
          {
            name: 'layout',
            type: 'select',
            defaultValue: layout,
            options: [...headerLayouts],
            enumName: 'enum_section_header_layout',
            admin: { width: '50%', isClearable: false },
          },
        ],
      },
      {
        name: 'heading',
        type: 'richText',
        required: requireHeading,
        editor: headlineEditor(),
        admin: { description: headlineHelp },
      },
      { name: 'intro', type: 'textarea' },
      linkGroup({ maxRows: 2, appearance: true }),
    ],
  }
}
