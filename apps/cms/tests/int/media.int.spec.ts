import { readdir, readFile } from 'fs/promises'
import path from 'path'
import { getPayload, Payload } from 'payload'
import config from '@/payload.config'
import sharp from 'sharp'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { assertSafeTestDatabase } from '../helpers/seedUser'

const stamp = Date.now()
const folder = path.resolve(import.meta.dirname, '../../media')
const created: { collection: 'media' | 'authors' | 'posts' | 'categories'; id: number }[] = []
let payload: Payload

const canvas = (width: number, height: number) =>
  sharp({ create: { width, height, channels: 3, background: '#88aadd' } })

const upload = async (data: Buffer, name: string, mimetype = 'image/jpeg', extra = {}) => {
  const media = await payload.create({
    collection: 'media',
    data: { alt: 'test', ...extra },
    file: { data, mimetype, name, size: data.length },
  })
  created.push({ collection: 'media', id: media.id })
  return media
}
const stored = (filename?: string | null) => readFile(path.join(folder, filename!))

beforeAll(async () => {
  assertSafeTestDatabase()
  payload = await getPayload({ config: await config })
})

afterAll(async () => {
  for (const { collection, id } of created.reverse())
    await payload.delete({ collection, id }).catch(() => {})
})

describe('uploaded images', () => {
  it('get a WebP copy at each width, and none wider than the original', async () => {
    const { sizes } = await upload(await canvas(1200, 800).jpeg().toBuffer(), `sizes-${stamp}.jpg`)
    expect(sizes?.small).toMatchObject({ width: 480, height: 320, mimeType: 'image/webp' })
    expect(sizes?.medium?.width).toBe(960)
    expect(sizes?.large?.width).toBeNull()
    expect(sizes?.og).toMatchObject({ width: 1200, height: 630, mimeType: 'image/jpeg' })
    expect((await sharp(await stored(sizes?.small?.filename)).metadata()).width).toBe(480)
  })

  it('lose hidden details such as where a photo was taken', async () => {
    const data = await canvas(600, 400)
      .withExif({ IFD3: { GPSLatitudeRef: 'N', GPSLatitude: '51/1 30/1 0/1' } })
      .jpeg()
      .toBuffer()
    expect((await sharp(data).metadata()).exif).toBeDefined()
    const media = await upload(data, `gps-${stamp}.jpg`)
    expect((await sharp(await stored(media.filename)).metadata()).exif).toBeUndefined()
  })

  it('are turned upright, with the size they show at', async () => {
    const data = await canvas(1000, 600).jpeg().withMetadata({ orientation: 6 }).toBuffer()
    const media = await upload(data, `portrait-${stamp}.jpg`)
    expect(media).toMatchObject({ width: 600, height: 1000 })
    expect(media.sizes?.small).toMatchObject({ width: 480, height: 800 })
  })

  it('are scaled down when huge, and otherwise stored as they came', async () => {
    const huge = await upload(await canvas(4000, 2000).jpeg().toBuffer(), `huge-${stamp}.jpg`)
    expect(huge).toMatchObject({ width: 2560, height: 1280 })
    const data = await canvas(300, 200).png().toBuffer()
    const plain = await upload(data, `plain-${stamp}.png`, 'image/png')
    expect((await stored(plain.filename)).equals(data)).toBe(true)
  })

  it('keep their own sizes when two differ only by extension', async () => {
    const jpg = await upload(await canvas(600, 400).jpeg().toBuffer(), `same-${stamp}.jpg`)
    const png = await upload(
      await canvas(600, 400).png().toBuffer(),
      `same-${stamp}.png`,
      'image/png',
    )
    expect(png.filename).toBe(`same-${stamp}-1.png`)
    expect(png.sizes?.small?.filename).not.toBe(jpg.sizes?.small?.filename)
    // Someone saving a size from the site and uploading it back.
    const again = await upload(
      await canvas(480, 320).webp().toBuffer(),
      jpg.sizes!.small!.filename!,
      'image/webp',
    )
    expect(again.filename).toBe(`same-${stamp}-2.webp`)
  })

  it('crop the social image around the focal point', async () => {
    // Left half black, right half white.
    const data = await sharp({
      create: { width: 2400, height: 630, channels: 3, background: '#000' },
    })
      .composite([
        {
          input: await sharp({
            create: { width: 1200, height: 630, channels: 3, background: '#fff' },
          })
            .png()
            .toBuffer(),
          left: 1200,
          top: 0,
        },
      ])
      .jpeg()
      .toBuffer()
    const media = await upload(data, `focal-${stamp}.jpg`, 'image/jpeg', {
      focalX: 90,
      focalY: 50,
    })
    const { channels } = await sharp(await stored(media.sizes?.og?.filename)).stats()
    expect(channels[0].mean).toBeGreaterThan(240)
  })

  it('still refuse a file that is not an image', async () => {
    const data = Buffer.from('not an image')
    await expect(upload(data, `fake-${stamp}.jpg`)).rejects.toThrow()
  })

  it('take their files with them when deleted', async () => {
    const media = await upload(await canvas(600, 400).jpeg().toBuffer(), `gone-${stamp}.jpg`)
    await payload.delete({ collection: 'media', id: media.id })
    expect((await readdir(folder)).filter((file) => file.startsWith(`gone-${stamp}`))).toEqual([])
  })
})

describe('authors and related posts', () => {
  let count = 0
  const createPost = async (extra: Record<string, unknown> = {}) => {
    const post = await payload.create({
      collection: 'posts',
      data: {
        title: 'media test',
        slug: `media-${stamp}-${count++}`,
        summary: 'x',
        _status: 'published',
        ...extra,
      } as never,
    })
    created.push({ collection: 'posts', id: post.id })
    return post
  }

  it('shows visitors published authors only, in order', async () => {
    const author = async (name: string, _status: 'draft' | 'published') => {
      const doc = await payload.create({ collection: 'authors', data: { name, _status } })
      created.push({ collection: 'authors', id: doc.id })
      return doc.id
    }
    const second = await author('Second', 'published')
    const first = await author('First', 'published')
    const hidden = await author('Hidden', 'draft')
    const { id } = await createPost({ authors: [first, hidden, second] })
    const post = await payload.findByID({
      collection: 'posts',
      id,
      depth: 1,
      overrideAccess: false,
    })
    const names = post.authors?.flatMap((ref) => (typeof ref === 'object' ? ref.name : []))
    expect(names).toEqual(['First', 'Second'])
  })

  it('refuses a post related to itself, a draft, or more than three', async () => {
    const post = await createPost()
    const relate = (relatedPosts: number[]) =>
      payload.update({ collection: 'posts', id: post.id, data: { relatedPosts } })
    const others: number[] = []
    for (let i = 0; i < 4; i++) others.push((await createPost()).id)
    const draft = await createPost({ _status: 'draft' })

    await expect(relate([post.id])).rejects.toThrow()
    await expect(relate([draft.id])).rejects.toThrow()
    await expect(relate(others)).rejects.toThrow()
    await expect(relate(others.slice(0, 3))).resolves.toBeDefined()
  })
})
