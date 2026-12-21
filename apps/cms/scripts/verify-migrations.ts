// Fails when a committed migration hasn't been applied. Runs straight after
// `payload migrate` in the build and in CI, so a migrate step that exits
// cleanly without applying everything stops the deploy instead of shipping a
// CMS whose code expects columns the database doesn't have.
import config from '@payload-config'
import { getPayload } from 'payload'

import { migrations } from '../src/migrations'

const payload = await getPayload({ config })

let missing: string[]
try {
  const { docs } = await payload.find({
    collection: 'payload-migrations',
    limit: 0,
    pagination: false,
    depth: 0,
  })
  // Batch -1 marks a dev-mode schema push, not an applied migration.
  const applied = new Set(docs.filter((doc) => doc.batch !== -1).map((doc) => doc.name))
  missing = migrations.filter(({ name }) => !applied.has(name)).map(({ name }) => name)
} finally {
  await payload.destroy()
}

// `payload run` exits 0 unless the script throws.
if (missing.length > 0) {
  throw new Error(`Migrations not applied: ${missing.join(', ')}`)
}
console.log(`All ${migrations.length} migrations are applied.`)
