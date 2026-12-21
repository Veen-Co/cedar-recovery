import { defineConfig } from 'vitest/config'

export default defineConfig({
  // Vite resolves tsconfig `paths` (@/*, @payload-config) itself.
  resolve: { tsconfigPaths: true },
  test: {
    // These tests call Payload's local API directly, so they need Node, not a
    // browser-like DOM. Add a separate config with jsdom if component tests
    // ever need one.
    environment: 'node',
    // Every file shares one database, including the pending-rebuild flag, so
    // files run one at a time rather than racing each other.
    fileParallelism: false,
    setupFiles: ['./vitest.setup.ts'],
    include: ['tests/int/**/*.int.spec.ts'],
  },
})
