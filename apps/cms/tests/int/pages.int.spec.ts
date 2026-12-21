import { getPayload, Payload, ValidationError } from 'payload'
import type { User } from 'types'
import config from '@/payload.config'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { assertSafeTestDatabase } from '../helpers/seedUser'

const stamp = Date.now()
let payload: Payload
let contributor: User
let media: number
let count = 0
const pageIds: number[] = []

type Data = Record<string, unknown>

const createPage = async (data: Data = {}, draft = false) => {
  const page = await payload.create({
    collection: 'pages',
    data: {
      title: 'pages test',
      slug: `pages-${stamp}-${count++}`,
      _status: draft ? 'draft' : 'published',
      ...data,
    } as never,
    draft,
  })
  pageIds.push(page.id)
  return page
}
const pathOf = async (id: number) =>
  (await payload.findByID({ collection: 'pages', id, overrideAccess: false })).path
const errors = async (promise: Promise<unknown>) => {
  const error = await promise.catch((err: unknown) => err)
  expect(error).toBeInstanceOf(ValidationError)
  return (error as ValidationError).data.errors
}
const errorPaths = async (promise: Promise<unknown>) => (await errors(promise)).map((e) => e.path)

beforeAll(async () => {
  assertSafeTestDatabase()
  payload = await getPayload({ config: await config })
  contributor = (await payload.create({
    collection: 'users',
    data: {
      email: `pages-${stamp}@example.test`,
      password: `pages-${stamp}`,
      role: 'contributor',
    },
  })) as User
  const pixel = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64')
  media = (
    await payload.create({
      collection: 'media',
      data: { alt: 'pixel' },
      file: { data: pixel, mimetype: 'image/gif', name: `p-${stamp}.gif`, size: pixel.length },
    })
  ).id
})

afterAll(async () => {
  // Children first: a page with pages under it can't be deleted.
  for (const id of pageIds.reverse())
    await payload.delete({ collection: 'pages', id }).catch(() => {})
  await payload.delete({ collection: 'media', id: media }).catch(() => {})
  await payload.delete({ collection: 'users', id: contributor.id }).catch(() => {})
})

