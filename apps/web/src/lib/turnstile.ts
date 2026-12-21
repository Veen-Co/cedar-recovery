// Cloudflare Turnstile's public key, when this site uses it. Pages and
// astro.config.mjs (which allows Cloudflare in the Content Security Policy)
// both need it, so like PAYLOAD_URL it has to be a real environment variable.
export const TURNSTILE_SITE_KEY =
  import.meta.env?.TURNSTILE_SITE_KEY || process.env.TURNSTILE_SITE_KEY || ''

export { TURNSTILE_ORIGIN } from './turnstileOrigin.ts'
