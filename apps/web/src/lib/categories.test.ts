import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import type { Category, Post } from 'types'

import { usedCategories } from './categories'

const category = (id: number, name: string) => ({ id, name, slug: name.toLowerCase() }) as Category
const post = (categories: Post['categories']) => ({ categories }) as Post

const grief = category(1, 'Grief')
const sleep = category(2, 'Sleep')
const adhd = category(3, 'ADHD')

describe('usedCategories', () => {
  it('keeps only categories a post is in, in the order given', () => {
    const posts = [post([adhd]), post([grief, adhd])]
    assert.deepEqual(usedCategories([grief, sleep, adhd], posts), [grief, adhd])
  })

  it('counts categories given as bare IDs', () => {
    assert.deepEqual(usedCategories([grief, sleep], [post([2])]), [sleep])
  })

  it('returns nothing when no post has a category', () => {
    assert.deepEqual(usedCategories([grief], [post(null), post([])]), [])
  })
})
