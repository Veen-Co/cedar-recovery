import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { headlineToHtml } from './headline'

const line = (...children: object[]) => ({ type: 'paragraph', children })
const text = (value: string, accent = false) => ({
  type: 'text',
  text: value,
  ...(accent ? { $: { accent: 'on' } } : {}),
})
const html = (...children: object[]) => headlineToHtml({ root: { children } })

describe('headlineToHtml', () => {
  it('puts each paragraph on its own line and wraps accents', () => {
    assert.equal(
      html(line(text('Built to '), text('last', true)), line(text('Priced to move'))),
      'Built to <span class="accent">last</span><br />Priced to move',
    )
  })

  it('escapes what editors type', () => {
    assert.equal(html(line(text('<script>', true))), '<span class="accent">&lt;script&gt;</span>')
  })

  it('skips blank lines, and is empty when there is no text', () => {
    assert.equal(html(line(text('One')), line(), line(text('  '))), 'One')
    assert.equal(html(line()), '')
    assert.equal(headlineToHtml(null), '')
  })
})
