import { resolveLink, type CmsLinkData } from './links'
import { safeHref } from './safeHref'

// Site-wide pieces built from the CMS's Site Settings and Redirects. Pure
// functions, so they're tested in site.test.ts without a CMS running.

export interface SiteSettingsData {
  siteName?: string | null
  titleTemplate?: string | null
  defaultDescription?: string | null
  allowIndexing?: boolean | null
  organizationName?: string | null
  socialProfiles?: { url?: string | null }[] | null
}

/** A page's own SEO title wins as is. Otherwise its title goes into the template. */
export function pageTitle(
  settings: SiteSettingsData,
  page: { title?: string | null; seoTitle?: string | null; home?: boolean },
): string {
  const siteName = settings.siteName || ''
  if (page.seoTitle) return page.seoTitle
  if (page.home || !page.title) return siteName || page.title || ''
  const template = settings.titleTemplate?.includes('%s') ? settings.titleTemplate : '%s'
  return template.replace('%s', page.title)
}

/** Unset means allowed: a site whose settings were never saved stays indexable. */
export const allowsIndexing = (settings: SiteSettingsData) => settings.allowIndexing !== false

export function robotsTxt(settings: SiteSettingsData, sitemapUrl: string): string {
  return allowsIndexing(settings)
    ? `User-agent: *\nAllow: /\n\nSitemap: ${sitemapUrl}\n`
    : 'User-agent: *\nDisallow: /\n'
}

/**
 * The page's canonical URL: its own, unless an editor says it copies another
 * page. Anything but a web address is ignored, in case one was saved before
 * the CMS checked.
 */
export function canonicalUrl(pathname: string, site: URL, override?: string | null): string {
  const own = new URL(pathname, site).href
  if (!override || !URL.canParse(override, site)) return own
  const { protocol, href } = new URL(override, site)
  return protocol === 'https:' || protocol === 'http:' ? href : own
}

/**
 * Whether a built page belongs in the sitemap, judged by what it says itself:
 * not hidden from search engines, and not a copy of another page. Reading the
 * page rather than asking the CMS covers every reason one is hidden.
 */
export function belongsInSitemap(html: string, url: string): boolean {
  if (/<meta name="robots" content="noindex/.test(html)) return false
  const canonical = html.match(/<link rel="canonical" href="([^"]*)"/)?.[1]
  return !canonical || canonical.replace(/\/$/, '') === url.replace(/\/$/, '')
}

/** schema.org WebSite and Organization, for a <script type="application/ld+json">. */
export function siteSchema(
  settings: SiteSettingsData,
  site: URL,
  logoUrl?: string,
): Record<string, unknown> | null {
  const name = settings.siteName
  if (!name) return null
  const orgName = settings.organizationName || name
  const sameAs = (settings.socialProfiles ?? [])
    .map((profile) => safeHref(profile.url))
    .filter((url): url is string => Boolean(url?.startsWith('http')))

  return {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebSite', '@id': `${site.origin}/#website`, name, url: site.origin },
      {
        '@type': 'Organization',
        '@id': `${site.origin}/#organization`,
        name: orgName,
        url: site.origin,
        ...(logoUrl ? { logo: logoUrl } : {}),
        ...(sameAs.length > 0 ? { sameAs } : {}),
      },
    ],
  }
}

/**
 * JSON for inside a <script> tag. JSON.stringify leaves `<` alone, so a value
 * containing `</script>` would end the tag early and let the rest run as HTML.
 */
export const jsonForScript = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c')

export interface RedirectData {
  from?: string | null
  to?: CmsLinkData | null
}

/**
 * Astro's `redirects` config from the CMS's Redirects. Skips any whose target
 * no longer resolves (unpublished or deleted), and any `from` that isn't a
 * plain path, in case one was saved before the CMS checked.
 */
export function astroRedirects(redirects: RedirectData[]): Record<string, string> {
  const result: Record<string, string> = {}
  for (const { from, to } of redirects) {
    const path = from?.trim().replace(/\/+$/, '')
    if (!path || !/^\/[A-Za-z0-9\-._~/%]+$/.test(path) || path.startsWith('//')) continue
    const target = resolveLink(to)
    if (target && target.href !== path) result[path] = target.href
  }
  return result
}
