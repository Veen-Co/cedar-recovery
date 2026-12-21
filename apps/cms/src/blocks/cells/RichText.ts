import type { Block } from 'payload'

import { bodyEditor } from '../../fields/bodyEditor'
import { linkGroup } from '../../fields/link'

export const RichText: Block = {
  slug: 'richText',
  labels: { singular: 'Rich Text', plural: 'Rich Text' },
  fields: [
    { name: 'content', type: 'richText', label: false, editor: bodyEditor() },
    linkGroup({ maxRows: 2, appearance: true }),
  ],
}
