import type { CollectionConfig } from 'payload'

import { publishing } from './publishing'

// Quotes, written once and picked by any Testimonials section.
export const Testimonials: CollectionConfig = {
  slug: 'testimonials',
  ...publishing,
  admin: {
    group: 'Shared content',
    useAsTitle: 'name',
    defaultColumns: ['name', 'title', '_status', 'updatedAt'],
    description: 'Changing a quote here changes it on every page that shows it.',
  },
  fields: [
    {
      name: 'quote',
      type: 'textarea',
      required: true,
      admin: { description: 'Their words, without quotation marks.' },
    },
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', required: true, admin: { width: '50%' } },
        {
          name: 'title',
          type: 'text',
          admin: { width: '50%', description: 'For example, CFO at Acme.' },
        },
      ],
    },
    { name: 'photo', type: 'upload', relationTo: 'media' },
  ],
}
