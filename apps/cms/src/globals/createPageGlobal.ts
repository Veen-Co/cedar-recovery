import type { GlobalConfig } from 'payload'

import { canWriteContent } from '../access/roles'
import { pageTabs, type PageTabsOptions } from '../collections/createPageType'
import { readPublished } from '../collections/publishing'
import { forceContributorDrafts } from '../hooks/forceContributorDrafts'
import { triggerDeployGlobalOnPublish } from '../hooks/triggerDeploy'

export interface PageGlobalOptions extends PageTabsOptions {
  slug: string
  label?: GlobalConfig['label']
  admin?: GlobalConfig['admin']
}

/**
 * A page there's exactly one of, at a fixed URL: the home page, or a list page
 * such as /posts. The same tabs and publish rules as createPageType, but it
 * can't be deleted, duplicated or given another slug.
 *
 * Add its slug to the SEO plugin's `globals` in payload.config.ts, which merges
 * the SEO tab onto this first tabs field.
 */
export const createPageGlobal = ({
  slug,
  label,
  admin,
  ...tabs
}: PageGlobalOptions): GlobalConfig => ({
  slug,
  ...(label ? { label } : {}),
  ...(admin ? { admin } : {}),
  access: {
    read: readPublished,
    update: canWriteContent,
  },
  hooks: {
    beforeOperation: [forceContributorDrafts],
    afterChange: [triggerDeployGlobalOnPublish],
  },
  versions: { drafts: true },
  fields: [{ type: 'tabs', tabs: pageTabs(tabs) }],
})
