import type { Field } from 'payload'

import { linkField } from './link'

/**
 * What a hand-made card holds, shared by Card Grid's cards and the Card column
 * in Content Layout so the two can't drift apart. A post's card is worked out
 * from the post instead (apps/web/src/lib/cards.ts), but every card is drawn
 * by the same Card.astro, so they all look alike.
 */
export const cardFields = (): Field[] => [
  { name: 'image', type: 'upload', relationTo: 'media' },
  { name: 'title', type: 'text', required: true },
  { name: 'text', type: 'textarea' },
  linkField({ withLabel: false }),
]
