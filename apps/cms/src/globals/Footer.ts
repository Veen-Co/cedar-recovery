import type { GlobalConfig } from 'payload'

import { isEditorOrAdmin } from '../access/roles'
import { linkGroup } from '../fields/link'
import { triggerDeployGlobalAlways } from '../hooks/triggerDeploy'

export const Footer: GlobalConfig = {
  slug: 'footer',
  admin: { group: 'Site' },
  access: {
    read: () => true,
    update: isEditorOrAdmin,
  },
  hooks: {
    afterChange: [triggerDeployGlobalAlways],
  },
  fields: [
    {
      name: 'columns',
      type: 'array',
      maxRows: 4,
      admin: { initCollapsed: true },
      fields: [{ name: 'heading', type: 'text' }, linkGroup({ maxRows: 8 })],
    },
    linkGroup({
      name: 'legalLinks',
      label: 'Legal links',
      maxRows: 6,
    }),
    {
      name: 'copyright',
      type: 'text',
      admin: { description: '{year} becomes the current year, e.g. © {year} Acme Inc.' },
    },
  ],
}
