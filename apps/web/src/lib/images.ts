import { resolveMediaUrl } from './cms'

// Turns a Media document into an <img>'s attributes, with every size the CMS
// made (`imageSizes` in apps/cms/src/collections/Media.ts) so a phone doesn't
// download a desktop photo. MediaImage.astro and lexicalToHtml both use it.

interface ImageFile {
  url?: string | null
  width?: number | null
  height?: number | null
}

// A structural type, so a populated Media document fits without a cast.
interface MediaDoc extends ImageFile {
  alt?: string | null
  focalX?: number | null
  focalY?: number | null
  sizes?: Record<string, ImageFile | null | undefined> | null
}

/** A populated Media document. One that's been deleted is a bare ID, or null. */
const asMedia = (media: unknown) =>
  (typeof media === 'object' ? media : null) as MediaDoc | null | undefined

export interface ImageAttributes {
  src: string
  srcset?: string
  sizes?: string
  alt: string
  width?: number
  height?: number
}

/**
 * Null when there's no image to show. `sizes` says how wide the image is on
 * the page, as in HTML. Without it, the browser assumes the full window width.
 */
export function imageAttributes(
  value: unknown,
  sizes = '100vw',
  mediaUrl: (url?: string | null) => string | undefined = resolveMediaUrl,
): ImageAttributes | null {
  const media = asMedia(value)
  const original = mediaUrl(media?.url)
  if (!media || !original) return null

  const { alt, width, height } = media
  const dimensions = width && height ? { width, height } : {}
  const base = { src: original, alt: alt ?? '', ...dimensions }
  if (!width || !height) return base

  const made = Object.values(media.sizes ?? {})
  const candidates = made
    .flatMap((size) => {
      const url = mediaUrl(size?.url)
      return url && size?.width && size.height
        ? [{ url, width: size.width, height: size.height }]
        : []
    })
    // Every candidate has to be the same picture, so cropped sizes don't count.
    .filter((size) => Math.abs(size.height - (size.width * height) / width) <= 1)
    .sort((a, b) => a.width - b.width)
  if (candidates.length === 0) return base

  // A missing size means the original was narrower, so the original is the
  // widest there is. Otherwise it's only bigger than anything needs.
  if (made.some((size) => !size?.url)) candidates.push({ url: original, width, height })
  return {
    ...base,
    src: candidates[candidates.length - 1].url,
    srcset: candidates.map((size) => `${size.url} ${size.width}w`).join(', '),
    sizes,
  }
}

/**
 * Classes that fill the image's box and keep its focal point in view. Rounded
 * to 10%, because the Content Security Policy rules out inline styles, so each
 * position needs a class in styles/global.css.
 */
export function coverClasses(value: unknown): string {
  const media = asMedia(value)
  const step = (percent?: number | null) =>
    Math.min(100, Math.max(0, Math.round((percent ?? 50) / 10) * 10))
  return `object-focal focal-x-${step(media?.focalX)} focal-y-${step(media?.focalY)}`
}

/** For social cards: the cropped size made for them, or else the original. */
export function shareImageUrl(value: unknown): string | undefined {
  const media = asMedia(value)
  return resolveMediaUrl(media?.sizes?.og?.url || media?.url)
}
