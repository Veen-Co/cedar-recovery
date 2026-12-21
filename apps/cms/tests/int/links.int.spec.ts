import { getPayload, Payload, ValidationError } from 'payload'
import config from '@/payload.config'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { assertSafeTestDatabase } from '../helpers/seedUser'

const stamp = Date.now()
let payload: Payload
let count = 0
const pageIds: number[] = []
const documentIds: number[] = []
let publishedTarget: number
let draftTarget: number

type Cta = Record<string, unknown>

const createPage = async (cta?: Cta, extra: Record<string, unknown> = {}) => {
  const page = await payload.create({
    collection: 'pages',
    data: {
      title: 'links test',
      slug: `links-${stamp}-${count++}`,
      _status: 'published',
      ...(cta ? { hero: { cta } } : {}),
      ...extra,
    } as never,
  })
  pageIds.push(page.id)
  return page
}

// As little as Payload accepts as a PDF: it checks the start and end of the file.
const uploadPdf = async (contents = '%PDF-1.4\nstartxref\n0\n%%EOF\n') => {
  const data = Buffer.from(contents)
  const document = await payload.create({
    collection: 'documents',
    data: {},
    file: { data, mimetype: 'application/pdf', name: `links-${stamp}.pdf`, size: data.length },
  })
  documentIds.push(document.id)
  return document
}

const rejects = async (cta: Cta, message: RegExp) => {
  const error = await createPage(cta).catch((err: unknown) => err)
  expect(error).toBeInstanceOf(ValidationError)
  expect(JSON.stringify((error as ValidationError).data)).toMatch(message)
}

describe('link field', () => {
  beforeAll(async () => {
    assertSafeTestDatabase()
    payload = await getPayload({ config: await config })
    publishedTarget = (await createPage()).id
    const draft = await payload.create({
      collection: 'pages',
      data: { title: 'draft target', slug: `links-${stamp}-draft` },
      draft: true,
    })
    pageIds.push(draft.id)
    draftTarget = draft.id
  })

  afterAll(async () => {
    for (const id of pageIds.reverse())
      await payload.delete({ collection: 'pages', id }).catch(() => {})
    for (const id of documentIds)
      await payload.delete({ collection: 'documents', id }).catch(() => {})
  })

  it('allows an empty link', async () => {
    await expect(createPage({ type: 'reference' })).resolves.toBeDefined()
  })

  it('saves an internal link with a section and query', async () => {
    const page = await createPage({
      type: 'reference',
      reference: { relationTo: 'pages', value: publishedTarget },
      label: 'Pricing',
      hash: 'pricing',
      query: 'utm_source=hero',
      appearance: 'secondary',
    })
    const cta = page.hero?.cta
    expect(cta?.reference).toMatchObject({ relationTo: 'pages' })
    expect(cta?.hash).toBe('pricing')
  })

  it('populates only what a linked page needs for its name and URL', async () => {
    const page = await createPage({
      reference: { relationTo: 'pages', value: publishedTarget },
      label: 'Go',
    })
    const found = await payload.findByID({ collection: 'pages', id: page.id, depth: 1 })
    const linked = (found.hero?.cta?.reference?.value ?? {}) as object
    expect(Object.keys(linked).sort()).toEqual(['id', 'parent', 'path', 'slug', 'title'])
  })

  it('links to the home page and list pages', async () => {
    const page = await createPage({ type: 'fixed', fixedPage: 'posts', label: 'Blog' })
    expect(page.hero?.cta).toMatchObject({ type: 'fixed', fixedPage: 'posts' })
    await rejects({ type: 'fixed', label: 'Nowhere' }, /fixedPage/)
    await rejects({ type: 'fixed', fixedPage: 'shop', label: 'x' }, /fixedPage/)
  })

  it('links to a PDF, which has no drafts', async () => {
    const document = await uploadPdf()
    const page = await createPage({
      reference: { relationTo: 'documents', value: document.id },
      label: 'Price list',
    })
    const found = await payload.findByID({
      collection: 'pages',
      id: page.id,
      depth: 1,
      overrideAccess: false,
    })
    expect(found.hero?.cta?.reference?.value).toMatchObject({
      url: expect.stringMatching(/^\/api\/documents\/file\/.+\.pdf$/),
    })
  })

  it('takes nothing but PDFs as documents', async () => {
    await expect(uploadPdf('<html><script>alert(1)</script></html>')).rejects.toThrow()
  })

  it('refuses a link to a page that is only a draft', async () => {
    await rejects(
      { reference: { relationTo: 'pages', value: draftTarget }, label: 'Draft' },
      /reference/,
    )
  })

  it('refuses a javascript: URL', async () => {
    await rejects({ type: 'custom', url: 'javascript:alert(1)', label: 'x' }, /url/)
    await rejects({ type: 'custom', url: 'java\nscript:alert(1)', label: 'x' }, /url/)
  })

  it('accepts paths and safe protocols', async () => {
    for (const url of [
      '/about',
      'https://example.com',
      'mailto:a@example.com',
      'tel:+15555550100',
    ]) {
      await expect(createPage({ type: 'custom', url, label: 'x' })).resolves.toBeDefined()
    }
  })

  it('refuses half a link', async () => {
    await rejects({ type: 'custom', url: '/about' }, /label/)
    await rejects({ type: 'reference', label: 'Nowhere' }, /reference/)
    await rejects({ type: 'custom', label: 'Nowhere' }, /url/)
  })

  it('refuses section IDs and queries that could break out of the URL', async () => {
    const base = { reference: { relationTo: 'pages', value: publishedTarget }, label: 'x' }
    await rejects({ ...base, hash: '"><script>' }, /hash/)
    await rejects({ ...base, hash: 'a b' }, /hash/)
    await rejects({ ...base, query: 'a=1#evil' }, /query/)
  })

  it('requires a target in a required link', async () => {
    // linkGroup links are required: an empty row in a menu is a mistake.
    const { linkField } = await import('@/fields/link')
    const field = linkField({ required: true })
    const row = field.fields.find(
      (f) => f.type === 'row' && f.fields.some((c) => 'name' in c && c.name === 'reference'),
    )
    const reference =
      row?.type === 'row'
        ? row.fields.find((c) => 'name' in c && c.name === 'reference')
        : undefined
    const validate = reference && 'validate' in reference ? reference.validate : undefined
    expect(await validate?.(undefined, { siblingData: { type: 'reference' } } as never)).toMatch(
      /Choose where/,
    )
  })
})

describe('page factory', () => {
  it('gives Pages and Posts the same SEO fields', async () => {
    const post = await payload.create({
      collection: 'posts',
      data: {
        title: 'seo test',
        slug: `links-${stamp}-post`,
        summary: 's',
        meta: { title: 'Meta title', description: 'Meta description' },
      },
      draft: true,
    })
    expect(post.meta).toMatchObject({ title: 'Meta title', description: 'Meta description' })
    await payload.delete({ collection: 'posts', id: post.id })
  })

  it('applies the publish rules to every page type', () => {
    for (const slug of ['pages', 'posts'] as const) {
      const { config: collection } = payload.collections[slug]
      expect(collection.versions).toMatchObject({ drafts: expect.anything() })
      expect(collection.hooks.beforeOperation.map((hook) => hook.name)).toContain(
        'forceContributorDrafts',
      )
    }
  })
})
