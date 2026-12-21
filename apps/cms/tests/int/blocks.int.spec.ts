import { getPayload, Payload, ValidationError } from 'payload'
import config from '@/payload.config'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { cellBlocks } from '@/blocks/cells'
import { pageBlocks } from '@/blocks/pageBlocks'
import { withSiteBlocks } from '@/blocks/registry'
import { publishing } from '@/collections/publishing'
import { headline } from '../helpers/headline'
import { assertSafeTestDatabase } from '../helpers/seedUser'

const stamp = Date.now()
let payload: Payload
let count = 0
let mediaId: number
const pageIds: number[] = []
const shared: { collection: 'faqs' | 'projects'; id: number }[] = []

// A 1×1 transparent PNG.
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
  'base64',
)

const link = (label: string) => ({ link: { type: 'custom', url: '/x', label } })
const richText = (links = 0) => ({
  blockType: 'richText',
  links: Array.from({ length: links }, (_, i) => link(`Link ${i}`)),
})
const image = (caption?: string) => ({ blockType: 'image', image: mediaId, caption })
const layout = (cells: unknown[], header: Record<string, unknown> = {}) => [
  { blockType: 'contentLayout', header, cells },
]

const createPage = async (blocks: unknown[]) => {
  const page = await payload.create({
    collection: 'pages',
    data: {
      title: 'blocks test',
      slug: `blocks-${stamp}-${count++}`,
      _status: 'published',
      layout: blocks,
    } as never,
  })
  pageIds.push(page.id)
  return page
}

const errorPaths = async (blocks: unknown[]) => {
  const error = await createPage(blocks).catch((err: unknown) => err)
  expect(error).toBeInstanceOf(ValidationError)
  return (error as ValidationError).data.errors.map((e) => e.path)
}

beforeAll(async () => {
  assertSafeTestDatabase()
  payload = await getPayload({ config: await config })
  const media = await payload.create({
    collection: 'media',
    data: { alt: 'pixel' },
    file: { data: PNG, mimetype: 'image/png', name: `pixel-${stamp}.png`, size: PNG.length },
  })
  mediaId = media.id
})

afterAll(async () => {
  for (const id of pageIds) await payload.delete({ collection: 'pages', id }).catch(() => {})
  for (const { collection, id } of shared) await payload.delete({ collection, id }).catch(() => {})
  await payload.delete({ collection: 'media', id: mediaId }).catch(() => {})
})

describe('Content Layout', () => {
  it('saves a section header above a row of columns', async () => {
    const page = await createPage(
      layout([{ ...richText(2), width: '2/3' }, image('A caption')], {
        eyebrow: 'Why us',
        heading: headline('Built to last'),
        layout: 'split',
        links: [link('Go')],
      }),
    )
    const block = page.layout?.[0]
    if (block?.blockType !== 'contentLayout') throw new Error('not a contentLayout')
    expect(block.header?.layout).toBe('split')
    expect(block.cells?.map((cell) => cell.width)).toEqual(['2/3', 'equal'])
    expect(block.cells?.[1]).toMatchObject({ blockType: 'image', caption: 'A caption' })
  })

  const withWidths = (widths: string[]) => layout(widths.map((width) => ({ ...richText(), width })))

  it('accepts widths that fill the row', async () => {
    for (const widths of [
      ['1/2', '1/2'],
      ['1/4', '3/4'],
      ['1/3', '1/4', '5/12'],
      ['3/4', 'equal'],
    ]) {
      await expect(createPage(withWidths(widths))).resolves.toBeDefined()
    }
  })

  it("refuses widths that don't fit one row", async () => {
    for (const widths of [
      ['2/3', '1/2'],
      ['3/4', '1/3'],
      // 3/4 leaves a quarter: too little for three equal columns.
      ['3/4', 'equal', 'equal', 'equal'],
    ]) {
      expect(await errorPaths(withWidths(widths))).toContain('layout.0.cells')
    }
  })

  it('holds 1 to 4 columns', async () => {
    expect(await errorPaths(layout([]))).toContain('layout.0.cells')
    expect(await errorPaths(layout(Array.from({ length: 5 }, () => richText())))).toContain(
      'layout.0.cells',
    )
  })

  it('allows up to two links in the header and in rich text', async () => {
    expect(
      await errorPaths(layout([richText()], { links: [link('a'), link('b'), link('c')] })),
    ).toContain('layout.0.header.links')
    expect(await errorPaths(layout([richText(3)]))).toContain('layout.0.cells.0.links')
  })

  it('needs an image in an image column', async () => {
    expect(await errorPaths(layout([{ blockType: 'image' }]))).toContain('layout.0.cells.0.image')
  })
})

