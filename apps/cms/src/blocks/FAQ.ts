import type { Block } from 'payload'

import { sectionHeaderField } from '../fields/sectionHeader'

// Questions that open to show their answers. They come from the FAQs
// collection, so one answer can appear on several pages and is edited once.
export const FAQ: Block = {
  slug: 'faq',
  labels: { singular: 'FAQ', plural: 'FAQs' },
  fields: [
    sectionHeaderField(),
    {
      name: 'faqs',
      type: 'relationship',
      label: 'Questions',
      relationTo: 'faqs',
      hasMany: true,
      required: true,
      admin: {
        isSortable: true,
        description:
          'Pick from FAQs or add new ones here, and drag to reorder. The site shows published ones.',
      },
    },
  ],
}
