import type { APIRoute } from 'astro'

import { getSiteSettings } from '../lib/payload'
import { robotsTxt } from '../lib/site'

// Dynamic rather than a static public/robots.txt file, so the Sitemap line
// always matches the same `site` config the sitemap integration itself
// uses (astro.config.mjs) — one source of truth, not two domains to keep
// in sync.
//
// Site Settings' "Allow search engines" switch turns it into Disallow: /.
export const GET: APIRoute = async ({ site }) => {
  const sitemapUrl = new URL('sitemap-index.xml', site).toString()
  return new Response(robotsTxt(await getSiteSettings(), sitemapUrl), {
    headers: { 'Content-Type': 'text/plain' },
  })
}
