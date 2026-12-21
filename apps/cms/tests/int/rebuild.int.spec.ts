import { randomBytes } from 'crypto'
import { getPayload, Payload } from 'payload'
import config from '@/payload.config'
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

import { GET as cronGET } from '@/app/cron/rebuild/route'
import {
  fireIfSettled,
  getPendingRebuild,
  markRebuildPending,
  MAX_WAIT_MS,
  QUIET_MS,
} from '@/lib/rebuild'
import { assertSafeTestDatabase } from '../helpers/seedUser'

const stamp = Date.now()
let payload: Payload
let slugCount = 0
const postIds: number[] = []
const HOOK_URL = 'https://deploy-hook.invalid/hook'
const fetchStub = vi.fn(async (_url: string | URL | Request, _init?: RequestInit) => {
  return new Response(null, { status: 201 })
})
// Payload sends its own telemetry through fetch too, so count hook calls only.
const deployHook = {
  calls: () => fetchStub.mock.calls.filter(([url]) => url === HOOK_URL),
}

const postData = () => ({
  title: 'rebuild test',
  slug: `rebuild-${stamp}-${slugCount++}`,
  summary: 's',
})

const createDraft = async () => {
  const post = await payload.create({ collection: 'posts', data: postData(), draft: true })
  postIds.push(post.id)
  return post
}

const publishPost = async () => {
  const post = await payload.create({
    collection: 'posts',
    data: { ...postData(), _status: 'published' },
  })
  postIds.push(post.id)
  return post
}

const clearPending = () => payload.kv.delete('site-rebuild:pending')

