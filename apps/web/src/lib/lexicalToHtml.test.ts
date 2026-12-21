import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { lexicalToHtml } from './lexicalToHtml'

const page = (slug: string) => ({ relationTo: 'pages', value: { slug, path: `/${slug}` } })
const text = (value: string, extra = {}) => ({ type: 'text', text: value, ...extra })
const mediaUrl = (url?: string | null) => (url ? `https://cms.test${url}` : undefined)
const render = (...children: Parameters<typeof lexicalToHtml>[0]['root'][]) =>
  lexicalToHtml({ root: { type: 'root', children } }, mediaUrl)

describe('links', () => {
  const html = (fields: Record<string, unknown>) =>
    render({ type: 'paragraph', children: [{ type: 'link', fields, children: [text('here')] }] })

  it('resolves internal links to the target page', () => {
    assert.equal(
      html({ linkType: 'internal', doc: page('about') }),
      '<p><a href="/about">here</a></p>',
    )
  })

  it('keeps the text of an internal link to an unpublished page', () => {
    const unpublished = { relationTo: 'pages', value: 3 }
    assert.equal(html({ linkType: 'internal', doc: unpublished }), '<p>here</p>')
  })

  it('drops unsafe custom URLs', () => {
    assert.equal(html({ linkType: 'custom', url: 'javascript:alert(1)' }), '<p>here</p>')
  })

  it('opens new tabs without handing the page an opener', () => {
    assert.equal(
      html({ linkType: 'custom', url: '/x', newTab: true }),
      '<p><a href="/x" target="_blank" rel="noopener noreferrer">here</a></p>',
    )
  })
})

describe('images and dividers', () => {
  const upload = (value: unknown, fields = {}) => ({ type: 'upload', value, fields })

  it('renders an image from the CMS, with its size, alt text and caption', () => {
    assert.equal(
      render(
        upload({ url: '/a.png', alt: 'A "b"', width: 10, height: 5 }, { caption: '<i>Hi</i>' }),
      ),
      '<figure><img src="https://cms.test/a.png" alt="A &quot;b&quot;" width="10" height="5" loading="lazy" />' +
        '<figcaption>&lt;i&gt;Hi&lt;/i&gt;</figcaption></figure>',
    )
  })

  it('renders nothing for an image that is gone', () => {
    assert.equal(render(upload(7)), '')
  })

  it('renders dividers', () => {
    assert.equal(render({ type: 'horizontalrule' }), '<hr />')
  })
})

describe('accents', () => {
  const accented = text('now', { $: { accent: 'on' } })

  it('show in headings, at any depth', () => {
    assert.equal(
      render({ type: 'heading', tag: 'h2', children: [accented] }),
      '<h2><span class="accent">now</span></h2>',
    )
    const link = { type: 'link', fields: { url: '/x' }, children: [accented] }
    assert.match(render({ type: 'heading', tag: 'h3', children: [link] }), /class="accent"/)
  })

  it('are ignored in body text', () => {
    assert.equal(render({ type: 'paragraph', children: [accented] }), '<p>now</p>')
  })
})
