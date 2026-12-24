import path from 'path'
import type { CollectionConfig, ImageSize } from 'payload'
import { fileURLToPath } from 'url'
import { isEditorOrAdmin, isSignedIn } from '../access/roles'
import { prepareImage } from '../hooks/prepareImage'
import { triggerDeployAfterDelete, triggerDeployAlways } from '../hooks/triggerDeploy'

// The whole image at a given width. WebP, because it's far smaller than JPEG or
// PNG at the same quality. An image narrower than this doesn't get the size.
const atWidth = (name: string, width: number): ImageSize => ({
  name,
  width,
  formatOptions: { format: 'webp', options: { quality: 80 } },
})

export const Media: CollectionConfig = {
  slug: 'media',
  access: {
    read: () => true,
    // Contributors can upload for their drafts. Editing or deleting is limited
    // because it would change what published pages show.
    create: isSignedIn,
    update: isEditorOrAdmin,
    delete: isEditorOrAdmin,
  },
  hooks: {
    beforeOperation: [prepareImage],
    // Alt text and replaced files show on published pages straight away.
    afterChange: [triggerDeployAlways],
    afterDelete: [triggerDeployAfterDelete],
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
    },
  ],
  upload: {
    // Browsers pick the one that fits (apps/web/src/lib/images.ts, which reads
    // whatever is listed here). They're never cropped: the site does that, around
    // the focal point an editor sets. After changing the list, create a migration
    // and run `pnpm media:sizes`.
    imageSizes: [
      atWidth('small', 480),
      atWidth('medium', 960),
      atWidth('large', 1440),
      atWidth('xlarge', 1920),
      // For social cards, so this one is cropped, around the focal point. It
      // keeps the original's format, which more of those sites accept.
      { name: 'og', width: 1200, height: 630 },
    ],
    focalPoint: true,
    adminThumbnail: ({ doc }) => {
      const { sizes, url } = doc as { sizes?: { small?: { url?: string } }; url?: string }
      return sizes?.small?.url ?? url ?? null
    },
    // Only used when S3_BUCKET is unset (local dev). Git ignores this folder.
    staticDir: path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../media'),
    // Raster images only. Add types per project as needed. SVG is left out on
    // purpose: it can carry scripts, and sharp rasterizes it through librsvg.
    mimeTypes: ['image/avif', 'image/gif', 'image/jpeg', 'image/png', 'image/webp'],
  },
}
