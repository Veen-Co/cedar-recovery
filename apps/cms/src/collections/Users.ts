import type { Access, CollectionConfig, FieldHook } from 'payload'
import { isAdmin, roleOptions } from '../access/roles'

const isAdminOrSelf: Access = ({ req: { user } }) => {
  if (!user) return false
  return user.role === 'admin' || { id: { equals: user.id } }
}

// Admins can't delete or demote themselves. That's what guarantees a site always
// keeps at least one admin: whoever is acting is still one afterwards.
const isAdminExceptSelf: Access = ({ req: { user } }) => {
  if (user?.role !== 'admin') return false
  return { id: { not_equals: user.id } }
}

// /admin's first-run screen has to produce someone who can manage the site.
const firstUserIsAdmin: FieldHook = async ({ operation, req, value }) => {
  if (operation !== 'create') return value
  const { totalDocs } = await req.payload.count({ collection: 'users', req })
  return totalDocs === 0 ? 'admin' : value
}

export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['email', 'role'],
    hidden: ({ user }) => user?.role !== 'admin',
  },
  access: {
    create: isAdmin,
    read: isAdminOrSelf,
    update: isAdminOrSelf,
    delete: isAdminExceptSelf,
    unlock: isAdmin,
  },
  auth: {
    cookies: {
      // Payload defaults this to false.
      secure: process.env.NODE_ENV === 'production',
    },
  },
  fields: [
    // Email added by default
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'contributor',
      options: roleOptions,
      access: {
        create: ({ req: { user } }) => user?.role === 'admin',
        update: ({ req: { user }, id }) => user?.role === 'admin' && user.id !== id,
      },
      admin: {
        position: 'sidebar',
        description:
          'Admins manage users and content. Editors manage and publish content. Contributors can only save drafts for someone else to publish.',
        // Hidden on the first-run screen, where firstUserIsAdmin decides it.
        condition: (_data, _siblingData, { user }) => Boolean(user),
      },
      hooks: {
        beforeValidate: [firstUserIsAdmin],
      },
    },
  ],
}
