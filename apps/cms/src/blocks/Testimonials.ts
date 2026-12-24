import type { Block } from 'payload'

import { sectionHeaderField } from '../fields/sectionHeader'

// Quotes from the Testimonials collection, as a grid or one at a time.
export const Testimonials: Block = {
  slug: 'testimonials',
  labels: { singular: 'Testimonials', plural: 'Testimonials' },
  fields: [
    sectionHeaderField(),
    {
      name: 'layout',
      type: 'select',
      defaultValue: 'grid',
      options: [
        { label: 'Grid', value: 'grid' },
        { label: 'Carousel', value: 'carousel' },
      ],
      admin: { isClearable: false },
    },
    {
      name: 'testimonials',
      type: 'relationship',
      label: 'Quotes',
      relationTo: 'testimonials',
      hasMany: true,
      required: true,
      admin: {
        isSortable: true,
        description:
          'Pick from Testimonials or add new ones here, and drag to reorder. The site shows published ones.',
      },
    },
  ],
}
