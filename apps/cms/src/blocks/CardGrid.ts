import type { Block } from 'payload'

import { linkField } from '../fields/link'
import { sectionHeaderField } from '../fields/sectionHeader'

// Cards typed in by hand: features, services, team members. For cards that
// come from Posts or Projects, use Collection List.
export const CardGrid: Block = {
  slug: 'cardGrid',
  labels: { singular: 'Card Grid', plural: 'Card Grids' },
  fields: [
    sectionHeaderField(),
    {
      name: 'cards',
      type: 'array',
      labels: { singular: 'Card', plural: 'Cards' },
      required: true,
      minRows: 1,
      admin: { initCollapsed: true },
      fields: [
        { name: 'image', type: 'upload', relationTo: 'media' },
        { name: 'title', type: 'text', required: true },
        { name: 'text', type: 'textarea' },
        // The card's title is the link text.
        linkField({ withLabel: false }),
      ],
    },
  ],
}
