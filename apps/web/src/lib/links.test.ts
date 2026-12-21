import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { pathFor, resolveLink } from './links'

const page = (slug: string) => ({ relationTo: 'pages', value: { slug, path: `/${slug}` } })

describe('resolveLink', () => {
  it('builds internal links from the target slug', () => {
    assert.deepEqual(resolveLink({ type: 'reference', reference: page('about'), label: 'About' }), {
      href: '/about',
      label: 'About',
      newTab: false,
      appearance: undefined,
    })
    assert.equal(pathFor({ relationTo: 'posts', value: { slug: 'hello' } }), '/posts/hello')
    assert.equal(pathFor({ relationTo: 'utility-pages', value: { slug: 'privacy' } }), '/privacy')
    assert.equal(pathFor({ relationTo: 'projects', value: { slug: 'bridge' } }), '/projects/bridge')
  })

  it('uses the whole path of a page under another page', () => {
    const value = { slug: 'support', path: '/services/support' }
    assert.equal(pathFor({ relationTo: 'pages', value }), '/services/support')
  })

  it('links to the pages with a fixed URL', () => {
    assert.equal(resolveLink({ type: 'fixed', fixedPage: 'home' })?.href, '/')
    assert.equal(
      resolveLink({ type: 'fixed', fixedPage: 'posts', hash: 'top' })?.href,
      '/posts#top',
    )
    assert.equal(resolveLink({ type: 'fixed', fixedPage: 'unknown' }), null)
    assert.equal(resolveLink({ type: 'fixed', reference: page('old') }), null)
  })

  it('links to a PDF on the CMS', () => {
    const value = { url: '/api/documents/file/prices.pdf' }
    assert.equal(
      resolveLink({ reference: { relationTo: 'documents', value } })?.href,
      'http://localhost:3000/api/documents/file/prices.pdf',
    )
  })

  it('treats a link with no type as internal, the field default', () => {
    assert.equal(resolveLink({ reference: page('about') })?.href, '/about')
  })

  it('adds the query and section', () => {
    const link = resolveLink({
      reference: page('pricing'),
      query: '?utm_source=nav',
      hash: '#plans',
    })
    assert.equal(link?.href, '/pricing?utm_source=nav#plans')
  })

  it('drops links whose target is not populated', () => {
    // Unpublished or deleted targets come back as a bare ID.
    assert.equal(resolveLink({ reference: { relationTo: 'pages', value: 4 } }), null)
    assert.equal(resolveLink({ reference: { relationTo: 'unknown', value: { slug: 'x' } } }), null)
    assert.equal(resolveLink({ type: 'reference' }), null)
    assert.equal(resolveLink(null), null)
  })

  it('passes custom URLs through safeHref', () => {
    const link = resolveLink({ type: 'custom', url: 'https://example.com', newTab: true })
    assert.equal(link?.href, 'https://example.com')
    assert.equal(link?.newTab, true)
    assert.equal(resolveLink({ type: 'custom', url: 'javascript:alert(1)' }), null)
    assert.equal(resolveLink({ type: 'custom', url: 'java\nscript:alert(1)' }), null)
  })

  it('ignores a stale reference on a custom link', () => {
    assert.equal(resolveLink({ type: 'custom', url: '/x', reference: page('old') })?.href, '/x')
  })
})
