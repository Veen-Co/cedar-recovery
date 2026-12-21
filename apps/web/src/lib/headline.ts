import { escapeHtml } from './html'

// Headings are small rich text fields (apps/cms/src/fields/headlineEditor.ts):
// each paragraph is a line, and words can be accented. Nothing else is
// allowed in one, so nothing else is rendered.

interface HeadlineNode {
  type?: string
  text?: string
  children?: HeadlineNode[]
  $?: Record<string, unknown>
}

export type HeadlineData = { root?: { children?: unknown[] } } | null

// Set by the Accent button (apps/cms/src/fields/accent/state.ts).
export const isAccented = (node: { $?: Record<string, unknown> }) => node.$?.accent === 'on'

/** Text marked as accented. Its color is --color-accent in global.css. */
export const accentHtml = (html: string) => `<span class="accent">${html}</span>`

/** HTML for inside a heading tag, or an empty string when there's no text. */
export function headlineToHtml(headline?: HeadlineData): string {
  return (
    ((headline?.root?.children ?? []) as HeadlineNode[])
      .map((line) => line.children ?? [])
      // The editor keeps an empty last line when someone presses Enter.
      .filter((nodes) => nodes.some((node) => node.text?.trim()))
      .map((nodes) =>
        nodes
          .map((node) => {
            const text = escapeHtml(node.text ?? '')
            return text && isAccented(node) ? accentHtml(text) : text
          })
          .join(''),
      )
      .join('<br />')
  )
}
