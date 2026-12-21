import type { CollectionConfig, TextFieldSingleValidation } from 'payload'

import { isEditorOrAdmin } from '../access/roles'
import { linkField } from '../fields/link'
import { triggerDeployAfterDelete, triggerDeployAlways } from '../hooks/triggerDeploy'

// Old paths that should send visitors somewhere else. apps/web turns these
// into redirect pages at build time (astro.config.mjs).
//
// A path, not a pattern: Astro would read [brackets] as a dynamic route, and
// a query or # never reaches a static host.
const validateFrom: TextFieldSingleValidation = (value) => {
  if (!value) return 'Enter the old path, e.g. /old-page.'
  if (!value.startsWith('/') || value.startsWith('//')) return 'Start with a single /.'
  if (!/^\/[A-Za-z0-9\-._~/%]*$/.test(value)) {
    return 'Use a plain path: letters, numbers, and - _ . ~ / only.'
  }
  return true
}

export const Redirects: CollectionConfig = {
  slug: 'redirects',
  admin: {
    useAsTitle: 'from',
    defaultColumns: ['from', 'to.type', 'updatedAt'],
    group: 'Site',
    description: 'Takes effect on the next rebuild.',
  },
  access: {
    read: () => true,
    // No drafts, so a save is live straight away.
    create: isEditorOrAdmin,
    update: isEditorOrAdmin,
    delete: isEditorOrAdmin,
  },
  hooks: {
    beforeValidate: [
      // "/old-page/" and "/old-page" are the same page on a static host.
      ({ data }) => {
        if (typeof data?.from === 'string' && data.from.length > 1) {
          data.from = data.from.trim().replace(/\/+$/, '')
        }
        return data
      },
    ],
    afterChange: [triggerDeployAlways],
    afterDelete: [triggerDeployAfterDelete],
  },
  fields: [
    {
      name: 'from',
      type: 'text',
      label: 'Old path',
      required: true,
      unique: true,
      index: true,
      validate: validateFrom,
    },
    linkField({ name: 'to', label: 'Send visitors to', withLabel: false, required: true }),
  ],
}
