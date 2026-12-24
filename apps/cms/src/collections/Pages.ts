import type { CollectionBeforeDeleteHook, CollectionConfig } from 'payload'
import { APIError } from 'payload'

import { createPageType } from './createPageType'
import { pagePath, validateParent } from './routes'

// The site would lose the start of its children's URLs.
const keepParents: CollectionBeforeDeleteHook = async ({ id, req }) => {
  const { docs, totalDocs } = await req.payload.find({
    collection: 'pages',
    where: { parent: { equals: id } },
    depth: 0,
    limit: 3,
    select: { title: true },
    req,
  })
  if (totalDocs === 0) return
  const names = docs.map((doc) => `"${doc.title}"`).join(', ')
  throw new APIError(
    `${totalDocs === 1 ? 'A page sits' : `${totalDocs} pages sit`} under this one (${names}${totalDocs > docs.length ? ', …' : ''}). Move or delete ${totalDocs === 1 ? 'it' : 'them'} first.`,
    400,
    undefined,
    true,
  )
}

const base = createPageType({
  slug: 'pages',
  admin: { defaultColumns: ['title', 'path', '_status'] },
  // Pages under different parents can share a slug: /services/support and
  // /products/support. validateRootSlug refuses a real clash.
  uniqueSlug: false,
  sidebar: [
    {
      name: 'parent',
      type: 'relationship',
      label: 'Parent page',
      relationTo: 'pages',
      // Only published pages, since the parent's slug starts this page's URL.
      filterOptions: ({ id }) => ({
        _status: { equals: 'published' },
        ...(id ? { id: { not_equals: id } } : {}),
      }),
      validate: validateParent,
      admin: {
        position: 'sidebar',
        description:
          'Optional. Puts this page under another: /services/support. Changing it changes this page’s URL, and those of pages under it.',
      },
    },
    {
      // Worked out on every read rather than stored, so moving or renaming a
      // parent can't leave the pages under it with an old URL.
      name: 'path',
      type: 'text',
      label: 'URL',
      virtual: true,
      admin: { position: 'sidebar', readOnly: true, description: 'Updates when you save.' },
      hooks: { afterRead: [({ siblingData, req }) => pagePath(siblingData, req)] },
    },
  ],
})

export const Pages: CollectionConfig = {
  ...base,
  // A link only needs the path, and working that out needs the other two.
  defaultPopulate: { ...base.defaultPopulate, path: true },
  forceSelect: { slug: true, parent: true },
  hooks: { ...base.hooks, beforeDelete: [keepParents] },
}
