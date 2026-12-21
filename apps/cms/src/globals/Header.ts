import type { GlobalConfig } from 'payload'

import { isEditorOrAdmin } from '../access/roles'
import { linkField, linkGroup } from '../fields/link'
import { triggerDeployGlobalAlways } from '../hooks/triggerDeploy'

// Site navigation. No drafts: a save is live, so only editors and admins can
// make one.
export const Header: GlobalConfig = {
  slug: 'header',
  admin: { group: 'Site' },
  access: {
    read: () => true,
    update: isEditorOrAdmin,
  },
  hooks: {
    afterChange: [triggerDeployGlobalAlways],
  },
  fields: [
    linkGroup({ name: 'navItems', label: 'Navigation', maxRows: 8 }),
    linkField({
      name: 'cta',
      label: 'Button',
      appearance: true,
      admin: { description: 'Optional. Shown after the navigation.' },
    }),
  ],
}
