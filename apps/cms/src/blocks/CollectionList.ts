import type { Block, Condition, Where } from 'payload'

import { sectionHeaderField } from '../fields/sectionHeader'
import { offeredOptions } from '../site'

type Siblings = { source?: string | null; picked?: unknown[] | null } | undefined

const nothingPicked = (siblings: Siblings) => !siblings?.picked?.length
const whenAutomatic: Condition = (_, siblings: Siblings) => nothingPicked(siblings)

// Cards for posts or projects: the newest, or ones picked by hand. A "View
// all" button is a link in the section header.
export const CollectionList: Block = {
  slug: 'collectionList',
  labels: { singular: 'Collection List', plural: 'Collection Lists' },
  fields: [
    sectionHeaderField(),
    {
      type: 'row',
      fields: [
        {
          name: 'source',
          type: 'select',
          label: 'Show',
          required: true,
          defaultValue: 'posts',
          options: [
            { label: 'Posts', value: 'posts' },
            { label: 'Projects', value: 'projects' },
          ],
          filterOptions: offeredOptions,
          admin: { width: '50%', isClearable: false },
        },
        {
          name: 'limit',
          type: 'number',
          label: 'How many',
          defaultValue: 3,
          min: 1,
          max: 12,
          admin: { width: '50%', condition: whenAutomatic },
        },
      ],
    },
    {
      name: 'category',
      type: 'relationship',
      relationTo: 'categories',
      admin: {
        condition: (_, siblings: Siblings) =>
          siblings?.source !== 'projects' && nothingPicked(siblings),
        description: 'Optional. Leave empty for posts in every category.',
      },
    },
    {
      name: 'picked',
      type: 'relationship',
      label: 'Pick by hand',
      relationTo: ['posts', 'projects'],
      hasMany: true,
      maxRows: 12,
      // Matching nothing, rather than returning false: for a field with several
      // collections, Payload only applies false in the admin, not on save.
      filterOptions: ({ relationTo, siblingData }): Where =>
        relationTo === ((siblingData as Siblings)?.source ?? 'posts')
          ? { _status: { equals: 'published' } }
          : { id: { exists: false } },
      admin: {
        isSortable: true,
        description: 'Optional. Drag to set the order. Leave empty to show the newest.',
      },
    },
  ],
}
