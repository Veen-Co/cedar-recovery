import type { CollectionConfig, FieldAccess } from 'payload'

import { publishing } from './publishing'

const editorOrAdmin: FieldAccess = ({ req: { user } }) =>
  user?.role === 'admin' || user?.role === 'editor'

// `type` values. The site draws each one (apps/web/src/components/blocks/Form.astro)
// and lib/forms.ts checks what comes back, so add a type in all three places.
export const formFieldTypes = [
  { label: 'Text', value: 'text' },
  { label: 'Email', value: 'email' },
  { label: 'Phone', value: 'phone' },
  { label: 'Long text', value: 'textarea' },
  { label: 'Dropdown', value: 'select' },
  { label: 'Checkbox', value: 'checkbox' },
] as const

// Forms, built once and placed on any page with the Form block. What visitors
// send goes to app/forms/[id]/route.ts and is kept in FormSubmissions.
//
// Payload's own form plugin isn't used: it lets anyone create submissions
// through the API without checking them against the form, and a notification
// can be addressed to whatever a visitor typed, which turns a form into a way
// to email strangers.
export const Forms: CollectionConfig = {
  slug: 'forms',
  ...publishing,
  admin: {
    group: 'Forms',
    useAsTitle: 'title',
    defaultColumns: ['title', '_status', 'updatedAt'],
    description: 'Put a form on a page with the Form section.',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      admin: { description: 'For your own use, and the subject of the notification email.' },
    },
    {
      name: 'fields',
      type: 'array',
      labels: { singular: 'Field', plural: 'Fields' },
      required: true,
      minRows: 1,
      maxRows: 30,
      admin: { initCollapsed: true },
      custom: { rowLabel: ['label'] },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'label', type: 'text', required: true, admin: { width: '50%' } },
            {
              name: 'type',
              type: 'select',
              required: true,
              defaultValue: 'text',
              options: [...formFieldTypes],
              admin: { width: '50%', isClearable: false },
            },
          ],
        },
        {
          name: 'options',
          type: 'array',
          labels: { singular: 'Option', plural: 'Options' },
          minRows: 1,
          admin: { condition: (_, siblings) => siblings?.type === 'select' },
          fields: [{ name: 'label', type: 'text', required: true }],
        },
        { name: 'help', type: 'text', admin: { description: 'Optional. Shown under the field.' } },
        {
          type: 'row',
          fields: [
            { name: 'required', type: 'checkbox', admin: { width: '50%' } },
            {
              name: 'halfWidth',
              type: 'checkbox',
              admin: { width: '50%', description: 'Two in a row sit side by side.' },
            },
          ],
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'submitLabel',
          type: 'text',
          label: 'Button text',
          defaultValue: 'Send',
          required: true,
          admin: { width: '50%' },
        },
        {
          name: 'confirmation',
          type: 'textarea',
          label: 'Message after sending',
          defaultValue: 'Thanks! We’ll be in touch soon.',
          required: true,
          admin: { width: '50%' },
        },
      ],
    },
    {
      name: 'recipients',
      type: 'array',
      label: 'Email each submission to',
      labels: { singular: 'Recipient', plural: 'Recipients' },
      maxRows: 10,
      // Pages load their form as an anonymous visitor would, so without `read`
      // these addresses would be public. Contributors don't choose who gets mail.
      access: { read: editorOrAdmin, create: editorOrAdmin, update: editorOrAdmin },
      admin: {
        description:
          'Optional. Every submission is also kept under Submissions. Replying goes to the first email address the visitor filled in.',
      },
      custom: { rowLabel: ['email'] },
      fields: [{ name: 'email', type: 'email', required: true }],
    },
  ],
}
