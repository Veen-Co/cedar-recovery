import { createPageType } from './createPageType'

// Portfolio items or case studies, at /projects/<slug>. The slug is fixed,
// so the URL and database stay the same on every site; rename it per site
// with the labels below, which only change what the admin shows.
export const Projects = createPageType({
  slug: 'projects',
  labels: { singular: 'Project', plural: 'Projects' },
  admin: {
    defaultColumns: ['title', 'slug', '_status'],
  },
  contentFields: [
    {
      name: 'summary',
      type: 'textarea',
      required: true,
      admin: { description: 'Shown on the projects list and in link previews.' },
    },
  ],
})
