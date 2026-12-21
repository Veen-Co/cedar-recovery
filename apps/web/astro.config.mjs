// @ts-check
import { defineConfig } from 'astro/config'
import tailwindcss from '@tailwindcss/vite'
import sitemap from '@astrojs/sitemap'

import { readFileSync } from 'node:fs'
import { astroRedirects, belongsInSitemap } from './src/lib/site.ts'
import { TURNSTILE_ORIGIN, TURNSTILE_SITE_KEY } from './src/lib/turnstile.ts'

// https://astro.build/config
// Astro hashes the scripts and styles it emits, so client scripts added later
// work without touching this. Images are limited to this site and the CMS. Add
// other hosts here if a project embeds them. Like SITE_URL below, PAYLOAD_URL
// only comes through from a real shell/CI env var in this file.
const cmsOrigin = new URL(process.env.PAYLOAD_URL || 'http://localhost:3000').origin

// Redirects from the CMS, read once when this config loads. Without an
// adapter, Astro builds each as a page that forwards straight away (a meta
// refresh, which search engines treat as a permanent redirect). With
// @astrojs/vercel they'd become real 301s instead.
//
// An unreachable CMS only warns, so `astro check` works without one. The
// build then fails anyway, on the first page that needs content. A CMS that
// answers with an error fails here, so a deploy never quietly loses its
// redirects.
async function loadRedirects() {
  let res
  try {
    res = await fetch(`${cmsOrigin}/api/redirects?depth=1&limit=0&pagination=false`, {
      signal: AbortSignal.timeout(15_000),
    })
  } catch {
    console.warn(`[redirects] CMS not reachable at ${cmsOrigin}, building without redirects.`)
    return {}
  }
  if (!res.ok) throw new Error(`[redirects] ${cmsOrigin} answered ${res.status}`)
  const { docs } = await res.json()
  return astroRedirects(docs)
}

// Leaves pages an editor hid from search engines out of the sitemap, by reading
// each one as built. If a file can't be read, its page stays in: the noindex tag
// on the page is what actually hides it.
let outDir = new URL('./dist/', import.meta.url)
/** @param {string} url */
function inSitemap(url) {
  const path = new URL(url).pathname.replace(/^\/|\/$/g, '')
  try {
    return belongsInSitemap(
      readFileSync(new URL(`${path ? `${path}/` : ''}index.html`, outDir), 'utf8'),
      url,
    )
  } catch {
    return true
  }
}

export default defineConfig({
  // Sitemap URLs must be absolute, so this needs a real domain — this repo
  // is a template with none of its own. Astro evaluates this file before
  // loading .env files, so this only sees a real value from an actual
  // shell/CI env var (e.g. `SITE_URL=https://x.com pnpm build`) — which is
  // exactly how Vercel injects env vars anyway, so that's not a real gap
  // for the deployment target this matters for. The placeholder below is
  // intentionally obviously wrong.
  site: process.env.SITE_URL || 'https://example.com',
  // One URL per page, matching how CMS links are written (/about, not
  // /about/). vercel.json's trailingSlash: false redirects the other form.
  trailingSlash: 'never',
  integrations: [
    {
      // Before sitemap(), so it knows where this build was written.
      name: 'sitemap-output-folder',
      hooks: {
        'astro:build:done': ({ dir }) => {
          outDir = dir
        },
      },
    },
    sitemap({ filter: inSitemap }),
  ],
  redirects: await loadRedirects(),
  security: {
    csp: {
      directives: [
        "default-src 'self'",
        `img-src 'self' ${cmsOrigin} data:`,
        "object-src 'none'",
        "base-uri 'self'",
        // Forms send to the CMS, by script or, without it, by the browser.
        `connect-src 'self' ${cmsOrigin}`,
        `form-action 'self' ${cmsOrigin}`,
        ...(TURNSTILE_SITE_KEY ? [/** @type {const} */ (`frame-src ${TURNSTILE_ORIGIN}`)] : []),
      ],
      ...(TURNSTILE_SITE_KEY
        ? { scriptDirective: { resources: ["'self'", TURNSTILE_ORIGIN] } }
        : {}),
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
})
