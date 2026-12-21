import { createPageGlobal } from './createPageGlobal'

// The pages that list every post or project. The cards come from the
// collection; what's around them is edited here: the hero above, sections
// below, and SEO. Until one is published, the site shows its default title and
// the cards.
const createListPage = (slug: string, title: string, path: string) =>
  createPageGlobal({
    slug,
    label: `${title} page`,
    admin: {
      description: `The ${path} page. Its cards are added automatically, newest first. Sections on the Content tab appear below them.`,
    },
    identity: [
      {
        name: 'title',
        type: 'text',
        required: true,
        defaultValue: title,
        admin: { description: 'The heading, unless the hero has its own, and the browser tab.' },
      },
    ],
  })

export const PostsPage = createListPage('posts-page', 'Posts', '/posts')
export const ProjectsPage = createListPage('projects-page', 'Projects', '/projects')
