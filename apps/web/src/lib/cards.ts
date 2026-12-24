import type { Post, Project } from 'types'

import { pathFor } from './links'

// How a post or project looks as a card, wherever one is listed.

// The SEO image when there is one (the admin fills it from the hero), so a
// card and a shared link show the same picture.
export const postCard = (post: Post) => ({
  title: post.title,
  text: post.summary,
  image: post.meta?.image ?? post.hero?.image,
  href: pathFor({ relationTo: 'posts', value: post }),
})

export const projectCard = (project: Project) => ({
  title: project.title,
  text: project.summary,
  image: project.meta?.image ?? project.hero?.image,
  href: pathFor({ relationTo: 'projects', value: project }),
})
