import type { Block } from 'payload'

import { sectionHeaderField } from '../fields/sectionHeader'

// A form from the Forms collection.
export const Form: Block = {
  slug: 'form',
  labels: { singular: 'Form', plural: 'Forms' },
  fields: [
    sectionHeaderField(),
    {
      name: 'form',
      type: 'relationship',
      relationTo: 'forms',
      required: true,
      admin: { description: 'The site shows it once it’s published.' },
    },
  ],
}
