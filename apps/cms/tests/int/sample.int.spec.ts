import { getPayload, Payload } from 'payload'
import config from '@/payload.config'
import type { Page } from 'types'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { cellBlocks } from '@/blocks/cells'
import { pageBlocks } from '@/blocks/pageBlocks'
import { siteCellBlocks, sitePageBlocks } from '@/blocks/site'
import { formFieldTypes } from '@/collections/Forms'
import { heroVariants } from '@/fields/heroFields'
import { surfaces } from '@/fields/sectionSettings'
import { createSampleContent } from '@/lib/sampleContent'
import { assertSafeTestDatabase } from '../helpers/seedUser'

// In the order they can be deleted: what points at something before what it
// points at.
const collections = [
  'pages',
  'utility-pages',
  'posts',
  'projects',
  'forms',
  'faqs',
  'testimonials',
  'authors',
  'categories',
  'media',
] as const

let payload: Payload
const before: Partial<Record<(typeof collections)[number], number>> = {}
let siteName: string | undefined

const newest = async (collection: (typeof collections)[number]) =>
  (await payload.find({ collection, sort: '-id', limit: 1, depth: 0 })).docs[0]?.id ?? 0
const slugs = (blocks: { slug: string }[]) => blocks.map(({ slug }) => slug)
const values = (options: readonly { value: string }[]) => options.map(({ value }) => value)

beforeAll(async () => {
  assertSafeTestDatabase()
  payload = await getPayload({ config: await config })
  for (const collection of collections) before[collection] = await newest(collection)
  ;({ siteName } = await payload.findGlobal({ slug: 'site-settings' }))
  await createSampleContent(payload)
})

afterAll(async () => {
  // Each part by name: what an update leaves out of a group stays as it was,
  // and link text with nowhere to go would fail the next file's save.
  const noLink = { type: 'reference' as const, reference: null, label: null, hash: null }
  const empty = {
    _status: 'draft' as const,
    hero: {
      variant: 'textOnly' as const,
      eyebrow: null,
      heading: null,
      subheading: null,
      image: null,
      cta: noLink,
    },
    layout: [],
  }
  await payload.updateGlobal({ slug: 'home', data: empty })
  await payload.updateGlobal({ slug: 'posts-page', data: { _status: 'draft' } })
  await payload.updateGlobal({ slug: 'projects-page', data: { _status: 'draft' } })
  await payload.updateGlobal({ slug: 'header', data: { navItems: [], cta: noLink } })
  await payload.updateGlobal({
    slug: 'footer',
    data: { columns: [], legalLinks: [], copyright: null },
  })
  for (const collection of collections) {
    const { docs } = await payload.find({
      collection,
      where: { id: { greater_than: before[collection] } },
      // Newest first, so a page goes before its parent.
      sort: '-id',
      pagination: false,
      depth: 0,
    })
    for (const { id } of docs) await payload.delete({ collection, id })
  }
})

describe('sample content', () => {
  const find = async (slug: string) => {
    const { docs } = await payload.find({
      collection: 'pages',
      where: { slug: { equals: slug }, id: { greater_than: before.pages } },
      overrideAccess: false,
    })
    return docs[0] as Page
  }

  it('shows every shared block, cell and background on one page', async () => {
    const { layout } = await find('sample')
    const used = new Set(layout?.map(({ blockType }) => blockType as string))
    // A site's own blocks can't be in here: the template doesn't know them.
    const sharedBlocks = slugs(pageBlocks).filter((slug) => !slugs(sitePageBlocks).includes(slug))
    expect([...used].sort()).toEqual(sharedBlocks.sort())

    const cells = layout?.flatMap((item) =>
      item.blockType === 'contentLayout' ? item.cells.map(({ blockType }) => blockType) : [],
    )
    const sharedCells = slugs(cellBlocks).filter((slug) => !slugs(siteCellBlocks).includes(slug))
    expect([...new Set<string>(cells)].sort()).toEqual(sharedCells.sort())

    const backgrounds = new Set<unknown>(layout?.map((item) => item.section?.surface))
    expect([...backgrounds].sort()).toEqual(values(surfaces).sort())
  })

  it('shows every hero, and every kind of form field', async () => {
    const home = await payload.findGlobal({ slug: 'home' })
    const heroes = [home, await find('sample'), await find('nested')].map(
      ({ hero }) => hero?.variant as string,
    )
    // "None" has nothing to show.
    expect(heroes.sort()).toEqual(
      values(heroVariants)
        .filter((value) => value !== 'none')
        .sort(),
    )
    const { docs } = await payload.find({ collection: 'forms', sort: '-id', limit: 1 })
    expect(docs[0].fields.map(({ type }) => type as string).sort()).toEqual(
      values(formFieldTypes).sort(),
    )
  })

  it('keeps the crop point of each image', async () => {
    const { docs } = await payload.find({
      collection: 'media',
      where: { alt: { equals: 'Placeholder: a wide photo' } },
      sort: '-id',
      limit: 1,
    })
    expect(docs[0]).toMatchObject({ focalX: 75, focalY: 40 })
    expect(docs[0].sizes?.small?.filename).toMatch(/\.webp$/)
  })

  it('keeps a site name that was already set', async () => {
    const settings = await payload.findGlobal({ slug: 'site-settings' })
    expect(settings.siteName).toBe(siteName || 'Sample site')
  })

  it('emails nobody', async () => {
    const { docs } = await payload.find({ collection: 'forms', sort: '-id', limit: 1 })
    expect(docs[0].recipients ?? []).toEqual([])
  })
})
