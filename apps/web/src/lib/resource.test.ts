import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import type { Post } from 'types'

import { cardTarget, hasBody, resourceLink } from './resource'

const text = (value: string) => ({
  root: {
    type: 'root',
    children: [{ type: 'paragraph', children: [{ type: 'text', text: value }] }],
  },
})
const post = (data: object) => ({ slug: 'p', body: null, ...data }) as unknown as Post
const pdf = {
  type: 'document',
  document: { url: 'https://cms.example/api/documents/file/sheet.pdf' },
}
const external = { type: 'external', url: 'https://example.org/a.pdf' }

describe('resourceLink', () => {
  it('labels documents and external links from Site Settings, with defaults', () => {
    assert.equal(resourceLink(post({ resource: pdf }))?.label, 'Open PDF')
    assert.equal(resourceLink(post({ resource: external }))?.label, 'Open resource')
    const labels = { document: 'Download the PDF', external: '' }
    assert.equal(resourceLink(post({ resource: pdf }), labels)?.label, 'Download the PDF')
    assert.equal(resourceLink(post({ resource: external }), labels)?.label, 'Open resource')
  })

  it('drops a missing, deleted or unsafe target', () => {
    assert.equal(resourceLink(post({ resource: { type: 'none', url: 'https://x.org' } })), null)
    assert.equal(resourceLink(post({ resource: { type: 'document', document: null } })), null)
    assert.equal(resourceLink(post({ resource: { type: 'document', document: 4 } })), null)
    assert.equal(
      resourceLink(post({ resource: { type: 'external', url: 'javascript:alert(1)' } })),
      null,
    )
  })
})

describe('cardTarget', () => {
  it('always opens an external link, body or not', () => {
    assert.deepEqual(cardTarget(post({ resource: external, body: text('Hi') })), {
      href: 'https://example.org/a.pdf',
      newTab: true,
    })
  })

  it('opens a document only when there is no body', () => {
    assert.equal(cardTarget(post({ resource: pdf })).href, pdf.document.url)
    assert.deepEqual(cardTarget(post({ resource: pdf, body: text('Hi') })), {
      href: '/posts/p',
      newTab: false,
    })
    assert.equal(cardTarget(post({})).href, '/posts/p')
  })
})

const body = (...children: object[]) => ({ root: { type: 'root', children } }) as never

describe('hasBody', () => {
  it('ignores a missing body and empty paragraphs', () => {
    assert.equal(hasBody({ body: null }), false)
    assert.equal(hasBody({ body: body({ type: 'paragraph', children: [] }) }), false)
    assert.equal(
      hasBody({
        body: body({
          type: 'paragraph',
          children: [{ type: 'text', text: ' ' }, { type: 'linebreak' }],
        }),
      }),
      false,
    )
  })

  it('counts text and images', () => {
    assert.equal(hasBody({ body: text('Hi') as never }), true)
    assert.equal(hasBody({ body: body({ type: 'upload' }) }), true)
  })
})
