import { describe, expect, it } from 'vitest'

import { excerpt, nestedSummary } from '@/admin/RowLabel/excerpt'

const rich = (...lines: string[]) => ({
  root: {
    type: 'root',
    children: lines.map((text) => ({ type: 'paragraph', children: [{ type: 'text', text }] })),
  },
})

const columns = {
  name: 'cells',
  singular: 'Column',
  plural: 'Columns',
  labels: { richTextCell: 'Rich text', mediaCell: 'Media' },
}

describe('admin row labels', () => {
  it('reads a two-line headline in full', () => {
    expect(excerpt({ title: rich('Big Decisions Deserve', 'Better Information') })).toBe(
      'Big Decisions Deserve Better Information',
    )
  })

  it('prefers a column’s text to its button label', () => {
    expect(
      excerpt({
        richText: rich('Intentionally Thoughtful People'),
        link: { label: 'Get to Know Us' },
      }),
    ).toBe('Intentionally Thoughtful People')
  })

  it('still falls back to a link label when there is no text', () => {
    expect(excerpt({ link: { label: 'Contact' } })).toBe('Contact')
  })

  it('summarizes columns from the first one with text', () => {
    const data = {
      cells: [
        { blockType: 'mediaCell', media: 3 },
        { blockType: 'richTextCell', richText: rich('Helping CFOs') },
      ],
    }
    expect(nestedSummary(data, columns)).toBe('2 columns · Rich text: Helping CFOs')
  })

  it('cuts long labels short', () => {
    expect(excerpt({ title: 'x'.repeat(80) })).toMatch(/^x{50}…$/)
  })
})
