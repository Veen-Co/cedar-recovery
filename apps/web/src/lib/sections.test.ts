import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { describe, it } from 'node:test'

import { sectionClasses } from './sections'

describe('sectionClasses', () => {
  it('falls back to the default background', () => {
    assert.deepEqual(sectionClasses('faq', null), ['surface-default', 'py-16'])
    assert.deepEqual(sectionClasses('faq', { surface: 'gone' }), ['surface-default', 'py-16'])
  })

  it('spaces by block type', () => {
    assert.deepEqual(sectionClasses('callToAction', { surface: 'dark' }), ['surface-dark', 'py-24'])
  })

  it('has styles for every background the CMS offers', () => {
    const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8')
    const offered = read('../../../cms/src/fields/sectionSettings.ts').match(/(?<=value: ')\w+/g)
    const css = read('../styles/global.css')
    assert.ok(offered && offered.length >= 4)
    for (const surface of offered) {
      assert.deepEqual(sectionClasses('faq', { surface })[0], `surface-${surface}`)
      assert.ok(css.includes(`.surface-${surface}`), surface)
    }
  })
})
