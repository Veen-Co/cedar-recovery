import { getPayload, Payload, ValidationError, type Block } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { pageBlocks } from '@/blocks/pageBlocks'
import { withSectionSettings } from '@/fields/sectionSettings'
import config from '@/payload.config'
import { headline } from '../helpers/headline'
import { assertSafeTestDatabase } from '../helpers/seedUser'

const stamp = Date.now()
let payload: Payload
let count = 0
const created: { collection: 'pages' | 'posts'; id: number }[] = []

const createPage = async (data: Record<string, unknown>) => {
  const page = await payload.create({
    collection: 'pages',
    data: {
      title: 'sections',
      slug: `sections-${stamp}-${count++}`,
      _status: 'published',
      ...data,
    } as never,
  })
  created.push({ collection: 'pages', id: page.id })
  return page
}
const cta = (section?: Record<string, unknown>) => ({
  blockType: 'callToAction',
  header: { heading: headline('Call *now*') },
  ...(section ? { section } : {}),
})
const errorPaths = async (promise: Promise<unknown>) => {
  const error = await promise.catch((err: unknown) => err)
  expect(error).toBeInstanceOf(ValidationError)
  return (error as ValidationError).data.errors.map((e) => e.path)
}

beforeAll(async () => {
  assertSafeTestDatabase()
  payload = await getPayload({ config: await config })
})

afterAll(async () => {
  for (const { collection, id } of created.reverse())
    await payload.delete({ collection, id }).catch(() => {})
})

describe('section settings', () => {
  const hasSettings = (block: Block) =>
    block.fields.some((field) => 'name' in field && field.name === 'section')

  it('are on every page block, unless it opts out', () => {
    expect(pageBlocks.filter((block) => !hasSettings(block))).toEqual([])
    const band: Block = { slug: 'acmeBand', fields: [], custom: { sectionSettings: false } }
    expect(hasSettings(withSectionSettings(band))).toBe(false)
  })

  it('default to the plain background with no ID', async () => {
    const page = await createPage({ layout: [cta()] })
    expect(page.layout?.[0]).toMatchObject({ section: { surface: 'default' } })
  })

  it('store a section ID and a link to it the same way', async () => {
    const page = await createPage({ layout: [cta({ surface: 'dark', anchorId: ' #Our-Team ' })] })
    expect(page.layout?.[0]).toMatchObject({ section: { surface: 'dark', anchorId: 'our-team' } })

    const linking = await createPage({
      hero: {
        cta: {
          reference: { relationTo: 'pages', value: page.id },
          label: 'Team',
          hash: '#Our-Team',
        },
      },
    })
    expect(linking.hero?.cta?.hash).toBe('our-team')
  })

  it('refuse an ID that could not be linked to', async () => {
    for (const anchorId of ['our team', 'a"b', '-team', 'a--b']) {
      expect(await errorPaths(createPage({ layout: [cta({ anchorId })] }))).toContain(
        'layout.0.section.anchorId',
      )
    }
  })
})

describe('headings', () => {
  it('keep lines and accents', async () => {
    const heading = headline('Built to *last*', 'Priced to move')
    const page = await createPage({ hero: { heading } })
    expect(page.hero?.heading).toEqual(heading)
  })

  it('are still required on a call to action', async () => {
    const empty = { blockType: 'callToAction', header: { heading: headline('') } }
    expect(await errorPaths(createPage({ layout: [empty] }))).toContain('layout.0.header.heading')
  })
})

describe('post dates', () => {
  const createPost = async (data: Record<string, unknown>, draft = false) => {
    const post = await payload.create({
      collection: 'posts',
      data: {
        title: 'dated',
        slug: `dated-${stamp}-${count++}`,
        summary: 's',
        ...data,
      } as never,
      draft,
    })
    created.push({ collection: 'posts', id: post.id })
    return post
  }

  it('are filled in on publish, not while drafting', async () => {
    const draft = await createPost({}, true)
    expect(draft.publishedDate).toBeFalsy()
    const live = await payload.update({
      collection: 'posts',
      id: draft.id,
      data: { _status: 'published' },
    })
    expect(Date.now() - new Date(live.publishedDate as string).getTime()).toBeLessThan(60_000)
  })

  it('leave a chosen date alone', async () => {
    const post = await createPost({
      publishedDate: '2020-01-02T00:00:00.000Z',
      _status: 'published',
    })
    expect(post.publishedDate).toBe('2020-01-02T00:00:00.000Z')
  })
})
