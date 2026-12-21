import type { CollectionConfig } from 'payload'

import { isEditorOrAdmin } from '../access/roles'

// What visitors sent. Only app/forms/[id]/route.ts adds to it, after checking
// it against the form. These are personal details, so contributors and the
// public can't read them, and nobody can edit them.
export const FormSubmissions: CollectionConfig = {
  slug: 'form-submissions',
  labels: { singular: 'Submission', plural: 'Submissions' },
  admin: {
    group: 'Forms',
    useAsTitle: 'from',
    defaultColumns: ['from', 'formTitle', 'emailStatus', 'createdAt'],
    description: 'Kept until someone deletes them.',
  },
  defaultSort: '-createdAt',
  access: {
    create: () => false,
    read: isEditorOrAdmin,
    update: () => false,
    delete: isEditorOrAdmin,
  },
  fields: [
    {
      name: 'answers',
      type: 'array',
      custom: { rowLabel: ['label'] },
      // Copied, so they still make sense after the form is changed or deleted.
      fields: [
        // Already the row's title.
        { name: 'label', type: 'text', required: true, admin: { hidden: true } },
        { name: 'value', type: 'textarea' },
      ],
    },
    {
      name: 'from',
      type: 'text',
      admin: { position: 'sidebar', description: 'Their email address, or their first answer.' },
    },
    {
      name: 'formTitle',
      type: 'text',
      label: 'Form',
      admin: { position: 'sidebar' },
    },
    {
      name: 'form',
      type: 'relationship',
      relationTo: 'forms',
      admin: { hidden: true },
    },
    { name: 'page', type: 'text', admin: { position: 'sidebar' } },
    {
      name: 'emailStatus',
      type: 'select',
      label: 'Email',
      options: [
        { label: 'Sending', value: 'pending' },
        { label: 'Sent', value: 'sent' },
        { label: 'Failed', value: 'failed' },
        { label: 'Not sent: too many at once', value: 'paused' },
        { label: 'Not sent: no recipients', value: 'noRecipients' },
        { label: 'Not sent: email isn’t set up', value: 'notSetUp' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      // Recognizes repeat senders without storing their IP address (lib/forms.ts).
      name: 'sender',
      type: 'text',
      index: true,
      hidden: true,
    },
  ],
}
