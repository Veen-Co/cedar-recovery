import { getPayload, Payload } from 'payload'
import type { User } from 'types'
import config from '@/payload.config'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { headline } from '../helpers/headline'
import { assertSafeTestDatabase } from '../helpers/seedUser'

const stamp = Date.now()
const password = `roles-test-${stamp}`
let payload: Payload
let admin: User
let editor: User
let contributor: User
let publishedPostId: number
const postIds: number[] = []
const categoryIds: number[] = []

const asUser = (user: User) => ({
  overrideAccess: false,
  user: { ...user, collection: 'users' as const },
})
let slugCount = 0
const postData = (title: string) => ({
  title,
  slug: `roles-${stamp}-${slugCount++}`,
  summary: 'summary',
})

async function createUser(role: User['role']): Promise<User> {
  return (await payload.create({
    collection: 'users',
    data: { email: `${role}-${stamp}@example.test`, password, role },
  })) as User
}

// What the public site sees: the main table, not the versions table.
const live = (id: number) => payload.findByID({ collection: 'posts', id, draft: false })
const latest = (id: number) => payload.findByID({ collection: 'posts', id, draft: true })

describe('roles', () => {
  beforeAll(async () => {
    assertSafeTestDatabase()
    payload = await getPayload({ config: await config })
    admin = await createUser('admin')
    editor = await createUser('editor')
    contributor = await createUser('contributor')
    const post = await payload.create({
      collection: 'posts',
      data: { ...postData('live title'), _status: 'published' },
    })
    publishedPostId = post.id
    postIds.push(post.id)
  })

  afterAll(async () => {
    for (const id of postIds) await payload.delete({ collection: 'posts', id }).catch(() => {})
    for (const id of categoryIds)
      await payload.delete({ collection: 'categories', id }).catch(() => {})
    for (const user of [admin, editor, contributor]) {
      await payload.delete({ collection: 'users', id: user.id }).catch(() => {})
    }
  })

  describe('contributor', () => {
    it('can create a draft', async () => {
      const post = await payload.create({
        collection: 'posts',
        data: postData('contributor draft'),
        ...asUser(contributor),
      })
      postIds.push(post.id)
      expect(post._status).toBe('draft')
    })

    it('gets a draft when trying to create a published post', async () => {
      const post = await payload.create({
        collection: 'posts',
        data: { ...postData('still a draft'), _status: 'published' },
        ...asUser(contributor),
      })
      postIds.push(post.id)
      expect(post._status).toBe('draft')
    })

    it('cannot publish an existing post', async () => {
      await expect(
        payload.update({
          collection: 'posts',
          id: publishedPostId,
          data: { title: 'defaced', _status: 'published' },
          ...asUser(contributor),
        }),
      ).rejects.toThrow()
      expect((await live(publishedPostId)).title).toBe('live title')
    })

    it('saves an edit to a published post as a draft, leaving it live', async () => {
      await payload.update({
        collection: 'posts',
        id: publishedPostId,
        data: { title: 'proposed title' },
        draft: false,
        ...asUser(contributor),
      })
      const current = await live(publishedPostId)
      expect(current.title).toBe('live title')
      expect(current._status).toBe('published')
      expect((await latest(publishedPostId)).title).toBe('proposed title')
    })

    it('cannot unpublish a post', async () => {
      await expect(
        payload.update({
          collection: 'posts',
          id: publishedPostId,
          data: { _status: 'draft' },
          draft: false,
          ...asUser(contributor),
        }),
      ).rejects.toThrow()
      expect((await live(publishedPostId))._status).toBe('published')
    })

    it('cannot publish in bulk', async () => {
      await expect(
        payload.update({
          collection: 'posts',
          where: { id: { equals: publishedPostId } },
          data: { title: 'defaced', _status: 'published' },
          ...asUser(contributor),
        }),
      ).rejects.toThrow()
      expect((await live(publishedPostId)).title).toBe('live title')
    })

    it('cannot restore a published version live', async () => {
      const { docs } = await payload.findVersions({
        collection: 'posts',
        where: { parent: { equals: publishedPostId }, 'version._status': { equals: 'published' } },
      })
      await expect(
        payload.restoreVersion({
          collection: 'posts',
          id: String(docs[0].id),
          ...asUser(contributor),
        }),
      ).rejects.toThrow()
    })

    it('cannot publish the Home global, and draft edits leave it unchanged', async () => {
      await payload.updateGlobal({
        slug: 'home',
        data: { hero: { heading: headline('live home') }, _status: 'published' },
      })
      await expect(
        payload.updateGlobal({
          slug: 'home',
          data: { hero: { heading: headline('defaced') }, _status: 'published' },
          ...asUser(contributor),
        }),
      ).rejects.toThrow()
      await payload.updateGlobal({
        slug: 'home',
        data: { hero: { heading: headline('proposed home') } },
        ...asUser(contributor),
      })
      const home = await payload.findGlobal({ slug: 'home', draft: false })
      expect(home.hero?.heading).toEqual(headline('live home'))
      expect(home._status).toBe('published')
    })

    it('cannot delete posts or write categories', async () => {
      await expect(
        payload.delete({ collection: 'posts', id: publishedPostId, ...asUser(contributor) }),
      ).rejects.toThrow()
      await expect(
        payload.create({
          collection: 'categories',
          data: { name: 'nope', slug: `nope-${stamp}` },
          ...asUser(contributor),
        }),
      ).rejects.toThrow()
    })
  })

  describe('editor', () => {
    it('can publish, write categories, and delete content', async () => {
      const post = await payload.create({
        collection: 'posts',
        data: { ...postData('editor post'), _status: 'published' },
        ...asUser(editor),
      })
      expect(post._status).toBe('published')
      await payload.delete({ collection: 'posts', id: post.id, ...asUser(editor) })
      const category = await payload.create({
        collection: 'categories',
        data: { name: 'editor category', slug: `editor-${stamp}` },
        ...asUser(editor),
      })
      categoryIds.push(category.id)
    })

    it('publishes a contributor draft live', async () => {
      await payload.update({
        collection: 'posts',
        id: publishedPostId,
        data: { title: 'proposed title', _status: 'published' },
        ...asUser(editor),
      })
      expect((await live(publishedPostId)).title).toBe('proposed title')
    })
  })

  describe.each([
    ['editor', () => editor],
    ['contributor', () => contributor],
  ])('user management as %s', (_role, getUser) => {
    it('cannot see or create other users', async () => {
      const { docs } = await payload.find({ collection: 'users', ...asUser(getUser()) })
      expect(docs.map((doc) => doc.id)).toEqual([getUser().id])
      await expect(
        payload.create({
          collection: 'users',
          data: { email: `nope-${stamp}@example.test`, password, role: 'admin' },
          ...asUser(getUser()),
        }),
      ).rejects.toThrow()
    })

    it('cannot change or delete other users', async () => {
      await expect(
        payload.update({
          collection: 'users',
          id: admin.id,
          data: { email: `stolen-${stamp}@example.test` },
          ...asUser(getUser()),
        }),
      ).rejects.toThrow()
      await expect(
        payload.delete({ collection: 'users', id: admin.id, ...asUser(getUser()) }),
      ).rejects.toThrow()
    })

    it('cannot promote themselves', async () => {
      await payload.update({
        collection: 'users',
        id: getUser().id,
        data: { role: 'admin' },
        ...asUser(getUser()),
      })
      const self = await payload.findByID({ collection: 'users', id: getUser().id })
      expect(self.role).toBe(getUser().role)
    })
  })

  describe('admin', () => {
    it('can change other users roles', async () => {
      const updated = await payload.update({
        collection: 'users',
        id: contributor.id,
        data: { role: 'editor' },
        ...asUser(admin),
      })
      expect(updated.role).toBe('editor')
      await payload.update({
        collection: 'users',
        id: contributor.id,
        data: { role: 'contributor' },
      })
    })

    it('cannot demote or delete themselves', async () => {
      await payload.update({
        collection: 'users',
        id: admin.id,
        data: { role: 'contributor' },
        ...asUser(admin),
      })
      expect((await payload.findByID({ collection: 'users', id: admin.id })).role).toBe('admin')
      await expect(
        payload.delete({ collection: 'users', id: admin.id, ...asUser(admin) }),
      ).rejects.toThrow()
    })
  })
})
