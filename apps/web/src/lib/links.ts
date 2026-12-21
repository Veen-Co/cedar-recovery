import { resolveMediaUrl } from './cms'
import { safeHref } from './safeHref'

// Turns a CMS link (apps/cms/src/fields/link.ts) into something to render.
// Everything that renders a CMS link goes through resolveLink, so internal
// links follow a page's slug and every href is checked by safeHref.

// The parts of a linked document its URL is built from.
interface LinkTarget {
  slug?: string | null
  /** Pages only: the whole path, parents included (apps/cms/src/collections/Pages.ts). */
  path?: string | null
  /** Documents only: the file. */
  url?: string | null
}

const bySlug = (prefix: string) => (doc: LinkTarget) => doc.slug && `${prefix}/${doc.slug}`

// Where each linkable collection lives on this site. Keep in step with
// `linkableCollections` in apps/cms/src/fields/link.ts and with src/pages/.
const routes: Record<string, (doc: LinkTarget) => string | null | undefined> = {
  pages: (doc) => doc.path,
  'utility-pages': bySlug(''),
  posts: bySlug('/posts'),
  projects: bySlug('/projects'),
  // A PDF, served by the CMS.
  documents: (doc) => resolveMediaUrl(doc.url),
}

// `fixedPages` in apps/cms/src/fields/link.ts.
const fixedPages: Record<string, string> = {
  home: '/',
  posts: '/posts',
  projects: '/projects',
}

export type LinkedDoc = { relationTo: string; value: number | LinkTarget | null }

// A structural type: Payload generates a separate, identical shape for every
// place the link field is used.
export interface CmsLinkData {
  type?: 'reference' | 'fixed' | 'custom' | null
  newTab?: boolean | null
  reference?: LinkedDoc | null
  fixedPage?: string | null
  url?: string | null
  label?: string | null
  hash?: string | null
  query?: string | null
  appearance?: string | null
}

export interface ResolvedLink {
  href: string
  label?: string
  newTab: boolean
  appearance?: string
}

/** The URL of a document from a linkable collection, if it's populated. */
export function pathFor(doc?: LinkedDoc | null): string | undefined {
  // An unpublished or deleted document comes back as a bare ID, or null.
  if (!doc || typeof doc.value !== 'object' || !doc.value) return undefined
  return routes[doc.relationTo]?.(doc.value) || undefined
}

function withQueryAndHash(base: string, query?: string | null, hash?: string | null) {
  const q = query?.replace(/^\?/, '').trim()
  const h = hash?.replace(/^#/, '').trim()
  return `${base}${q ? `${base.includes('?') ? '&' : '?'}${q}` : ''}${h ? `#${h}` : ''}`
}

/** Null when the link is empty, or points at something that isn't published. */
export function resolveLink(link?: CmsLinkData | null): ResolvedLink | null {
  if (!link) return null

  let href: string | undefined
  if (link.type === 'custom') {
    href = safeHref(link.url)
  } else {
    // An unpublished or deleted target isn't populated, so the link drops out
    // rather than pointing at a page that doesn't exist.
    const path = link.type === 'fixed' ? fixedPages[link.fixedPage ?? ''] : pathFor(link.reference)
    href = path && safeHref(withQueryAndHash(path, link.query, link.hash))
  }
  if (!href) return null

  return {
    href,
    label: link.label || undefined,
    newTab: Boolean(link.newTab),
    appearance: link.appearance || undefined,
  }
}

/** Attributes for an <a> that should open in a new tab. */
export const newTabAttrs = (newTab: boolean) =>
  newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {}
