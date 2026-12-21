// Where the CMS is. Pages get it through Vite's import.meta.env, which reads
// .env files. astro.config.mjs and the tests run without that, so they use the
// real environment variable.
export const PAYLOAD_URL =
  import.meta.env?.PAYLOAD_URL || process.env.PAYLOAD_URL || 'http://localhost:3000'

// Payload's upload URLs are relative (e.g. "/api/media/file/x.jpg"), meant to
// be resolved against the CMS's own origin, not the Astro site's. Every place
// rendering an upload's url must go through this.
export function resolveMediaUrl(url?: string | null): string | undefined {
  if (!url) return undefined
  return url.startsWith('/') ? `${PAYLOAD_URL}${url}` : url
}
