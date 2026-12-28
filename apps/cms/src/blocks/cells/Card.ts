import type { Block } from 'payload'

import { cardFields } from '../../fields/card'

// One card as a column, for a row that mixes cards with text or images, or
// sets their widths: four cards at 1/4 sit in one row, where Card Grid would
// wrap them three and one.
export const Card: Block = {
  slug: 'card',
  labels: { singular: 'Card', plural: 'Cards' },
  fields: cardFields(),
}
