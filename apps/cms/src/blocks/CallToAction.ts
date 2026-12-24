import type { Block } from 'payload'

import { sectionHeaderField } from '../fields/sectionHeader'

// A closing band: a section header on its own, with a heading it can't go
// without. It gets more space than other sections (apps/web/src/lib/sections.ts).
export const CallToAction: Block = {
  slug: 'callToAction',
  labels: { singular: 'Call to Action', plural: 'Calls to Action' },
  fields: [sectionHeaderField({ requireHeading: true, layout: 'center' })],
}
