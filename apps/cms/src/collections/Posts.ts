import type { TextFieldSingleValidation, UploadFieldSingleValidation } from 'payload'
import { upload as validateUpload } from 'payload/shared'

import { Callout } from '../blocks/Callout'
import { postEditor } from '../fields/bodyEditor'
import { validateUrl } from '../fields/urlField'
import { createPageType } from './createPageType'

// A custom validate replaces Payload's `required`, so each resource field
// checks for an empty value itself, and only for the type that needs it.
const resourceType = (siblingData: unknown) => (siblingData as { type?: string } | undefined)?.type

const validateResourceUrl: TextFieldSingleValidation = (value, args) =>
  resourceType(args.siblingData) === 'external' && !value
    ? 'Add the link, or choose None.'
    : validateUrl(value, args)

const validateResourceDocument: UploadFieldSingleValidation = async (value, args) => {
  const base = await validateUpload(value, args)
  if (base !== true) return base
  return resourceType(args.siblingData) === 'document' && !value
    ? 'Choose a document, or choose None.'
    : true
}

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
    // A post can point at a file: a PDF in Documents, or one hosted elsewhere
    // that the site may link to but not copy. The title, summary and
    // categories stay on the post either way. Both open in a new tab, and the
    // button's text is set once in Site Settings, so neither is per post.
    // apps/web/src/lib/resource.ts decides what a card opens from this.
    {
      name: 'resource',
      type: 'group',
      label: 'Resource',
      admin: { position: 'sidebar' },
      fields: [
        {
          name: 'type',
          type: 'radio',
          label: false,
          defaultValue: 'none',
          options: [
            { label: 'None', value: 'none' },
            { label: 'External link', value: 'external' },
            { label: 'Document', value: 'document' },
          ],
          admin: {
            description:
              'An external link replaces the post: its card opens the link and the body is hidden. A document shows as a button on the post, and a post with no body opens it straight from its card.',
          },
        },
        {
          // urlField's check, plus the required-for-this-type one above.
          name: 'url',
          type: 'text',
          label: 'URL',
          validate: validateResourceUrl,
          admin: {
            condition: (_, sibling) => sibling?.type === 'external',
            description: 'Where the file is hosted, e.g. https://example.org/worksheet.pdf.',
          },
        },
        {
          name: 'document',
          type: 'upload',
          relationTo: 'documents',
          validate: validateResourceDocument,
          admin: { condition: (_, sibling) => sibling?.type === 'document' },
        },
      ],
    },
  ],
  contentFields: [
    {
      name: 'summary',
      type: 'textarea',
      required: true,
      admin: {
        description:
          'Shown on post cards. For a post with no body, it’s all a visitor reads before opening the resource.',
      },
    },
    {
      name: 'body',
      type: 'richText',
      editor: postEditor(),
      admin: {
        // Never shown for an external link: its card goes straight there.
        condition: (data) => data?.resource?.type !== 'external',
        description: 'Leave empty for a post that only offers its document.',
      },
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
