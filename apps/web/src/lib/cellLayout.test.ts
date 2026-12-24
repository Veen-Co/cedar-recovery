import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { cellSpans } from './cellLayout'

describe('cellSpans', () => {
  it('shares the row equally by default', () => {
    assert.deepEqual(cellSpans([null]), [24])
    assert.deepEqual(cellSpans(['equal', 'equal']), [12, 12])
    assert.deepEqual(cellSpans([null, null, null, null]), [6, 6, 6, 6])
  })

  it('gives equal cells what fixed ones leave', () => {
    assert.deepEqual(cellSpans(['2/3', 'equal']), [16, 8])
    assert.deepEqual(cellSpans(['1/3', '1/4', '5/12']), [8, 6, 10])
    assert.deepEqual(cellSpans(['1/4', 'equal', 'equal']), [6, 9, 9])
  })

  it('puts any remainder on the last equal cell', () => {
    assert.deepEqual(cellSpans(['1/3', null, null, null]), [8, 5, 5, 6])
  })

  it('leaves room when fixed widths fall short of the row', () => {
    // A lone half-width cell stays half width.
    assert.deepEqual(cellSpans(['1/2']), [12])
  })

  it('still renders a row that overflows', () => {
    assert.deepEqual(cellSpans(['3/4', '1/2', null]), [18, 12, 1])
  })
})
