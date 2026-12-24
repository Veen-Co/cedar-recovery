import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import type { Post } from 'types'

import { relatedPosts } from './relatedPosts'

const post = (id: number, categories: unknown[] = [], related?: unknown[]) =>
  ({ id, categories, relatedPosts: related }) as Post
const ids = (posts: Post[]) => posts.map(({ id }) => id)

describe('relatedPosts', () => {
  it('shows picks in their order, without ones that are not published', () => {
    const current = post(1, [], [3, 99, { id: 2 }])
    assert.deepEqual(ids(relatedPosts(current, [current, post(2), post(3)])), [3, 2])
  })

  it('falls back to the newest sharing a category, never the post itself', () => {
    const current = post(1, [{ id: 10 }])
    const all = [
      post(5, [10]),
      current,
      post(4, [20]),
      post(3, [{ id: 10 }, 20]),
      post(2, [10]),
      post(6, [10]),
    ]
    assert.deepEqual(ids(relatedPosts(current, all)), [5, 3, 2])
  })

  it('shows none for a post without picks or categories', () => {
    assert.deepEqual(relatedPosts(post(1), [post(1), post(2)]), [])
  })
})
