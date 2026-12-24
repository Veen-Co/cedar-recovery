import { getPayload } from 'payload'
import config from '../../src/payload.config.js'

export const testUser = {
  email: 'dev@payloadcms.com',
  password: 'test',
  role: 'admin' as const,
}

// This user has a publicly known password, so it must never land in a real
// database. Allows only a local database or a non-default Neon branch.
export function assertSafeTestDatabase(): void {
  const { hostname } = new URL(process.env.DATABASE_URL || 'postgres://unset')
  const branch = process.env.NEON_BRANCH
  const isLocal = hostname === 'localhost' || hostname === '127.0.0.1'
  const isDevBranch = Boolean(branch) && branch !== 'production' && branch !== 'main'
  if (!isLocal && !isDevBranch) {
    throw new Error(
      `Refusing to seed a test user into ${hostname} (NEON_BRANCH=${branch ?? 'unset'}). Point DATABASE_URL at a local database or a Neon dev branch.`,
    )
  }
}

/**
 * Seeds a test user for e2e admin tests.
 */
export async function seedTestUser(): Promise<void> {
  assertSafeTestDatabase()

  const payload = await getPayload({ config })

  // Delete existing test user if any
  await payload.delete({
    collection: 'users',
    where: {
      email: {
        equals: testUser.email,
      },
    },
  })

  // Create fresh test user
  await payload.create({
    collection: 'users',
    data: testUser,
  })
}

/**
 * Cleans up test user after tests
 */
export async function cleanupTestUser(): Promise<void> {
  const payload = await getPayload({ config })

  await payload.delete({
    collection: 'users',
    where: {
      email: {
        equals: testUser.email,
      },
    },
  })
}
