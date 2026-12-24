import type { Block, BlocksFieldValidation } from 'payload'
import { blocks as defaultBlocksValidate } from 'payload/shared'

// Widths for the columns of a one-row layout, in 24ths of the row.
// apps/web/src/lib/cellLayout.ts uses the same values, so change them together.
export const cellWidths = {
  '1/4': 6,
  '1/3': 8,
  '5/12': 10,
  '1/2': 12,
  '2/3': 16,
  '3/4': 18,
} as const

const ROW = 24
// An "equal" column needs at least this much of the row left to share.
const MIN_EQUAL = 3

/** A copy of a cell block with a width added, so no cell block declares its own. */
export const withCellWidth = (block: Block): Block => ({
  ...block,
  fields: [
    {
      name: 'width',
      type: 'select',
      defaultValue: 'equal',
      options: [
        { label: 'Equal', value: 'equal' },
        ...Object.keys(cellWidths).map((value) => ({ label: value, value })),
      ],
      enumName: 'enum_cell_width',
      admin: { isClearable: false },
    },
    ...block.fields,
  ],
})

export const validateCellsFitRow: BlocksFieldValidation = async (value, args) => {
  // Payload's own check (required, maxRows) first: a custom validate replaces
  // it. Unlike most, the one for blocks is async.
  const base = await defaultBlocksValidate(value, args)
  // While editing, the admin passes a row count, not rows. The check waits for save.
  if (base !== true || !Array.isArray(value)) return base
  let fixed = 0
  let equal = 0
  for (const { width } of value as { width?: string | null }[]) {
    const span = cellWidths[width as keyof typeof cellWidths]
    if (span) fixed += span
    else equal += 1
  }
  return fixed > ROW || (equal > 0 && ROW - fixed < equal * MIN_EQUAL)
    ? "These widths don't fit in one row. Make a column narrower, or set one to Equal."
    : true
}
