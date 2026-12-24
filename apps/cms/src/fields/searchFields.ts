import type { Field, TextFieldSingleValidation } from 'payload'
import { text as defaultTextValidate } from 'payload/shared'

// Stricter than urlField: a canonical URL is a page, so not mailto: or tel:,
// and it has to be a full URL or a path from the site root.
const validateCanonical: TextFieldSingleValidation = (value, args) => {
  const base = defaultTextValidate(value, args)
  if (base !== true || !value) return base
  return (
    (/^(https?:\/\/[^\s/]|\/(?!\/))\S*$/.test(value) && URL.canParse(value, 'https://x.invalid')) ||
    'Use a full URL (https://...), or a path on this site starting with /.'
  )
}

/**
 * Search settings every page's SEO group ends with, after the SEO plugin's own
 * fields. Page types get them from seoTab, page globals through the plugin's
 * `fields` option (payload.config.ts). apps/web's Layout.astro renders both,
 * and leaves such pages out of the sitemap.
 */
export const searchFields = (): Field[] => [
  {
    name: 'noIndex',
    type: 'checkbox',
    label: 'Hide from search engines',
    defaultValue: false,
    admin: {
      description: 'Visitors can still open the page. Also leaves it out of the sitemap.',
    },
  },
  {
    name: 'canonical',
    type: 'text',
    label: 'Canonical URL',
    validate: validateCanonical,
    admin: {
      description:
        'Leave empty unless this page copies another one. Then enter the original’s address, so search engines list that instead.',
    },
  },
]
