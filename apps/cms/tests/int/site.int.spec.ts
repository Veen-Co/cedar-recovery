import { getPayload, Payload, ValidationError } from 'payload'
import type { User } from 'types'
import config from '@/payload.config'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

import { getPendingRebuild } from '@/lib/rebuild'
import { assertSafeTestDatabase } from '../helpers/seedUser'

const stamp = Date.now()
let payload: Payload
let editor: User
let contributor: User
let target: number
const redirectIds: number[] = []

const asUser = (user: User) => ({
  overrideAccess: false,
  user: { ...user, collection: 'users' as const },
})

const createUser = async (role: User['role']) =>
  (await payload.create({
    collection: 'users',
    data: { email: `site-${role}-${stamp}@example.test`, password: `site-${stamp}`, role },
  })) as User

const internalLink = () => ({ reference: { relationTo: 'pages' as const, value: target } })

const createRedirect = async (from: string) => {
  const doc = await payload.create({
    collection: 'redirects',
    data: { from, to: { type: 'custom', url: '/new' } },
  })
  redirectIds.push(doc.id)
  return doc
}

const validationPaths = async (promise: Promise<unknown>) => {
  const error = await promise.catch((err: unknown) => err)
  expect(error).toBeInstanceOf(ValidationError)
  return (error as ValidationError).data.errors.map((e) => e.path)
}

describe('site globals and redirects', () => {
  beforeAll(async () => {
    assertSafeTestDatabase()
    // Not a real hook: only lets the rebuild hooks record a pending rebuild.
    process.env.DEPLOY_HOOK_URL = 'https://deploy-hook.invalid/hook'
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(null, { status: 201 })),
    )
    payload = await getPayload({ config: await config })
    // Header links to the page this file creates and deletes. Start and end
    // empty, or a later run fails to save a header that links to a deleted page.
    await payload.updateGlobal({ slug: 'header', data: { navItems: [] } })
    editor = await createUser('editor')
    contributor = await createUser('contributor')
    const page = await payload.create({
      collection: 'pages',
      data: { title: 'site test', slug: `site-${stamp}`, _status: 'published' },
    })
    target = page.id
  })

  afterAll(async () => {
    await payload.updateGlobal({ slug: 'header', data: { navItems: [] } }).catch(() => {})
    for (const id of redirectIds)
      await payload.delete({ collection: 'redirects', id }).catch(() => {})
    await payload.delete({ collection: 'pages', id: target }).catch(() => {})
    for (const user of [editor, contributor])
      await payload.delete({ collection: 'users', id: user.id }).catch(() => {})
    await payload.kv.delete('site-rebuild:pending')
    vi.unstubAllGlobals()
  })

  describe('redirects', () => {
    it('accepts a plain path and drops a trailing slash', async () => {
      const doc = await createRedirect(`/old-${stamp}/`)
      expect(doc.from).toBe(`/old-${stamp}`)
    })

    it('refuses anything but a plain path', async () => {
      for (const from of ['old', '//evil.example', '/[slug]', '/a?b=1', '/a#b', '/a b']) {
        expect(await validationPaths(createRedirect(from))).toContain('from')
      }
    })

    it('refuses a second redirect from the same path', async () => {
      await createRedirect(`/dupe-${stamp}`)
      expect(await validationPaths(createRedirect(`/dupe-${stamp}/`))).toContain('from')
    })

    it('needs somewhere to send visitors', async () => {
      const paths = await validationPaths(
        payload.create({ collection: 'redirects', data: { from: `/nowhere-${stamp}`, to: {} } }),
      )
      expect(paths).toContain('to.reference')
    })

    it('is editable by editors only', async () => {
      const data = { from: `/role-${stamp}`, to: { type: 'custom' as const, url: '/x' } }
      await expect(
        payload.create({ collection: 'redirects', data, ...asUser(contributor) }),
      ).rejects.toThrow()
      const doc = await payload.create({ collection: 'redirects', data, ...asUser(editor) })
      redirectIds.push(doc.id)
    })

    it('is public to read, so the build can fetch it', async () => {
      const { totalDocs } = await payload.find({ collection: 'redirects', overrideAccess: false })
      expect(totalDocs).toBeGreaterThan(0)
    })
  })

  describe('globals', () => {
    it('are editable by editors only', async () => {
      for (const slug of ['header', 'footer'] as const) {
        await expect(
          payload.updateGlobal({ slug, data: {}, ...asUser(contributor) }),
        ).rejects.toThrow()
        await expect(
          payload.updateGlobal({ slug, data: {}, ...asUser(editor) }),
        ).resolves.toBeDefined()
      }
      await expect(
        payload.updateGlobal({
          slug: 'site-settings',
          data: { siteName: 'Test' },
          ...asUser(contributor),
        }),
      ).rejects.toThrow()
    })

    it('queue a rebuild on every save', async () => {
      await payload.kv.delete('site-rebuild:pending')
      await payload.updateGlobal({
        slug: 'header',
        data: { navItems: [{ link: { ...internalLink(), label: 'About' } }] },
      })
      expect(await getPendingRebuild(payload)).not.toBeNull()
    })

    it('refuses a navigation row that is half a link', async () => {
      const paths = await validationPaths(
        payload.updateGlobal({
          slug: 'header',
          data: { navItems: [{ link: { label: 'Nowhere' } }] },
        }),
      )
      expect(paths).toContain('navItems.0.link.reference')
    })

    it('needs %s in the title template', async () => {
      const paths = await validationPaths(
        payload.updateGlobal({
          slug: 'site-settings',
          data: { siteName: 'Test', titleTemplate: 'Acme' },
        }),
      )
      expect(paths).toContain('titleTemplate')
    })

    it('refuses an empty social profile URL', async () => {
      const paths = await validationPaths(
        payload.updateGlobal({
          slug: 'site-settings',
          data: { siteName: 'Test', socialProfiles: [{ url: '' }] },
        }),
      )
      expect(paths).toContain('socialProfiles.0.url')
    })

    it('refuses unsafe social profile URLs', async () => {
      const paths = await validationPaths(
        payload.updateGlobal({
          slug: 'site-settings',
          data: { siteName: 'Test', socialProfiles: [{ url: 'javascript:alert(1)' }] },
        }),
      )
      expect(paths).toContain('socialProfiles.0.url')
    })
  })
})
