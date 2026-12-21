import type {
  CollectionSlug,
  PayloadRequest,
  RelationshipFieldSingleValidation,
  TextFieldSingleValidation,
  Where,
} from 'payload'
import {
  relationship as defaultRelationshipValidate,
  text as defaultTextValidate,
} from 'payload/shared'

// URL layout, shared with apps/web/src/lib/links.ts (its `routes`) and
// apps/web/src/pages/. Keep them in step.
//
// Collections served at the site root, /<slug>. Their slugs share one URL
// space, so a slug used in one can't be used in another. Pages can also sit
// under another page, at /<parent>/<slug>.
export const rootCollections = ['pages', 'utility-pages'] as const satisfies CollectionSlug[]

// First path segments apps/web already uses for its own routes and files. A
// root page with one of these slugs would collide with them.
export const reservedRootSlugs = ['posts', 'category', 'projects', '_astro', '404']

// Deep enough for any real site. Mostly it stops a loop of parents, which
// only a draft can hold, from running forever.
const MAX_LEVELS = 5

type Id = number | string
const idOf = (ref: unknown): Id | undefined =>
  typeof ref === 'object' && ref !== null
    ? (ref as { id?: Id }).id
    : ((ref as Id | null | undefined) ?? undefined)

/** The live pages above one, nearest first. */
async function ancestors(parent: unknown, req: PayloadRequest) {
  const found: { id: Id; slug?: string | null }[] = []
  let next = idOf(parent)
  while (next !== undefined && found.length <= MAX_LEVELS) {
    const page = await req.payload.findByID({
      collection: 'pages',
      id: next,
      depth: 0,
      disableErrors: true,
      overrideAccess: true,
      // Not `path`: reading that would call this again for every level.
      select: { slug: true, parent: true },
      req,
    })
    if (!page) break
    found.push(page)
    next = idOf(page.parent)
  }
  return found
}

/** A page's URL path, from its own slug and those of the pages above it. */
export async function pagePath(
  page: { slug?: string | null; parent?: unknown },
  req: PayloadRequest,
): Promise<string | undefined> {
  if (!page.slug) return undefined
  const above = await ancestors(page.parent, req)
  return ['', ...above.map(({ slug }) => slug).reverse(), page.slug].join('/')
}

/** Validation for a page's parent: no loops, and not endlessly deep. */
export const validateParent: RelationshipFieldSingleValidation = async (value, args) => {
  // Payload's own check first: a custom validate replaces it.
  const base = await defaultRelationshipValidate(value, args)
  if (base !== true || !value) return base
  const above = await ancestors(value, args.req)
  if (args.id && above.some(({ id }) => id === args.id)) {
    return 'That page is already under this one. Choose another parent.'
  }
  return above.length < MAX_LEVELS || `Pages can only be ${MAX_LEVELS} levels deep.`
}

/** Validation for the slug of a collection in rootCollections. */
export const validateRootSlug =
  (collection: (typeof rootCollections)[number]): TextFieldSingleValidation =>
  async (value, args) => {
    // Payload's own check (required) first: a custom validate replaces it.
    const base = defaultTextValidate(value, args)
    if (base !== true) return base
    if (!value) return true
    const { req, id } = args
    const parent =
      collection === 'pages' ? idOf((args.data as { parent?: unknown }).parent) : undefined

    if (!parent && reservedRootSlugs.includes(value)) {
      return `"${value}" is used by the site itself (/${value}). Choose another slug.`
    }
    for (const other of parent ? (['pages'] as const) : rootCollections) {
      const where: Where = {
        slug: { equals: value },
        // Only a live page holds its URL. A draft with the same slug is
        // refused when it's published.
        _status: { equals: 'published' },
        ...(other === 'pages' ? { parent: parent ? { equals: parent } : { exists: false } } : {}),
        ...(other === collection && id ? { id: { not_equals: id } } : {}),
      }
      const { totalDocs } = await req.payload.count({
        collection: other,
        where,
        overrideAccess: true,
        req,
      })
      if (totalDocs > 0) {
        if (parent) return 'Another page under the same parent uses this slug. Choose another.'
        const label = other === 'pages' ? 'page' : 'utility page'
        return `A ${label} already uses /${value}. Choose another slug.`
      }
    }
    return true
  }
