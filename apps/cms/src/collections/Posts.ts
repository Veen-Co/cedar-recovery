import { Callout } from '../blocks/Callout'
import { postEditor } from '../fields/bodyEditor'
import { urlField } from '../fields/urlField'
import { createPageType } from './createPageType'

export const Posts = createPageType({
  slug: 'posts',
  admin: {
    defaultColumns: ['title', 'categories', 'publishedDate', '_status'],
  },
  layout: false,
  sidebar: [
    {
      name: 'publishedDate',
      type: 'date',
      admin: {
        position: 'sidebar',
        description: 'Filled in when first published, if left empty.',
      },
      hooks: {
        // Posts are listed by this date, and Postgres sorts an empty one first.
        beforeChange: [
          ({ siblingData, value }) =>
            siblingData._status === 'published' && !value ? new Date().toISOString() : value,
        ],
      },
    },
    {
      name: 'authors',
      type: 'relationship',
      relationTo: 'authors',
      hasMany: true,
      admin: {
        position: 'sidebar',
        isSortable: true,
        description: 'Optional. The site shows published ones, in this order.',
      },
    },
    {
      name: 'categories',
      type: 'relationship',
      relationTo: 'categories',
      hasMany: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'relatedPosts',
      type: 'relationship',
      relationTo: 'posts',
      hasMany: true,
      maxRows: 3,
      // A new post has no ID yet, so there's nothing to leave out.
      filterOptions: ({ id }) => ({
        _status: { equals: 'published' },
        ...(id ? { id: { not_equals: id } } : {}),
      }),
      admin: {
        position: 'sidebar',
        isSortable: true,
        description: 'Optional, up to 3. Leave empty for the newest in the same categories.',
      },
    },
  ],
  contentFields: [
    {
      name: 'summary',
      type: 'textarea',
      required: true,
      admin: {
        description:
          'Shown on post cards. For link-only posts (no body below), this is the entire visible content alongside the external link.',
      },
    },
    {
      name: 'body',
      type: 'richText',
      editor: postEditor(),
      admin: {
        description: 'Leave empty for a link-only post.',
      },
    },
    {
      // Always off-site (e.g. a PDF), so a plain URL rather than linkField.
      name: 'externalLink',
      type: 'group',
      admin: {
        description: 'Set this to make the post a link-out to an external resource (e.g. a PDF).',
      },
      fields: [urlField('url'), { name: 'label', type: 'text' }],
    },
  ],
  tabs: [
    {
      label: 'Sidebar',
      fields: [
        {
          name: 'sidebar',
          type: 'blocks',
          blocks: [Callout],
          admin: {
            description: 'Extensible sidebar content — add new block types here over time.',
          },
        },
      ],
    },
  ],
})
