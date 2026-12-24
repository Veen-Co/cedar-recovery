import { after } from 'next/server'
import type { Payload } from 'payload'

// Batches apps/web rebuilds. Every publish records that a rebuild is pending,
// then waits in the background until edits go quiet and fires the deploy hook
// once. A burst of publishes from several editors becomes one build, not one
// each. The pending flag lives in Payload's key-value store (the payload_kv
// table), so it survives across serverless instances.
//
// The background wait runs through Next's `after()`, which keeps the function
// alive after the response is sent. If that instance dies first, or the write
// came from a script with no request, the flag stays set and the cron route
// (app/cron/rebuild) fires it later.

const PENDING_KEY = 'site-rebuild:pending'

/** How long publishing must be quiet before the rebuild fires. */
export const QUIET_MS = 90_000
/** Fire anyway once a rebuild has waited this long, so steady editing still deploys. */
export const MAX_WAIT_MS = 15 * 60_000

export interface PendingRebuild {
  firstAt: number
  lastAt: number
}

export type RebuildResult = 'idle' | 'waiting' | 'fired' | 'failed'

async function fireDeployHook(payload: Payload): Promise<boolean> {
  const url = process.env.DEPLOY_HOOK_URL
  if (!url) return false
  try {
    const res = await fetch(url, { method: 'POST', signal: AbortSignal.timeout(10_000) })
    if (!res.ok) {
      payload.logger.error(`[rebuild] Deploy hook returned ${res.status}.`)
      return false
    }
    payload.logger.info('[rebuild] Deploy hook fired.')
    return true
  } catch (err) {
    payload.logger.error({ err }, '[rebuild] Deploy hook request failed.')
    return false
  }
}

export async function markRebuildPending(
  payload: Payload,
  now = Date.now(),
): Promise<PendingRebuild> {
  const existing = await payload.kv.get<PendingRebuild>(PENDING_KEY)
  const pending = { firstAt: existing?.firstAt ?? now, lastAt: now }
  await payload.kv.set(PENDING_KEY, pending)
  return pending
}

export function getPendingRebuild(payload: Payload) {
  return payload.kv.get<PendingRebuild>(PENDING_KEY)
}

/** Fires the deploy hook if a rebuild is pending and publishing has gone quiet. */
export async function fireIfSettled(payload: Payload, now = Date.now()): Promise<RebuildResult> {
  const pending = await getPendingRebuild(payload)
  if (!pending) return 'idle'

  const quiet = now - pending.lastAt >= QUIET_MS
  const overdue = now - pending.firstAt >= MAX_WAIT_MS
  if (!quiet && !overdue) return 'waiting'

  // Left pending on failure, so the next publish or cron run retries.
  if (!(await fireDeployHook(payload))) return 'failed'

  // A publish that landed while the hook was firing may have missed this
  // build. Keep it pending, as a new batch, rather than dropping it.
  const current = await getPendingRebuild(payload)
  if (current && current.lastAt !== pending.lastAt) {
    await payload.kv.set(PENDING_KEY, { firstAt: current.lastAt, lastAt: current.lastAt })
  } else {
    await payload.kv.delete(PENDING_KEY)
  }
  return 'fired'
}

/** Called by the content hooks. Never throws: a save must not fail over a rebuild. */
export async function requestRebuild(payload: Payload): Promise<void> {
  if (!process.env.DEPLOY_HOOK_URL) {
    payload.logger.debug('[rebuild] DEPLOY_HOOK_URL not set, skipping.')
    return
  }

  try {
    await markRebuildPending(payload)
  } catch (err) {
    payload.logger.error({ err }, '[rebuild] Could not record a pending rebuild.')
    return
  }

  try {
    after(async () => {
      await new Promise((resolve) => setTimeout(resolve, QUIET_MS))
      // A later publish has its own wait, so 'waiting' here needs no action.
      await fireIfSettled(payload)
    })
  } catch {
    // Not inside a request (a script or test). The cron route picks it up.
  }
}
