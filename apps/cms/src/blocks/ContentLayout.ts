import type { Block } from 'payload'

import { validateCellsFitRow } from '../fields/cellWidth'
import { sectionHeaderField } from '../fields/sectionHeader'
import { cellBlocks } from './cells'

// The general-purpose section: a header above one row of 1–4 columns. Each
// column is a cell block (blocks/cells/) with a width. On wide screens they
// always stay on one row, never wrapping, and stack on narrow ones.
export const ContentLayout: Block = {
  slug: 'contentLayout',
  labels: { singular: 'Content Layout', plural: 'Content Layouts' },
  fields: [
    sectionHeaderField(),
    {
      name: 'cells',
      type: 'blocks',
      label: 'Columns',
      labels: { singular: 'Column', plural: 'Columns' },
      blocks: cellBlocks,
      required: true,
      maxRows: 4,
      validate: validateCellsFitRow,
      admin: {
        description: 'One row: columns share it equally unless given a width.',
        initCollapsed: true,
      },
    },
  ],
}
