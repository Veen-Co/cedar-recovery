import { getPayload, Payload, ValidationError } from 'payload'
import config from '@/payload.config'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { assertSafeTestDatabase } from '../helpers/seedUser'

const stamp = Date.now()
let payload: Payload
const created: { collection: 'pages' | 'utility-pages' | 'projects'; id: number }[] = []

const create = async (
  collection: 'pages' | 'utility-pages',
  slug: string,
  status: 'draft' | 'published' = 'published',
) => {
  const doc = await payload.create({
    collection,
    data: { title: slug, slug, _status: status },
    draft: status === 'draft',
  })
  created.push({ collection, id: doc.id })
  return doc
}

const slugError = async (promise: Promise<unknown>) => {
  const error = await promise.catch((err: unknown) => err)
  expect(error).toBeInstanceOf(ValidationError)
  const { errors } = (error as ValidationError).data
  expect(errors.map((e) => e.path)).toContain('slug')
  return errors.find((e) => e.path === 'slug')?.message
}

// Around the whole file: inside the first describe, cleanup would run before
// the second one had made anything.
beforeAll(async () => {
  assertSafeTestDatabase()
  payload = await getPayload({ config: await config })
})

afterAll(async () => {
  for (const { collection, id } of created.reverse())
    await payload.delete({ collection, id }).catch(() => {})
})

describe('root URLs', () => {
  it('refuses a utility page slug that a page already uses', async () => {
    await create('pages', `about-${stamp}`)
    expect(await slugError(create('utility-pages', `about-${stamp}`))).toMatch(/page already uses/)
  })

  it('refuses a page slug that a utility page already uses', async () => {
    await create('utility-pages', `privacy-${stamp}`)
    expect(await slugError(create('pages', `privacy-${stamp}`))).toMatch(
      /utility page already uses/,
    )
  })

  it('lets a clashing draft be saved, but not published', async () => {
    await create('pages', `terms-${stamp}`)
    const draft = await create('utility-pages', `terms-${stamp}`, 'draft')
    expect(
      await slugError(
        payload.update({
          collection: 'utility-pages',
          id: draft.id,
          data: { _status: 'published' },
        }),
      ),
    ).toMatch(/already uses/)
  })

  it('refuses slugs the site uses for its own routes', async () => {
    for (const slug of ['posts', 'projects', 'category']) {
      expect(await slugError(create('pages', slug))).toMatch(/used by the site itself/)
    }
  })

  it('lets a page keep its own slug when it is saved again', async () => {
    const page = await create('pages', `keep-${stamp}`)
    await expect(
      payload.update({ collection: 'pages', id: page.id, data: { title: 'Renamed' } }),
    ).resolves.toMatchObject({ slug: `keep-${stamp}` })
  })

  it('leaves Posts and Projects alone: they have their own URL prefix', async () => {
    await create('pages', `shared-${stamp}`)
    const project = await payload.create({
      collection: 'projects',
      data: { title: 'p', slug: `shared-${stamp}`, summary: 's', _status: 'published' },
    })
    created.push({ collection: 'projects', id: project.id })
    expect(project.slug).toBe(`shared-${stamp}`)
  })
})

describe('Utility Pages and Projects', () => {
  it('get the page publish rules', () => {
    for (const slug of ['utility-pages', 'projects'] as const) {
      const { config: collection } = payload.collections[slug]
      expect(collection.versions).toMatchObject({ drafts: expect.anything() })
      expect(collection.hooks.beforeOperation.map((hook) => hook.name)).toContain(
        'forceContributorDrafts',
      )
      expect(collection.hooks.afterChange.map((hook) => hook.name)).toContain(
        'triggerDeployOnPublish',
      )
    }
  })

  it('can be linked to', async () => {
    const utility = await create('utility-pages', `linked-${stamp}`)
    const page = await payload.create({
      collection: 'pages',
      data: {
        title: 'links',
        slug: `links-to-utility-${stamp}`,
        _status: 'published',
        hero: {
          cta: { reference: { relationTo: 'utility-pages', value: utility.id }, label: 'Privacy' },
        },
      },
    })
    created.push({ collection: 'pages', id: page.id })
    expect(page.hero?.cta?.reference).toMatchObject({ relationTo: 'utility-pages' })
  })

  it('require a summary on projects, for the list page', async () => {
    const error = await payload
      .create({
        collection: 'projects',
        data: { title: 'no summary', slug: `no-summary-${stamp}`, _status: 'published' } as never,
      })
      .catch((err: unknown) => err)
    expect((error as ValidationError).data.errors.map((e) => e.path)).toContain('summary')
  })
})
