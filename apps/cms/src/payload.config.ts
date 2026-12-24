import { postgresAdapter } from '@payloadcms/db-postgres'
import { seoPlugin } from '@payloadcms/plugin-seo'
import { s3Storage } from '@payloadcms/storage-s3'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { rowLabels } from './admin/rowLabels'
import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Authors } from './collections/Authors'
import { Categories } from './collections/Categories'
import { Documents } from './collections/Documents'
import { FAQs } from './collections/FAQs'
import { Forms } from './collections/Forms'
import { FormSubmissions } from './collections/FormSubmissions'
import { Posts } from './collections/Posts'
import { Pages } from './collections/Pages'
import { Projects } from './collections/Projects'
import { Redirects } from './collections/Redirects'
import { Testimonials } from './collections/Testimonials'
import { UtilityPages } from './collections/UtilityPages'
import { bodyEditor } from './fields/bodyEditor'
import { searchFields } from './fields/searchFields'
import { Footer } from './globals/Footer'
import { Header } from './globals/Header'
import { Home } from './globals/Home'
import { PostsPage, ProjectsPage } from './globals/ListPages'
import { SiteSettings } from './globals/SiteSettings'
import { emailAdapter } from './lib/email'
import { hideUnused } from './site'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

// Origins allowed to send the auth cookie. Payload skips this check entirely
// when the list is empty, so production refuses to start without one. Vercel
// sets the VERCEL_* vars itself, custom domains included.
const trustedOrigins = [
  process.env.SERVER_URL,
  ...[
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
    process.env.VERCEL_BRANCH_URL,
    process.env.VERCEL_URL,
  ]
    .filter(Boolean)
    .map((host) => `https://${host}`),
  ...(process.env.NODE_ENV === 'production' ? [] : ['http://localhost:3000']),
].filter((origin): origin is string => Boolean(origin))

if (process.env.NODE_ENV === 'production' && trustedOrigins.length === 0) {
  throw new Error(
    'Set SERVER_URL to the origin the CMS is served from, e.g. https://cms.example.com',
  )
}

// Without a bucket, uploads go to apps/cms/media, which is fine on a laptop.
// Vercel's disk is read-only and wiped between requests, so there it's an error.
const useS3 = Boolean(process.env.S3_BUCKET)
if (process.env.VERCEL && !useS3) {
  throw new Error('Set S3_BUCKET and the AWS_* variables: Vercel cannot store uploads on disk.')
}

// The admin sidebar, kept in one place so it reads as one list. Groups appear
// in the order they're first used below, and inside a group Payload lists the
// collections first, then the globals: Home sits under Pages and Utility Pages.
// Reordering only changes the admin, not the database.
const inGroup = <T extends { admin?: object }>(group: string, configs: T[]): T[] =>
  configs.map((config) => ({ ...config, admin: { ...config.admin, group } }))

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  collections: [
    ...inGroup('Pages', [Pages, UtilityPages]),
    ...inGroup('Posts', [Posts, Categories, Authors]),
    ...inGroup('Projects', [Projects]),
    ...inGroup('Files', [Media, Documents]),
    ...inGroup('Shared content', [FAQs, Testimonials]),
    ...inGroup('Forms', [Forms, FormSubmissions]),
    ...inGroup('Site', [Redirects]),
    ...inGroup('Admin', [Users]),
  ].map(hideUnused),
  globals: [
    ...inGroup('Pages', [Home, PostsPage, ProjectsPage]),
    ...inGroup('Site', [Header, Footer, SiteSettings]),
  ].map(hideUnused),
  editor: bodyEditor(),
  email: emailAdapter(),
  csrf: trustedOrigins,
  // apps/web only reads the REST API, so GraphQL would just be extra surface.
  graphQL: {
    disable: true,
  },
  upload: {
    // Stops oversized uploads before they're buffered. Vercel's own request
    // body limit (4.5 MB) is lower, so this mostly matters off Vercel.
    abortOnLimit: true,
    limits: {
      fileSize: 10_000_000,
    },
  },
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    // Written into packages/types so apps/web (Astro) can import these
    // types directly, without depending on the cms app itself.
    outputFile: path.resolve(dirname, '../../../packages/types/src/payload-types.ts'),
    declare: false,
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL || '',
    },
    // Migration-based, not push — see SETUP.md. Payload warns against
    // mixing the two against the same database.
    push: false,
    migrationDir: path.resolve(dirname, 'migrations'),
  }),
  sharp,
  plugins: [
    s3Storage({
      enabled: useS3,
      // Keeps the schema the same with or without S3, so local and production
      // migrations match.
      alwaysInsertFields: true,
      collections: {
        media: true,
        // Same bucket, own folder.
        documents: { prefix: 'documents' },
      },
      // Neon Object Storage: S3-compatible, but path-style only (not virtual-hosted-style).
      // `neon checkout` doesn't inject the bucket name — get it from `neon buckets list`.
      bucket: process.env.S3_BUCKET || '',
      config: {
        credentials: {
          accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
          secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
        },
        region: process.env.AWS_REGION,
        endpoint: process.env.AWS_ENDPOINT_URL_S3,
        forcePathStyle: true,
        requestChecksumCalculation: 'WHEN_REQUIRED',
      },
    }),
    seoPlugin({
      // Collections built with createPageType add their own SEO tab, which
      // this plugin detects. Globals still have to be listed.
      globals: [Home.slug, PostsPage.slug, ProjectsPage.slug],
      fields: ({ defaultFields }) => [...defaultFields, ...searchFields()],
      uploadsCollection: 'media',
      // Merges its own "SEO" tab onto each collection/global's existing
      // first-position tabs field (see the comment atop each one's fields
      // array) rather than wrapping everything in a redundant extra tab.
      tabbedUI: true,
      // Called by the SEO tab's "generate" button — kept generic across
      // Posts, Pages, and Home's differing shapes.
      generateTitle: ({ doc }) => (doc?.title as string) || 'Cedar Recovery Resources',
      generateDescription: ({ doc }) =>
        (doc?.summary as string) || (doc?.hero as { subheading?: string })?.subheading || '',
      generateImage: ({ doc }) => doc?.hero?.image,
    }),
    // Last, so it also labels rows in fields other plugins add.
    rowLabels(),
  ],
})
