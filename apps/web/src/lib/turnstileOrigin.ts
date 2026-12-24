// On its own because the browser's script needs it too, and turnstile.ts reads
// process.env, which doesn't exist there.
export const TURNSTILE_ORIGIN = 'https://challenges.cloudflare.com'
