import type { TextField, TextFieldSingleValidation } from 'payload'
import { text as defaultTextValidate } from 'payload/shared'

// Same allowlist as apps/web/src/lib/safeHref.ts, which enforces it again at
// render time. This side exists to give editors an error on save.
const ALLOWED_PROTOCOLS = new Set(['http:', 'https:', 'mailto:', 'tel:'])

export const validateUrl: TextFieldSingleValidation = (value, args) => {
  // Payload's own check (required, length) first: a custom validate replaces it.
  const base = defaultTextValidate(value, args)
  if (base !== true) return base
  if (!value) return true
  try {
    // Parsed the way a browser would, so tricks like `java\nscript:` resolve
    // to their real protocol. The base is only there for relative URLs.
    const { protocol } = new URL(value, 'https://relative.invalid')
    if (ALLOWED_PROTOCOLS.has(protocol)) return true
  } catch {
    // Falls through to the error below.
  }
  return 'Enter a relative path, or an http, https, mailto, or tel URL.'
}

// Use for every field whose value ends up in an href.
export const urlField = (name: string): TextField => ({
  name,
  type: 'text',
  validate: validateUrl,
})
