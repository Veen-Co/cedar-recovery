import type { Post } from 'types'

const idOf = (ref: number | { id: number }) => (typeof ref === 'object' ? ref.id : ref)

/**
 * The posts to show under a post: the ones its editor picked, in their order,
 * or else the first in `posts` (newest first) that share a category. `posts`
 * holds published posts only, so a pick that isn't published drops out.
 */
export function relatedPosts(post: Post, posts: Post[], limit = 3): Post[] {
  const others = posts.filter(({ id }) => id !== post.id)
  if (post.relatedPosts?.length) {
    return post.relatedPosts
      .flatMap((ref) => others.find(({ id }) => id === idOf(ref)) ?? [])
      .slice(0, limit)
  }
  const categories = new Set((post.categories ?? []).map(idOf))
  return others
    .filter((other) => other.categories?.some((category) => categories.has(idOf(category))))
    .slice(0, limit)
}
