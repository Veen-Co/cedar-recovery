import type { Category, Post, Project } from 'types'

import { pathFor } from './links'
import { cardTarget } from './resource'

// How a post or project looks as a card, wherever one is listed.

// The SEO image when there is one (the admin fills it from the hero), so a
// card and a shared link show the same picture. A post's card can open its
// resource instead of the post (see cardTarget).
export const postCard = (post: Post) => ({
  title: post.title,
  labels: (post.categories ?? [])
    .filter((category): category is Category => typeof category === 'object')
    .map((category) => category.name),
  text: post.summary,
  image: post.meta?.image ?? post.hero?.image,
  ...cardTarget(post),
})

export const projectCard = (project: Project) => ({
  title: project.title,
  text: project.summary,
  image: project.meta?.image ?? project.hero?.image,
  href: pathFor({ relationTo: 'projects', value: project }),
})
