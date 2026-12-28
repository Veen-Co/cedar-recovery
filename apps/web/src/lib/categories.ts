import type { Category, Post } from 'types'

/**
 * The categories at least one of these posts is in, in the order given. Only
 * published posts reach the site, so a category used only by drafts, or by
 * nothing yet, is left out.
 */
export function usedCategories(categories: Category[], posts: Post[]): Category[] {
  const used = new Set(
    posts.flatMap((post) =>
      (post.categories ?? []).map((category) =>
        typeof category === 'object' ? category.id : category,
      ),
    ),
  )
  return categories.filter((category) => used.has(category.id))
}
