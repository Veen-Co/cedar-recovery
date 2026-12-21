import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  GlobalAfterChangeHook,
} from 'payload'

import { requestRebuild } from '../lib/rebuild'

// apps/web is static, so it only needs a rebuild when published content
// changes. requestRebuild batches these (see lib/rebuild.ts).

// For collections with drafts (Posts, Pages). Draft saves don't rebuild.
// Publishing does, and so does unpublishing, or the page would stay live.
//
// Both a draft save and an unpublish hand afterChange a draft, and previousDoc
// is the latest draft rather than the live document, so neither tells them
// apart. What does: a draft save leaves the live row alone, while an unpublish
// rewrites it, so its updatedAt matches this save's.
const wentLive = (doc: { updatedAt?: string | null }, live: object | null) =>
  Boolean(doc.updatedAt) && (live as { updatedAt?: unknown } | null)?.updatedAt === doc.updatedAt

export const triggerDeployOnPublish: CollectionAfterChangeHook = async ({
  collection,
  doc,
  operation,
  req,
}) => {
  if (doc._status === 'published') {
    await requestRebuild(req.payload)
  } else if (operation === 'update') {
    const live = await req.payload.findByID({
      collection: collection.slug,
      id: doc.id,
      depth: 0,
      draft: false,
      overrideAccess: true,
      req,
      select: { updatedAt: true },
    })
    if (wentLive(doc, live)) await requestRebuild(req.payload)
  }
  return doc
}

// For collections without drafts (Categories, Media), where every save is live.
export const triggerDeployAlways: CollectionAfterChangeHook = async ({
  collection,
  doc,
  operation,
  req,
}) => {
  // A new upload isn't on any page yet. Using it means publishing a page.
  if (!(operation === 'create' && collection.upload)) {
    await requestRebuild(req.payload)
  }
  return doc
}

// Deleting a document that was never published doesn't change the site.
export const triggerDeployAfterDelete: CollectionAfterDeleteHook = async ({ doc, req }) => {
  if (doc?._status !== 'draft') await requestRebuild(req.payload)
}

export const triggerDeployGlobalOnPublish: GlobalAfterChangeHook = async ({ doc, global, req }) => {
  if (doc._status === 'published') {
    await requestRebuild(req.payload)
  } else {
    const live = await req.payload.findGlobal({
      slug: global.slug,
      depth: 0,
      draft: false,
      overrideAccess: true,
      req,
      select: { updatedAt: true },
    })
    if (wentLive(doc, live)) await requestRebuild(req.payload)
  }
  return doc
}

// For globals without drafts (Header, Footer, Site Settings): every save is live.
export const triggerDeployGlobalAlways: GlobalAfterChangeHook = async ({ doc, req }) => {
  await requestRebuild(req.payload)
  return doc
}
