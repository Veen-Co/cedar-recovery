# Cedar Recovery Resources

A small site where Cedar Recovery shares documents and articles with patients. It collects no patient information. It's built from the `astro-mono` template, so most of this file and [SETUP.md](SETUP.md) describes the template.

What this site changes:

- **Left out**: Projects, Testimonials and Forms are hidden in the admin (`apps/cms/src/site.ts`), and the site has no `/projects` pages. Their database tables stay, so template updates still apply.
- **Design**: colors and fonts in `apps/web/src/styles/global.css`, the logo in `components/site/SiteHeader.astro`, the post cards, filter bar, post header and sidebar in `components/cedar/`, and the text-only layout in `components/blocks/Hero.astro`.
- **Hosting**: the Neon branches and bucket are described in `apps/cms/neon.ts`. Local Postgres is on port 5434.

## The template

A starting point for content and marketing sites: a [Payload](https://payloadcms.com) CMS for editors, and a static [Astro](https://astro.build) site that rebuilds when they publish. Each new site starts as its own repository made from this template.

- **CMS** (`apps/cms`): Payload 3 in Next.js, on Postgres. Admin, editor and contributor roles. Drafts, version history, and batched rebuilds on publish.
- **Site** (`apps/web`): Astro, static output, Tailwind v4. Header, footer, SEO, redirects, and page building from a small set of shared blocks.
- **Content model**: Home, Pages that can nest (`/services/support`), Utility Pages, Posts with authors and related posts, Projects, editable list pages, forms, and PDFs. Images are resized on upload and cropped around a focal point. Every editor-set link can point at a page and follows it if its slug changes.
- **Hosting**: two Vercel projects per site, with Neon for the production database and file storage.

[SETUP.md](SETUP.md) is the full reference: how each part works, why it's built that way, and what to watch for. This file gets you running.

## Prerequisites

- **Node.js 22.12 or newer**
- **pnpm 12**: `corepack enable` sets it up from `package.json`
- **Docker**, for the local database (Docker Desktop, OrbStack or similar)

## Start a new site

On GitHub, choose **Use this template → Create a new repository**, or:

```bash
gh repo create my-site --template Veen-Co/astro-mono --private --clone
```

The new repository has the template's files but none of its history. Nothing in it is shared with other sites.

## Run it locally

1. Install dependencies:

   ```bash
   pnpm install
   ```

2. Create the CMS's local settings:

   ```bash
   cp apps/cms/.env.example apps/cms/.env.local
   ```

   Then set `PAYLOAD_SECRET` in `apps/cms/.env.local` to a new random value. Generate one with:

   ```bash
   openssl rand -base64 32
   ```

   The rest of the example already points at the local database. Leave the storage and deploy settings empty: uploads go to `apps/cms/media`, and publishing doesn't trigger a rebuild.

3. Start the local database (Postgres on port 5434):

   ```bash
   pnpm db:up
   ```

4. Create the tables:

   ```bash
   pnpm --filter cms migrate
   ```

5. Start the CMS and the site:

   ```bash
   pnpm dev
   ```

6. Open [localhost:3000/admin](http://localhost:3000/admin) and create the first user. The first user is always an admin.

7. Optional: to see every section filled in, add sample content. It only works while the site is empty.

   ```bash
   pnpm --filter cms sample:content
   ```

   Then open [localhost:4321/sample](http://localhost:4321/sample). To clear it, run `pnpm db:reset`, then step 4 again. That also removes your user.

8. Without the sample, under **Site → Site Settings**, enter a site name, then publish the **Home** page.

The site runs at [localhost:4321](http://localhost:4321) and reads from the CMS as you work.

> Keep `apps/cms/.env.local` pointed at the local database. Migrations and tests write to whatever `DATABASE_URL` names, so production credentials belong in Vercel, not in this file.

## Everyday commands

From the repository root:

| Command | What it does |
| --- | --- |
| `pnpm dev` | Runs the CMS and the site together. |
| `pnpm db:up` / `pnpm db:down` | Starts or stops the local database. Its data is kept. |
| `pnpm db:reset` | Wipes the local database and starts it empty. Run `pnpm --filter cms migrate` after. |
| `pnpm format` | Formats every file with Prettier. CI checks formatting. |
| `pnpm --filter web test` | Site unit tests. No database needed. |

From `apps/cms`:

| Command | What it does |
| --- | --- |
| `pnpm migrate:create` | Writes a migration after you change a collection, global or block. Read it before running it. |
| `pnpm migrate` | Applies migrations to the local database. |
| `pnpm generate:types` | Updates the shared types in `packages/types`. Run after a schema change, and commit the result. |
| `pnpm sample:content` | Fills an empty local site with sample content. |
| `pnpm test:int` | CMS integration tests, against the local database. |

Run `migrate:create` directly in `apps/cms`, not through `pnpm dev`: it can ask questions that need a real terminal. [SETUP.md → Schema changes & migrations](SETUP.md#schema-changes--migrations) has the details.

## Deploy

Each site is two Vercel projects, one with Root Directory `apps/cms` and one with `apps/web`, plus a Neon project for the database and file storage. Deploy the CMS first, create its first admin user straight away, then deploy the site and connect the two with a Vercel deploy hook.

[SETUP.md → Deploying to Vercel](SETUP.md#deploying-to-vercel) lists every environment variable, and [Security](SETUP.md#security) has the per-site checklist.

For form notifications and password resets, add a [Resend](https://resend.com) key and a verified domain: see [Forms and email](SETUP.md#forms-and-email).

## Repository layout

```text
apps/
  cms/                Payload CMS (Next.js)
    src/collections/  Pages, Posts, Projects, Utility Pages, Media, Users...
    src/globals/      Home, list pages, Header, Footer, Site Settings
    src/blocks/       Shared blocks; site-only blocks go in blocks/site/
    src/fields/       Shared fields: links, section header, hero
    src/migrations/   Database migrations, committed
  web/                Astro site
    src/pages/        Routes
    src/components/   Blocks, site header and footer, primitives
    src/lib/          CMS data, links, SEO helpers
packages/
  types/              Types generated from the CMS, used by both apps
docker-compose.yml    Local Postgres
SETUP.md              Full reference
```

## Make it your site

- **Look and feel**: design tokens live in `apps/web/src/styles/global.css`. Block appearance lives in their Astro components.
- **Your own blocks**: add them in `apps/cms/src/blocks/site/` and `apps/web/src/components/blocks/site/`, so template updates don't touch your files. See [SETUP.md → Blocks](SETUP.md#blocks-whats-shared-and-how-a-site-adds-its-own).
- **Naming the list pages** ("Insights", "Our work"): edit the Posts page and Projects page in the CMS.
- **Renaming Projects** ("Case Studies", "Work"): change its labels, not its slug. See [SETUP.md → Page types and links](SETUP.md#page-types-and-links).

## Checks

Every pull request runs formatting, lint, typechecks, migrations on an empty database, a check that no schema change is missing its migration, both test suites, a dependency audit, and a secret scan. A new site's repository needs a branch ruleset that requires them: see [SETUP.md → Checks on every PR](SETUP.md#checks-on-every-pr).
