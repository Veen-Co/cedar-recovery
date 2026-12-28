import type { Block } from 'payload'

import { cardFields } from '../fields/card'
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
      fields: cardFields(),
    },
  ],
}