describe('batched rebuilds', () => {
  beforeAll(async () => {
    assertSafeTestDatabase()
    process.env.DEPLOY_HOOK_URL = HOOK_URL
    process.env.CRON_SECRET = randomBytes(24).toString('base64url')
    vi.stubGlobal('fetch', fetchStub)
    payload = await getPayload({ config: await config })
  })

  beforeEach(async () => {
    fetchStub.mockClear()
    await clearPending()
  })

  afterAll(async () => {
    for (const id of postIds) await payload.delete({ collection: 'posts', id }).catch(() => {})
    // After the deletes, which mark a rebuild pending themselves.
    await clearPending()
    vi.unstubAllGlobals()
  })

  describe('content hooks', () => {
    it('marks a rebuild pending when a post is published', async () => {
      await publishPost()
      expect(await getPendingRebuild(payload)).not.toBeNull()
      // Batched: nothing fires during the save itself.
      expect(deployHook.calls()).toHaveLength(0)
    })

    it('does not for a new draft', async () => {
      await createDraft()
      expect(await getPendingRebuild(payload)).toBeNull()
    })

    it('does not for a draft save on a published post', async () => {
      const post = await publishPost()
      await clearPending()
      await payload.update({
        collection: 'posts',
        id: post.id,
        data: { title: 'edit' },
        draft: true,
      })
      expect(await getPendingRebuild(payload)).toBeNull()
    })

    it('marks one when a post is unpublished, even after draft saves', async () => {
      const post = await publishPost()
      await payload.update({
        collection: 'posts',
        id: post.id,
        data: { title: 'edit' },
        draft: true,
      })
      await clearPending()
      await payload.update({ collection: 'posts', id: post.id, data: { _status: 'draft' } })
      expect(await getPendingRebuild(payload)).not.toBeNull()
    })

    it('handles the Home global the same way', async () => {
      await payload.updateGlobal({ slug: 'home', data: { _status: 'published' } })
      expect(await getPendingRebuild(payload)).not.toBeNull()

      await clearPending()
      await payload.updateGlobal({ slug: 'home', data: {}, draft: true })
      expect(await getPendingRebuild(payload)).toBeNull()

      await payload.updateGlobal({ slug: 'home', data: { _status: 'draft' } })
      expect(await getPendingRebuild(payload)).not.toBeNull()
    })

    it('marks one when a published post is deleted, not a draft', async () => {
      const draft = await createDraft()
      const published = await publishPost()
      await clearPending()

      await payload.delete({ collection: 'posts', id: draft.id })
      expect(await getPendingRebuild(payload)).toBeNull()

      await payload.delete({ collection: 'posts', id: published.id })
      expect(await getPendingRebuild(payload)).not.toBeNull()
    })

    it('keeps the first publish time across a burst of publishes', async () => {
      const first = await markRebuildPending(payload, 1_000)
      const second = await markRebuildPending(payload, 5_000)
      expect(first).toEqual({ firstAt: 1_000, lastAt: 1_000 })
      expect(second).toEqual({ firstAt: 1_000, lastAt: 5_000 })
    })
  })

  describe('fireIfSettled', () => {
    it('does nothing when no rebuild is pending', async () => {
      expect(await fireIfSettled(payload)).toBe('idle')
      expect(deployHook.calls()).toHaveLength(0)
    })

    it('waits while publishing is still active', async () => {
      await markRebuildPending(payload, 0)
      expect(await fireIfSettled(payload, QUIET_MS - 1)).toBe('waiting')
      expect(deployHook.calls()).toHaveLength(0)
    })

    it('fires once publishing goes quiet, then clears', async () => {
      await markRebuildPending(payload, 0)
      expect(await fireIfSettled(payload, QUIET_MS)).toBe('fired')
      expect(deployHook.calls()).toHaveLength(1)
      expect(await getPendingRebuild(payload)).toBeNull()
      expect(await fireIfSettled(payload, QUIET_MS * 2)).toBe('idle')
    })

    it('fires during steady publishing once the batch is overdue', async () => {
      await markRebuildPending(payload, 0)
      await markRebuildPending(payload, MAX_WAIT_MS - 1)
      expect(await fireIfSettled(payload, MAX_WAIT_MS)).toBe('fired')
    })

    it('keeps the rebuild pending when the hook fails', async () => {
      fetchStub.mockResolvedValueOnce(new Response(null, { status: 500 }))
      await markRebuildPending(payload, 0)
      expect(await fireIfSettled(payload, QUIET_MS)).toBe('failed')
      expect(await getPendingRebuild(payload)).not.toBeNull()
    })

    it('keeps a publish that landed while the hook was firing', async () => {
      await markRebuildPending(payload, 0)
      fetchStub.mockImplementationOnce(async () => {
        await markRebuildPending(payload, QUIET_MS + 1)
        return new Response(null, { status: 201 })
      })
      expect(await fireIfSettled(payload, QUIET_MS)).toBe('fired')
      expect(await getPendingRebuild(payload)).toEqual({
        firstAt: QUIET_MS + 1,
        lastAt: QUIET_MS + 1,
      })
    })
  })

  describe('cron route', () => {
    const call = (authorization?: string) =>
      cronGET(
        new Request('http://localhost:3000/cron/rebuild', {
          headers: authorization ? { authorization } : {},
        }),
      )

    it('rejects a missing or wrong secret', async () => {
      await markRebuildPending(payload, 0)
      expect((await call()).status).toBe(401)
      expect((await call('Bearer wrong')).status).toBe(401)
      expect(deployHook.calls()).toHaveLength(0)
    })

    it('stays shut when CRON_SECRET is unset', async () => {
      const secret = process.env.CRON_SECRET
      delete process.env.CRON_SECRET
      try {
        expect((await call('Bearer ')).status).toBe(401)
        expect((await call('Bearer undefined')).status).toBe(401)
      } finally {
        process.env.CRON_SECRET = secret
      }
    })

    it('fires a settled rebuild', async () => {
      await markRebuildPending(payload, 0)
      const res = await call(`Bearer ${process.env.CRON_SECRET}`)
      expect(res.status).toBe(200)
      expect(await res.json()).toEqual({ result: 'fired' })
      expect(deployHook.calls()).toHaveLength(1)
    })
  })
})
