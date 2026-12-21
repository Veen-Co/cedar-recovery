import type { CollectionConfig } from 'payload'

import { bodyEditor } from '../fields/bodyEditor'
import { publishing } from './publishing'

// Questions and answers, written once and picked by any FAQ section.
export const FAQs: CollectionConfig = {
  slug: 'faqs',
  labels: { singular: 'FAQ', plural: 'FAQs' },
  ...publishing,
  admin: {
    group: 'Shared content',
    useAsTitle: 'question',
    defaultColumns: ['question', '_status', 'updatedAt'],
    description: 'Changing an answer here changes it on every page that shows it.',
  },
  fields: [
    { name: 'question', type: 'text', required: true },
    { name: 'answer', type: 'richText', required: true, editor: bodyEditor() },
  ],
}
