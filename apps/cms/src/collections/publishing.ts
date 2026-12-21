import type { Access, CollectionConfig } from 'payload'

import { canWriteContent, isEditorOrAdmin } from '../access/roles'
import { forceContributorDrafts } from '../hooks/forceContributorDrafts'
import { triggerDeployAfterDelete, triggerDeployOnPublish } from '../hooks/triggerDeploy'

/** Anonymous visitors (and the build) see published documents only. */
export const readPublished: Access = ({ req: { user } }) => {
  if (user) return true
  return { _status: { equals: 'published' } }
}

/**
 * Drafts, who can publish, and rebuilding the site when they do. Spread it
 * into any collection with drafts: page types get it from createPageType,
 * shared content such as FAQs uses it directly. canWriteContent and
 * forceContributorDrafts only work as a pair.
 */
export const publishing = {
  access: {
    read: readPublished,
    create: canWriteContent,
    update: canWriteContent,
    delete: isEditorOrAdmin,
  },
  hooks: {
    beforeOperation: [forceContributorDrafts],
    afterChange: [triggerDeployOnPublish],
    afterDelete: [triggerDeployAfterDelete],
  },
  versions: { drafts: true },
} satisfies Partial<CollectionConfig>
