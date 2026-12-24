import type { CollectionBeforeOperationHook } from 'payload'
import sharp from 'sharp'

// Keeps a huge photo from being stored, and published, at full size.
const MAX_EDGE = 2560

/** "photo.jpg" → "photo". Also drops the "-480x270" a generated size ends in. */
export const baseName = (filename: string) =>
  filename.replace(/\.[^.]*$/, '').replace(/-\d+x\d+$/, '') || 'image'

/**
 * Cleans up a new image before Payload stores it and makes its smaller sizes.
 *
 * - Photos carry hidden details, often the exact place they were taken, and
 *   Payload publishes the original file as is. This removes them.
 * - Phones store a portrait photo sideways with a note to turn it. Payload
 *   records the sideways width and height, so the site would reserve the wrong
 *   space. This turns the picture itself.
 * - The sizes are all WebP, named after the original without its extension, so
 *   photo.jpg and photo.png would overwrite each other's. This gives the second
 *   one its own name.
 */
export const prepareImage: CollectionBeforeOperationHook = async ({
  args,
  collection,
  operation,
  req,
}) => {
  const { file } = req
  if (!file?.data?.length || (operation !== 'create' && operation !== 'update')) return args

  req.file = { ...file, ...(await cleanImage(file.data)) }

  // Set when an image is being processed again and has to keep its name.
  if (!(args as { overwriteExistingFiles?: boolean }).overwriteExistingFiles) {
    const extension = file.name.match(/\.[^.]*$/)?.[0] ?? ''
    const base = baseName(file.name)
    const { docs } = await req.payload.find({
      collection: collection.slug as 'media',
      where: { filename: { contains: base } },
      depth: 0,
      pagination: false,
      req,
      select: { filename: true },
    })
    const taken = new Set(docs.map((doc) => baseName(doc.filename ?? '').toLowerCase()))
    let name = base
    for (let count = 1; taken.has(name.toLowerCase()); count++) name = `${base}-${count}`
    req.file.name = `${name}${extension}`
  }
  return args
}

async function cleanImage(original: Buffer): Promise<{ data?: Buffer; size?: number }> {
  try {
    const image = sharp(original)
    const { exif, height = 0, iptc, pages = 1, width = 0, xmp } = await image.metadata()
    const tooBig = Math.max(width, height) > MAX_EDGE
    // Payload already rewrites animated images, which drops their details.
    if (pages > 1 || !(exif || iptc || xmp || tooBig)) return {}
    const data = await image
      .rotate()
      .resize({ width: MAX_EDGE, height: MAX_EDGE, fit: 'inside', withoutEnlargement: true })
      // Each applies only to an image already in that format.
      .jpeg({ quality: 90, force: false })
      .webp({ quality: 90, force: false })
      .toBuffer()
    return { data, size: data.length }
  } catch {
    // Not an image sharp can read. Payload checks the file next and refuses it
    // with a proper message.
    return {}
  }
}
