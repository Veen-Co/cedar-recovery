import { defineConfig } from '@neon/config/v1'

export default defineConfig({
  // Declare your Neon services here
  auth: false,
  preview: {
    buckets: {
      // Also set as S3_BUCKET in the Vercel CMS project.
      'cedar-bucket': { access: 'private' },
    },
  },
  // Branch policy, applied when `neon checkout <name>` creates a branch
  branch: (branch) => {
    if (branch.isDefault) return {}
    // New throwaway branches (previews, experiments) auto-expire.
    if (branch.name.startsWith('preview/')) return { ttl: '14d' }
    // Long-lived ones like `staging` don't.
    return {}
  },
})
