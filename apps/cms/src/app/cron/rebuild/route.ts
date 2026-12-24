import config from '@payload-config'
import { createHash, timingSafeEqual } from 'crypto'
import { getPayload } from 'payload'

import { fireIfSettled } from '@/lib/rebuild'

// Safety net for batched rebuilds (lib/rebuild.ts): fires a rebuild that's
// still pending because its background wait never finished. Vercel Cron calls
// this on the schedule in vercel.json, sending CRON_SECRET as a bearer token.

export const dynamic = 'force-dynamic'

function isAuthorized(request: Request): boolean {
  const secret = process.env.CRON_SECRET
  // Without a secret, anyone could trigger builds, so the route stays shut.
  if (!secret || secret.length < 16) return false

  const digest = (value: string) => createHash('sha256').update(value).digest()
  return timingSafeEqual(
    digest(request.headers.get('authorization') ?? ''),
    digest(`Bearer ${secret}`),
  )
}

export async function GET(request: Request) {
  if (!isAuthorized(request)) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const payload = await getPayload({ config })
  const result = await fireIfSettled(payload)
  return Response.json({ result }, { status: result === 'failed' ? 502 : 200 })
}
