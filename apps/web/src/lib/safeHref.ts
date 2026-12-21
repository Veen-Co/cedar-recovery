// CMS values are rendered into href attributes, and Astro's attribute escaping
// doesn't stop a `javascript:` URL from running on click. Every CMS-supplied
// link goes through this, including ones saved before apps/cms's urlField
// validation existed or written around it. Same allowlist as urlField.ts.
const ALLOWED_PROTOCOLS = new Set(['http:', 'https:', 'mailto:', 'tel:'])

export function safeHref(url?: string | null): string | undefined {
  if (!url) return undefined
  try {
    // Parsed the way a browser would, so tricks like `java\nscript:` resolve
    // to their real protocol. The base is only there for relative URLs.
    const { protocol } = new URL(url, 'https://relative.invalid')
    return ALLOWED_PROTOCOLS.has(protocol) ? url : undefined
  } catch {
    return undefined
  }
}