describe('the block set', () => {
  it('is the shared list, in order, each opening with a section header', () => {
    expect(pageBlocks.map((block) => block.slug)).toEqual([
      'contentLayout',
      'cardGrid',
      'collectionList',
      'steps',
      'testimonials',
      'faq',
      'callToAction',
      'form',
    ])
    for (const block of pageBlocks) expect(block.fields[0]).toMatchObject({ name: 'header' })
  })

  it('gives every column type a width, so no cell block has to', () => {
    for (const block of cellBlocks) expect(block.fields[0]).toMatchObject({ name: 'width' })
  })

  it('refuses lists that are empty or too short', async () => {
    expect(await errorPaths([{ blockType: 'cardGrid', cards: [] }])).toContain('layout.0.cards')
    expect(await errorPaths([{ blockType: 'steps', steps: [{ title: 'One' }] }])).toContain(
      'layout.0.steps',
    )
    expect(await errorPaths([{ blockType: 'faq' }])).toContain('layout.0.faqs')
    expect(await errorPaths([{ blockType: 'testimonials' }])).toContain('layout.0.testimonials')
  })

  it('only lets a Collection List pick from what it shows', async () => {
    const project = await payload.create({
      collection: 'projects',
      data: { title: 'P', slug: `blocks-project-${stamp}`, summary: 's', _status: 'published' },
    })
    shared.push({ collection: 'projects', id: project.id })
    const list = (source: string) => [
      {
        blockType: 'collectionList',
        source,
        picked: [{ relationTo: 'projects', value: project.id }],
      },
    ]
    await expect(createPage(list('projects'))).resolves.toBeDefined()
    expect(await errorPaths(list('posts'))).toContain('layout.0.picked')
  })
})

describe('shared content', () => {
  const createFaq = async (status: 'draft' | 'published') => {
    const faq = await payload.create({
      collection: 'faqs',
      data: { question: `Q ${status}`, answer: headline('A'), _status: status } as never,
      draft: status === 'draft',
    })
    shared.push({ collection: 'faqs', id: faq.id })
    return faq
  }

  it('reaches the public only once published', async () => {
    const [live, draft] = [await createFaq('published'), await createFaq('draft')]
    const page = await createPage([{ blockType: 'faq', faqs: [live.id, draft.id] }])
    const found = await payload.findByID({
      collection: 'pages',
      id: page.id,
      depth: 2,
      overrideAccess: false,
    })
    const block = found.layout?.[0]
    if (block?.blockType !== 'faq') throw new Error('not a faq')
    expect(block.faqs?.[0]).toMatchObject({ question: 'Q published' })
    // An ID on its own is what apps/web leaves out.
    expect(block.faqs?.[1]).toBe(draft.id)
  })

  it('has the same publish rules and rebuilds as pages', () => {
    for (const slug of ['faqs', 'testimonials'] as const) {
      const { access, hooks, versions } = payload.collections[slug].config
      const pages = payload.collections.pages.config
      expect(versions?.drafts).toBeTruthy()
      for (const name of ['read', 'create', 'update', 'delete'] as const)
        expect(access[name]).toBe(pages.access[name])
      for (const name of ['beforeOperation', 'afterChange', 'afterDelete'] as const)
        expect(hooks[name]).toEqual(expect.arrayContaining(publishing.hooks[name]))
    }
  })
})

describe('site blocks', () => {
  it('refuses a site block that reuses a shared slug', () => {
    expect(() =>
      withSiteBlocks(
        'page',
        [{ slug: 'contentLayout', fields: [] }],
        [{ slug: 'contentLayout', fields: [] }],
      ),
    ).toThrow(/contentLayout/)
    expect(
      withSiteBlocks(
        'page',
        [{ slug: 'contentLayout', fields: [] }],
        [{ slug: 'acmeTimeline', fields: [] }],
      ).map((block) => block.slug),
    ).toEqual(['contentLayout', 'acmeTimeline'])
  })
})
