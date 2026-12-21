import type { CollectionConfig } from 'payload'

import { publishing } from './publishing'

// Who wrote a post, as visitors see them. Separate from Users on purpose: a
// guest author needs no login, and nothing about an account becomes public.
export const Authors: CollectionConfig = {
  slug: 'authors',
  ...publishing,
  admin: {
    group: 'Shared content',
    useAsTitle: 'name',
    defaultColumns: ['name', 'role', '_status', 'updatedAt'],
    description: 'Changing an author here changes them on every post they wrote.',
  },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', required: true, admin: { width: '50%' } },
        {
          name: 'role',
          type: 'text',
          admin: { width: '50%', description: 'For example, Head of Support.' },
        },
      ],
    },
    { name: 'photo', type: 'upload', relationTo: 'media' },
    {
      name: 'bio',
      type: 'textarea',
      admin: { description: 'Optional. Shown at the end of their posts.' },
    },
  ],
}
