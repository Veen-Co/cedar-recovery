import { bodyEditor } from '../fields/bodyEditor'
import { createPageType } from './createPageType'

// Plain text pages such as a privacy policy or terms of service, served at
// the site root (/privacy-policy) alongside Pages. Their slugs share Pages'
// URL space, so createPageType refuses a slug either one already uses.
export const UtilityPages = createPageType({
  slug: 'utility-pages',
  labels: { singular: 'Utility Page', plural: 'Utility Pages' },
  admin: {
    description: 'Legal and other plain text pages, like a privacy policy. Shown at /<slug>.',
    defaultColumns: ['title', 'slug', '_status'],
  },
  hero: false,
  layout: false,
  contentFields: [
    {
      name: 'lastUpdated',
      type: 'date',
      admin: {
        position: 'sidebar',
        description: 'Shown on the page as "Last updated". Leave empty to hide it.',
      },
    },
    { name: 'body', type: 'richText', editor: bodyEditor() },
  ],
})
