import type { CollectionConfig } from 'payload'
import { slugField } from 'payload'
import { isEditorOrAdmin } from '../access/roles'
import { triggerDeployAfterDelete, triggerDeployAlways } from '../hooks/triggerDeploy'

export const Categories: CollectionConfig = {
  slug: 'categories',
  admin: {
    useAsTitle: 'name',
  },
  access: {
    read: () => true,
    // No drafts here, so every save is live. Contributors only pick from these.
    create: isEditorOrAdmin,
    update: isEditorOrAdmin,
    delete: isEditorOrAdmin,
  },
  hooks: {
    afterChange: [triggerDeployAlways],
    afterDelete: [triggerDeployAfterDelete],
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    slugField({ useAsSlug: 'name' }),
    { name: 'description', type: 'textarea' },
  ],
}
