import type { Post, SiteSetting } from 'types'

import { resolveMediaUrl } from './cms'
import { pathFor } from './links'
import { safeHref } from './safeHref'

// A post's Resource (apps/cms/src/collections/Posts.ts): none, a link to a
// file hosted elsewhere, or a PDF in Documents. Every resource opens in a new
// tab, and its button text is set once in Site Settings, not per post.

// The defaultValues in apps/cms/src/globals/SiteSettings.ts, for settings
// saved before those fields existed or cleared since.
const defaultLabels = { document: 'Open PDF', external: 'Open resource' }

type Labels = SiteSetting['resourceButton']

export interface Resource {
  kind: 'external' | 'document'
  href: string
  label: string
}

/** The post's resource, or null when it has none or its target is missing or unsafe. */
export function resourceLink(post: Pick<Post, 'resource'>, labels?: Labels): Resource | null {
  const { type, url, document } = post.resource ?? {}
  if (type === 'external') {
    const href = safeHref(url)
    return href
      ? { kind: 'external', href, label: labels?.external || defaultLabels.external }
      : null
  }
  if (type === 'document') {
    // A deleted document comes back as null, or a bare ID if not populated.
    const href =
      typeof document === 'object' && document ? safeHref(resolveMediaUrl(document.url)) : undefined
    return href
      ? { kind: 'document', href, label: labels?.document || defaultLabels.document }
      : null
  }
  return null
}

type LexicalNode = { type?: string; text?: string; children?: LexicalNode[] }

// An editor that's been typed in and cleared keeps an empty paragraph, so
// "no body" means nothing visible, not a null field.
const hasContent = (node: LexicalNode): boolean => {
  if (node.type === 'text') return Boolean(node.text?.trim())
  if (node.children) return node.children.some(hasContent)
  // Images, dividers and other leaf nodes are content; a bare line break isn't.
  return node.type !== 'linebreak'
}

export const hasBody = (post: Pick<Post, 'body'>) =>
  Boolean(post.body && hasContent(post.body.root as LexicalNode))

/**
 * Where a post's card goes. An external link always replaces the post. A
 * document does when there's no body, so nobody lands on a page whose only
 * content is a button to the file.
 */
export function cardTarget(post: Post): { href: string | undefined; newTab: boolean } {
  const resource = resourceLink(post)
  if (resource && (resource.kind === 'external' || !hasBody(post))) {
    return { href: resource.href, newTab: true }
  }
  return { href: pathFor({ relationTo: 'posts', value: post }), newTab: false }
}
