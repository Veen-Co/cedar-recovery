import path from 'path'
import type { CollectionConfig } from 'payload'
import { fileURLToPath } from 'url'

import { Media } from './Media'

// PDFs for visitors to open: brochures, price lists, forms. Separate from
// Media, so a PDF never turns up where an image is expected. Every link field
// can point at one, as can links in rich text.
export const Documents: CollectionConfig = {
  slug: 'documents',
  labels: { singular: 'Document', plural: 'Documents' },
  admin: {
    description: 'PDFs to link to. Anyone with the link can open one, even before it’s used.',
  },
  // Files are live on upload, like Media, so the same people can change them.
  access: Media.access,
  hooks: Media.hooks,
  fields: [],
  upload: {
    // Only used when S3_BUCKET is unset (local dev). Inside Media's folder, so
    // Git ignores it too.
    staticDir: path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../media/documents'),
    mimeTypes: ['application/pdf'],
  },
}
