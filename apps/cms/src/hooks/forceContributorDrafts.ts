import { Forbidden, type PayloadRequest } from 'payload'

interface BeforeOperationArgs {
  // Payload types this as `any` too: its shape differs per operation.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  args?: any
  operation: string
  overrideAccess?: boolean
  req: PayloadRequest
}

// A write without `draft: true` goes straight to the live document, even when
// it doesn't touch `_status`, so blocking `_status: 'published'` in access
// (access/roles.ts) isn't enough to stop a contributor changing live content
// or unpublishing it. This makes every contributor write a draft.
export const forceContributorDrafts = ({
  args,
  operation,
  overrideAccess,
  req,
}: BeforeOperationArgs) => {
  const isWrite = operation === 'create' || operation === 'update'
  if (!isWrite || overrideAccess || req.user?.role !== 'contributor') return args

  // Setting `_status: 'draft'` outside draft mode is an unpublish. Refuse it, or
  // the list view's bulk Unpublish would report a success that didn't happen.
  if (operation === 'update' && !args.draft && args.data?._status === 'draft') {
    throw new Forbidden(req.t)
  }
  return { ...args, draft: true }
}
