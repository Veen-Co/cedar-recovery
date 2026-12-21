// Payload stores `richText` fields as Lexical's serialized editor state (a
// JSON tree), not HTML. This walks that tree and produces plain HTML for
// everything the CMS's editors offer (apps/cms/src/fields/bodyEditor.ts). Add
// a feature there and its `case` here together, or its content is dropped.

import { accentHtml, isAccented } from './headline'
import { escapeHtml } from './html'
import { imageAttributes } from './images'
import { newTabAttrs, pathFor, type LinkedDoc } from './links'
import { safeHref } from './safeHref'

interface LexicalNode {
  type: string
  children?: LexicalNode[]
  text?: string
  // `format` means different things on different node kinds: a numeric
  // bitmask on text nodes (bold/italic/etc.), a string alignment keyword
  // ('left' | 'center' | ...) on block nodes like root/paragraph.
  format?: number | string
  tag?: string
  listType?: string
  $?: Record<string, unknown>
  // Uploads: the Media document, or just its ID when it isn't populated.
  value?: unknown
  fields?: {
    url?: string
    newTab?: boolean
    linkType?: 'custom' | 'internal'
    doc?: LinkedDoc
    caption?: string | null
  }
}

export interface SerializedLexicalState {
  root: LexicalNode
}

/** Turns a Media URL into one the site can load: resolveMediaUrl in lib/cms.ts. */
export type MediaUrlResolver = (url?: string | null) => string | undefined

const FORMAT_BOLD = 1
const FORMAT_ITALIC = 2
const FORMAT_STRIKETHROUGH = 4
const FORMAT_UNDERLINE = 8
const FORMAT_CODE = 16
const FORMAT_SUBSCRIPT = 32
const FORMAT_SUPERSCRIPT = 64

function renderText(node: LexicalNode): string {
  let html = escapeHtml(node.text ?? '')
  const format = typeof node.format === 'number' ? node.format : 0
  if (format & FORMAT_CODE) html = `<code>${html}</code>`
  if (format & FORMAT_BOLD) html = `<strong>${html}</strong>`
  if (format & FORMAT_ITALIC) html = `<em>${html}</em>`
  if (format & FORMAT_STRIKETHROUGH) html = `<s>${html}</s>`
  if (format & FORMAT_UNDERLINE) html = `<u>${html}</u>`
  if (format & FORMAT_SUBSCRIPT) html = `<sub>${html}</sub>`
  if (format & FORMAT_SUPERSCRIPT) html = `<sup>${html}</sup>`
  return html
}

interface Context {
  mediaUrl: MediaUrlResolver
  inHeading?: boolean
}

function renderUpload(node: LexicalNode, { mediaUrl }: Context): string {
  // As wide as a post's text column at most.
  const image = imageAttributes(node.value, '(min-width: 72rem) 48rem, 100vw', mediaUrl)
  if (!image) return ''
  const attributes = Object.entries(image)
    .map(([key, value]) => ` ${key}="${escapeHtml(String(value))}"`)
    .join('')
  const caption = node.fields?.caption?.trim()
  return (
    `<figure><img${attributes} loading="lazy" />` +
    `${caption ? `<figcaption>${escapeHtml(caption)}</figcaption>` : ''}</figure>`
  )
}

function renderChildren(node: LexicalNode, context: Context): string {
  return (node.children ?? []).map((child) => renderNode(child, context)).join('')
}

function renderNode(node: LexicalNode, context: Context): string {
  switch (node.type) {
    case 'text':
      // Accent only shows in headings, where it has enough contrast.
      return context.inHeading && isAccented(node) ? accentHtml(renderText(node)) : renderText(node)
    case 'upload':
      return renderUpload(node, context)
    case 'horizontalrule':
      return '<hr />'
    case 'linebreak':
      return '<br />'
    case 'paragraph':
      return `<p>${renderChildren(node, context)}</p>`
    case 'heading': {
      // `tag` comes straight from stored JSON and goes into markup unescaped,
      // so it has to be one of the real heading tags.
      const tag = /^h[1-6]$/.test(node.tag ?? '') ? node.tag : 'h2'
      return `<${tag}>${renderChildren(node, { ...context, inHeading: true })}</${tag}>`
    }
    case 'quote':
      return `<blockquote>${renderChildren(node, context)}</blockquote>`
    case 'list': {
      const tag = node.tag === 'ol' || node.listType === 'number' ? 'ol' : 'ul'
      return `<${tag}>${renderChildren(node, context)}</${tag}>`
    }
    case 'listitem':
      return `<li>${renderChildren(node, context)}</li>`
    case 'link': {
      const { linkType, doc, url, newTab } = node.fields ?? {}
      // An internal link to an unpublished page isn't populated, so it has no
      // path: keep the text, drop the link.
      const href = safeHref(linkType === 'internal' ? pathFor(doc) : url)
      if (!href) return renderChildren(node, context)
      const target = Object.entries(newTabAttrs(Boolean(newTab)))
        .map(([key, value]) => ` ${key}="${value}"`)
        .join('')
      return `<a href="${escapeHtml(href)}"${target}>${renderChildren(node, context)}</a>`
    }
    default:
      // Unknown node type (e.g. a custom block embedded in the text) —
      // render its children so content isn't silently dropped, without
      // guessing at markup for a type we don't recognize yet.
      return renderChildren(node, context)
  }
}

export function lexicalToHtml(data: SerializedLexicalState, mediaUrl: MediaUrlResolver): string {
  return renderChildren(data.root, { mediaUrl })
}
