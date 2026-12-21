// Fills an empty local site with sample content (src/lib/sampleContent.ts).
// `pnpm db:reset` at the repo root clears it again.
//
//   pnpm sample:content
import config from '@payload-config'
import { getPayload } from 'payload'

import { createSampleContent } from '../src/lib/sampleContent'

// Local only: this publishes pages and replaces the home page and navigation.
const { hostname } = new URL(process.env.DATABASE_URL || 'postgres://unset')
if (hostname !== 'localhost' && hostname !== '127.0.0.1') {
  throw new Error(`DATABASE_URL points at ${hostname}. Sample content is for a local database.`)
}
if (process.env.S3_BUCKET) {
  throw new Error('S3_BUCKET is set, so the sample images would go to a real bucket. Unset it.')
}

const payload = await getPayload({ config })
try {
  const { _status } = await payload.findGlobal({ slug: 'home' })
  const used = _status === 'published' ? ['home'] : []
  for (const collection of ['pages', 'posts', 'projects', 'utility-pages', 'media'] as const) {
    if ((await payload.count({ collection })).totalDocs > 0) used.push(collection)
  }
  if (used.length > 0) {
    throw new Error(
      `This site already has content (${used.join(', ')}), so nothing was added. To start over, run \`pnpm db:reset\` at the repo root, then \`pnpm migrate\`.`,
    )
  }
  await createSampleContent(payload)
} finally {
  await payload.destroy()
}
console.log('Sample content added. Run `pnpm dev`, then open http://localhost:4321/sample.')
