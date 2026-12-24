import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import {
  astroRedirects,
  belongsInSitemap,
  canonicalUrl,
  jsonForScript,
  pageTitle,
  robotsTxt,
  siteSchema,
} from './site'

const settings = { siteName: 'Acme', titleTemplate: '%s | Acme' }

describe('pageTitle', () => {
  it('puts the page title in the template', () => {
    assert.equal(pageTitle(settings, { title: 'About' }), 'About | Acme')
  })

  it('uses a page SEO title as is', () => {
    assert.equal(pageTitle(settings, { title: 'About', seoTitle: 'All about us' }), 'All about us')
  })

  it('uses the site name on the home page', () => {
    assert.equal(pageTitle(settings, { home: true }), 'Acme')
  })

  it('falls back when the template is missing or broken', () => {
    assert.equal(pageTitle({ siteName: 'Acme' }, { title: 'About' }), 'About')
    assert.equal(
      pageTitle({ siteName: 'Acme', titleTemplate: 'Acme' }, { title: 'About' }),
      'About',
    )
  })
})

describe('robotsTxt', () => {
  it('allows crawling and lists the sitemap unless indexing is off', () => {
    assert.match(robotsTxt({}, 'https://x.test/sitemap-index.xml'), /Allow: \/\n\nSitemap: https/)
    assert.equal(robotsTxt({ allowIndexing: false }, 'unused'), 'User-agent: *\nDisallow: /\n')
  })
})

describe('canonicalUrl', () => {
  const site = new URL('https://acme.test')

  it('is the page itself unless an editor sets another', () => {
    assert.equal(canonicalUrl('/about', site), 'https://acme.test/about')
    assert.equal(canonicalUrl('/about', site, '/company'), 'https://acme.test/company')
    assert.equal(canonicalUrl('/about', site, 'https://other.test/x'), 'https://other.test/x')
  })

  it("ignores anything that isn't a web address", () => {
    for (const bad of ['javascript:alert(1)', 'mailto:a@b.test', 'https://']) {
      assert.equal(canonicalUrl('/about', site, bad), 'https://acme.test/about')
    }
  })
})

describe('belongsInSitemap', () => {
  const url = 'https://acme.test/about'
  const html = (canonical: string, robots = '') =>
    `<head><link rel="canonical" href="${canonical}">${robots}</head>`

  it('keeps ordinary pages, the home page included', () => {
    assert.equal(belongsInSitemap(html(url), url), true)
    assert.equal(belongsInSitemap(html('https://acme.test/'), 'https://acme.test'), true)
  })

  it('leaves out hidden pages and copies', () => {
    const hidden = '<meta name="robots" content="noindex">'
    assert.equal(belongsInSitemap(html(url, hidden), url), false)
    assert.equal(belongsInSitemap(html('https://acme.test/company'), url), false)
  })
})

describe('siteSchema', () => {
  const site = new URL('https://acme.test')

  it('describes the site and organization', () => {
    const schema = siteSchema(
      {
        siteName: 'Acme',
        organizationName: 'Acme Inc.',
        socialProfiles: [{ url: 'https://social.test/acme' }, { url: 'javascript:alert(1)' }],
      },
      site,
      'https://cms.test/logo.png',
    )
    const [website, organization] = (schema?.['@graph'] as Record<string, unknown>[]) ?? []
    assert.equal(website.name, 'Acme')
    assert.equal(organization.name, 'Acme Inc.')
    assert.equal(organization.logo, 'https://cms.test/logo.png')
    assert.deepEqual(organization.sameAs, ['https://social.test/acme'])
  })

  it('is left out until the site has a name', () => {
    assert.equal(siteSchema({}, site), null)
  })
})

describe('jsonForScript', () => {
  it("can't close the script tag it sits in", () => {
    const json = jsonForScript({ name: '</script><script>alert(1)</script>' })
    assert.ok(!json.includes('</script>'))
    assert.deepEqual(JSON.parse(json), { name: '</script><script>alert(1)</script>' })
  })
})

describe('astroRedirects', () => {
  const page = { relationTo: 'pages', value: { slug: 'new', path: '/new' } }

  it('maps each old path to its resolved target', () => {
    assert.deepEqual(
      astroRedirects([
        { from: '/old/', to: { reference: page } },
        { from: '/elsewhere', to: { type: 'custom', url: 'https://example.com' } },
      ]),
      { '/old': '/new', '/elsewhere': 'https://example.com' },
    )
  })

  it('skips targets that no longer resolve, unsafe ones, and loops', () => {
    assert.deepEqual(
      astroRedirects([
        { from: '/gone', to: { reference: { relationTo: 'pages', value: 3 } } },
        { from: '/bad', to: { type: 'custom', url: 'javascript:alert(1)' } },
        { from: '/new', to: { reference: page } },
      ]),
      {},
    )
  })

  it("skips paths Astro would read as patterns or that aren't paths", () => {
    const to = { reference: page }
    assert.deepEqual(
      astroRedirects([
        { from: '/[slug]', to },
        { from: 'old', to },
        { from: '//evil.test', to },
      ]),
      {},
    )
  })
})
