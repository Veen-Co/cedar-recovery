import type { Access } from 'payload'

export const roleOptions = [
  { label: 'Admin', value: 'admin' },
  { label: 'Editor', value: 'editor' },
  { label: 'Contributor', value: 'contributor' },
]

export const isSignedIn: Access = ({ req: { user } }) => Boolean(user)

export const isAdmin: Access = ({ req: { user } }) => user?.role === 'admin'

export const isEditorOrAdmin: Access = ({ req: { user } }) =>
  user?.role === 'admin' || user?.role === 'editor'

// For create and update on anything with drafts. Payload's admin UI also calls
// this with `_status: 'published'` to decide whether to show the Publish button.
// See hooks/forceContributorDrafts.ts for the other half of this rule.
export const canWriteContent: Access = ({ req: { user }, data }) => {
  if (user?.role === 'admin' || user?.role === 'editor') return true
  return user?.role === 'contributor' && data?._status !== 'published'
}