describe('nested pages', () => {
  it('build their URL from the pages above them', async () => {
    const top = await createPage({ slug: `services-${stamp}` })
    const middle = await createPage({ slug: 'it', parent: top.id })
    const bottom = await createPage({ slug: 'support', parent: middle.id })
    expect(await pathOf(top.id)).toBe(`/services-${stamp}`)
    expect(await pathOf(bottom.id)).toBe(`/services-${stamp}/it/support`)
  })

  it('follow a parent that is renamed, without being saved again', async () => {
    const parent = await createPage({ slug: `old-${stamp}` })
    const child = await createPage({ slug: 'child', parent: parent.id })
    await payload.update({
      collection: 'pages',
      id: parent.id,
      data: { slug: `new-${stamp}` },
    })
    expect(await pathOf(child.id)).toBe(`/new-${stamp}/child`)
  })

  it('keep their live URL while the parent has an unpublished rename', async () => {
    const parent = await createPage({ slug: `live-${stamp}` })
    const child = await createPage({ slug: 'child', parent: parent.id })
    await payload.update({
      collection: 'pages',
      id: parent.id,
      data: { slug: `draft-${stamp}` },
      draft: true,
    })
    expect(await pathOf(child.id)).toBe(`/live-${stamp}/child`)
  })

  it('give links their whole path', async () => {
    const parent = await createPage({ slug: `linked-${stamp}` })
    const child = await createPage({ slug: 'child', parent: parent.id })
    const linking = await createPage({
      hero: { cta: { reference: { relationTo: 'pages', value: child.id }, label: 'Go' } },
    })
    const found = await payload.findByID({
      collection: 'pages',
      id: linking.id,
      depth: 1,
      overrideAccess: false,
    })
    expect(found.hero?.cta?.reference?.value).toMatchObject({ path: `/linked-${stamp}/child` })
  })

  it('can repeat a slug under another parent, but not under the same one', async () => {
    const one = await createPage()
    const two = await createPage()
    await createPage({ slug: 'support', parent: one.id })
    await createPage({ slug: 'support', parent: two.id })
    expect(await errorPaths(createPage({ slug: 'support', parent: one.id }))).toEqual(['slug'])
  })

  it('can use a name the site reserves at its root', async () => {
    const parent = await createPage()
    await expect(createPage({ slug: 'projects', parent: parent.id })).resolves.toBeDefined()
  })

  it('recheck the slug when a page moves to the root', async () => {
    const slug = `moved-${stamp}`
    await createPage({ slug })
    const parent = await createPage()
    const child = await createPage({ slug, parent: parent.id })
    const move = payload.update({ collection: 'pages', id: child.id, data: { parent: null } })
    expect(await errorPaths(move)).toEqual(['slug'])
  })

  it("leave a live page alone when someone's draft uses its slug", async () => {
    const slug = `taken-${stamp}`
    const live = await createPage({ slug })
    await createPage({ slug }, true)
    await expect(
      payload.update({ collection: 'pages', id: live.id, data: { title: 'Saved again' } }),
    ).resolves.toBeDefined()
  })

  it('refuse a loop, itself, and a parent that is only a draft', async () => {
    const top = await createPage()
    const child = await createPage({ parent: top.id })
    const under = (id: number, parent: number) =>
      payload.update({ collection: 'pages', id, data: { parent } })
    expect(await errorPaths(under(top.id, child.id))).toContain('parent')
    expect(await errorPaths(under(top.id, top.id))).toContain('parent')
    const draft = await createPage({}, true)
    expect(await errorPaths(createPage({ parent: draft.id }))).toContain('parent')
  })

  it('survive a loop in drafts, which are saved unchecked', async () => {
    const a = await createPage({}, true)
    const b = await createPage({ parent: a.id }, true)
    await payload.update({
      collection: 'pages',
      id: a.id,
      data: { parent: b.id },
      draft: true,
    })
    const found = await payload.findByID({ collection: 'pages', id: a.id })
    expect(found.path).toMatch(/^\//)
  })

  it('go five levels deep at most', async () => {
    let parent = (await createPage()).id
    for (let level = 2; level <= 5; level++) parent = (await createPage({ parent })).id
    expect(await errorPaths(createPage({ parent }))).toContain('parent')
  })

  it('keep their parent from being deleted', async () => {
    const parent = await createPage()
    const child = await createPage({ title: 'Support', parent: parent.id })
    const remove = (id: number) => payload.delete({ collection: 'pages', id })
    await expect(remove(parent.id)).rejects.toThrow(/"Support".*Move or delete/)
    await remove(child.id)
    await expect(remove(parent.id)).resolves.toBeDefined()
  })
})

describe('heroes', () => {
  it('start as text only', async () => {
    const page = await createPage()
    expect(page.hero).toMatchObject({ variant: 'textOnly', surface: 'default' })
  })

  it('need an image in the layouts that show one', async () => {
    for (const variant of ['split', 'photo']) {
      expect(await errorPaths(createPage({ hero: { variant } }))).toEqual(['hero.image'])
      await expect(createPage({ hero: { variant, image: media } })).resolves.toBeDefined()
    }
    for (const variant of ['textOnly', 'none']) {
      await expect(createPage({ hero: { variant } })).resolves.toBeDefined()
    }
  })
})

describe('search settings', () => {
  it('are on every page type and page global', () => {
    const names = (fields: { name?: string }[]) => fields.map((field) => field.name)
    const metaOf = (entity: { flattenedFields: unknown[] }) =>
      (entity.flattenedFields as { name: string; flattenedFields: { name?: string }[] }[]).find(
        (field) => field.name === 'meta',
      )?.flattenedFields ?? []
    const { collections, globals } = payload.config
    const pages = [
      ...collections.filter(({ slug }) =>
        ['pages', 'utility-pages', 'posts', 'projects'].includes(slug),
      ),
      ...globals.filter(({ slug }) => ['home', 'posts-page', 'projects-page'].includes(slug)),
    ]
    expect(pages).toHaveLength(7)
    for (const entity of pages) {
      expect(names(metaOf(entity))).toEqual(expect.arrayContaining(['noIndex', 'canonical']))
      // Once each: the SEO plugin adds them to globals, seoTab to collections.
      expect(names(metaOf(entity)).filter((name) => name === 'noIndex')).toHaveLength(1)
    }
  })

  it('take a web address or a path as canonical, and nothing else', async () => {
    for (const canonical of ['/about', 'https://example.com/about', '']) {
      await expect(createPage({ meta: { canonical } })).resolves.toBeDefined()
    }
    for (const canonical of ['about', '//evil.test', 'javascript:alert(1)', 'https://', '/a b']) {
      expect(await errorPaths(createPage({ meta: { canonical } }))).toEqual(['meta.canonical'])
    }
  })
})

describe('list pages', () => {
  it('follow the publish rules', async () => {
    const asContributor = {
      overrideAccess: false,
      user: { ...contributor, collection: 'users' as const },
    }
    for (const slug of ['posts-page', 'projects-page'] as const) {
      const before = await payload.findGlobal({ slug })
      const saved = await payload.updateGlobal({
        slug,
        data: { title: 'Contributor edit' },
        ...asContributor,
      })
      expect(saved._status).toBe('draft')
      const live = await payload.findGlobal({ slug, overrideAccess: false })
      expect(live.title).not.toBe('Contributor edit')
      // Leave the latest draft as it was.
      await payload.updateGlobal({ slug, data: { title: before.title }, draft: true })
    }
  })
})
