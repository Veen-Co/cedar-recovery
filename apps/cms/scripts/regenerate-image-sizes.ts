// Makes every image's smaller sizes again. Run it after changing `imageSizes`
// in src/collections/Media.ts: uploads only get the sizes that exist at the
// time. Safe to run more than once.
//
//   pnpm media:sizes
import config from '@payload-config'
import { readFile } from 'fs/promises'
import path from 'path'
import { createLocalReq, getPayload } from 'payload'

import { baseName } from '../src/hooks/prepareImage'

const payload = await getPayload({ config })
const { upload } = payload.collections.media.config

/** The original, from the bucket when there is one, otherwise from disk. */
async function readOriginal(filename: string): Promise<Buffer> {
  const req = await createLocalReq({}, payload)
  for (const handler of upload.handlers ?? []) {
    const response = await handler(req, {
      doc: {} as never,
      headers: new Headers(),
      params: { collection: 'media', filename },
    })
    if (response instanceof Response) {
      if (!response.ok) throw new Error(`storage answered ${response.status}`)
      return Buffer.from(await response.arrayBuffer())
    }
  }
  return readFile(path.join(upload.staticDir as string, filename))
}

const failed: string[] = []
let done = 0
try {
  const { docs } = await payload.find({
    collection: 'media',
    depth: 0,
    pagination: false,
    sort: 'id',
  })
  const names = new Set<string>()
  // One at a time: resizing is heavy on memory.
  for (const { filename, focalX, focalY, id, mimeType } of docs) {
    if (!filename || !mimeType) continue
    const base = baseName(filename).toLowerCase()
    try {
      const data = await readOriginal(filename)
      await payload.update({
        collection: 'media',
        id,
        // Left out, the focal point would go back to the center.
        data: { focalX: focalX ?? 50, focalY: focalY ?? 50 },
        file: { data, mimetype: mimeType, name: filename, size: data.length },
        // Keeps the file's name, so links to it still work. Except when an
        // earlier image has the same name with another extension: their sizes
        // would overwrite each other, so this one gets a new name.
        overwriteExistingFiles: !names.has(base),
      })
      done++
    } catch (error) {
      failed.push(`${filename}: ${error instanceof Error ? error.message : error}`)
    }
    names.add(base)
  }
} finally {
  await payload.destroy()
}

console.log(`Made sizes for ${done} images.`)
// `payload run` exits 0 unless the script throws.
if (failed.length > 0) throw new Error(`Failed for ${failed.length}:\n${failed.join('\n')}`)
