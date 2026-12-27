import type { GlobalConfig } from 'payload'

import { isEditorOrAdmin } from '../access/roles'
import { urlField } from '../fields/urlField'
import { triggerDeployGlobalAlways } from '../hooks/triggerDeploy'

// Site-wide defaults the Astro layout falls back to when a page doesn't set
// its own: title format, description, share image, favicon, and the
// organization details in the site's structured data (JSON-LD).
export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site Settings',
  access: {
    read: () => true,
    update: isEditorOrAdmin,
  },
  hooks: {
    afterChange: [triggerDeployGlobalAlways],
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Search & sharing',
          fields: [
            { name: 'siteName', type: 'text', required: true },
            {
              name: 'titleTemplate',
              type: 'text',
              defaultValue: '%s',
              validate: (value: string | null | undefined) =>
                !value || value.includes('%s') ? true : 'Include %s where the page title goes.',
              admin: {
                description:
                  "Browser tab and search result titles. %s is the page's title, e.g. %s | Acme. A page's own SEO title is used as is. The home page uses the site name.",
              },
            },
            {
              name: 'defaultDescription',
              type: 'textarea',
              admin: { description: "For pages that don't set their own." },
            },
            {
              name: 'defaultImage',
              type: 'upload',
              relationTo: 'media',
              admin: {
                description:
                  "Shown when a page is shared, for pages that don't set their own. 1200×630 works everywhere.",
              },
            },
            {
              name: 'favicon',
              type: 'upload',
              relationTo: 'media',
              admin: { description: 'A square PNG, at least 512×512.' },
            },
            {
              name: 'allowIndexing',
              type: 'checkbox',
              label: 'Allow search engines',
              defaultValue: true,
              admin: {
                description:
                  'Turn off for a site that isn’t ready, like a staging copy. Applies on the next rebuild.',
              },
            },
          ],
        },
        {
          label: 'Posts',
          fields: [
            {
              // Defaults repeated in apps/web/src/lib/resource.ts, for a site
              // whose settings were saved before these fields existed.
              name: 'resourceButton',
              type: 'group',
              label: 'Resource button',
              admin: {
                description: "The text on a post's Resource button. It's the same on every post.",
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'document',
                      type: 'text',
                      label: 'For a document',
                      defaultValue: 'Open PDF',
                      admin: { width: '50%' },
                    },
                    {
                      name: 'external',
                      type: 'text',
                      label: 'For an external link',
                      defaultValue: 'Open resource',
                      admin: { width: '50%' },
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Organization',
          description: "Tells search engines who runs the site. Leave empty if it's not needed.",
          fields: [
            {
              name: 'organizationName',
              type: 'text',
              admin: { description: 'Defaults to the site name.' },
            },
            { name: 'logo', type: 'upload', relationTo: 'media' },
            {
              name: 'socialProfiles',
              type: 'array',
              admin: { description: 'Full URLs of the organization’s profiles elsewhere.' },
              fields: [{ ...urlField('url'), required: true }],
            },
          ],
        },
      ],
    },
  ],
}
