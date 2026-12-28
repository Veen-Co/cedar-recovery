# Setup

This repo is a template — use GitHub's "Use this template" feature to start a fresh, historyless repo per new blog/content-site project, rather than adding a second site into this same repo. This doc covers: starting a new project from the template, local dev, deploying to Vercel, and the non-obvious gotchas this stack has actually hit.

**One-time setup on this repo**: GitHub Settings → General → check "Template repository". That enables the "Use this template" button on the repo's main page (and `gh repo create --template <owner>/<repo>` from the CLI) — it generates a brand-new repo with this one's current file contents but no shared git history, which is cleaner than cloning and repointing `origin` by hand.

## Stack

- `apps/cms` — Payload 3, installed into a Next.js app (admin + REST API only)
- `apps/web` — Astro, static output, Tailwind v4
- `packages/types` — Payload's generated types, committed, imported by `apps/web` (and by `apps/cms` through `src/payload-env.d.ts`)
- Production: Postgres + S3-compatible object storage via [Neon](https://neon.com)
- Local dev, migrations and tests: Postgres in Docker (`docker-compose.yml`), uploads on local disk

## Starting a new project from the template

1. **Generate the new repo**: on GitHub, "Use this template" → "Create a new repository" (or `gh repo create <new-name> --template <owner>/<repo> --clone`). This is the new project's own repo from commit one — no shared history with this template repo, no `origin` to repoint.
2. **New Neon project** — see "Neon setup" below. Each new project needs its own; the connection string and bucket are per-project, never shared with the template or other instances.
3. **Rotate `PAYLOAD_SECRET`** — generate a fresh one (e.g. `openssl rand -base64 32`), don't carry it over between projects. `.env.example` leaves it blank on purpose, so Payload refuses to start until it's set.
4. **Rename the root `package.json`'s `"name"`** and `apps/cms`/`apps/web`'s package names if you want them to reflect the new project instead of `cms`/`web`.
5. **Decide on `Home`**: it's a Payload Global by design (see "Home: Global vs. Pages doc" below) — if this project's homepage genuinely never needs content beyond the shared block library, you can simplify it to a `Pages` document with a reserved slug (`home`) instead. Only worth doing if you're sure; switching back later means re-authoring content.
6. **Empty content**: a new project starts with none. To see every section filled in first, add the sample content (see "Sample content" below). It's for a local database only, so nothing needs removing before launch.
7. **Fill in Site → Site Settings** after the first CMS deploy, at least the site name, which page titles and the structured data use. For a staging copy, turn off "Allow search engines".

## Neon setup

A dev branch can't live *in* the template — it's tied to each clone's own Neon project/org. This is the recipe, including the gotchas this session actually hit.

**If your Neon account spans multiple orgs** (e.g. a personal account and a work/sandbox org), `neon login` scopes the CLI to whichever org it defaults to — `neon link` can silently land on the wrong org's default project if you don't pass `--org-id` explicitly. To use a different account/org than what's already logged in:

```bash
neon profile create personal   # opens a browser OAuth flow for that account
neon me --profile personal     # verify which account actually landed
neon orgs list --profile personal
```

Then link and check out the branch — **from inside `apps/cms`**, since that's where `.env.local` needs to land:

```bash
cd apps/cms
neon link --profile personal --org-id <org-id> --project-id <project-id> --branch production -y
neon checkout production --profile personal
```

`neon checkout` is the step that actually pulls `DATABASE_URL` into `.env.local` — `neon link` alone only writes the `.neon` context file, not the connection string. Skipping `checkout` is the most common way to end up with a project linked but no working `DATABASE_URL`.

**Don't point local dev at Neon.** Local work runs against the Docker database (see "Local dev"), because `migrate:create`, `migrate` and the tests all write to whatever `DATABASE_URL` points at. If you've run `neon checkout` inside `apps/cms`, it wrote the Neon connection string and S3 keys into `.env.local`: move those out, to a password manager or Vercel only, and put the local values from `.env.example` there instead. For testing a migration against real data, use a Neon branch made for it, not `production`.

**Object storage**: `neon checkout`/`neon deploy` inject `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_ENDPOINT_URL_S3`, `AWS_REGION` into `.env.local`, but not the bucket name. Set that yourself as `S3_BUCKET`. Find it with:

```bash
neon buckets list --profile personal --project-id <project-id>
```

Neon Object Storage is S3-compatible but not literally AWS — it needs `forcePathStyle: true` and `requestChecksumCalculation: 'WHEN_REQUIRED'` in the S3 client config (already set in `payload.config.ts`).

## Local dev

Needs Docker (Docker Desktop, OrbStack or similar).

```bash
pnpm install
cp apps/cms/.env.example apps/cms/.env.local   # then set PAYLOAD_SECRET
pnpm db:up                                     # Postgres on 127.0.0.1:5434
pnpm --filter cms migrate
pnpm dev
```

`pnpm dev` runs both apps through Turborepo. `apps/cms` → `http://localhost:3000/admin`, `apps/web` → `http://localhost:4321`. On an empty database, the first visit to `/admin` asks you to create a user, and that user is always an admin. Create the other accounts from Users, picking each one's role.

- **Uploads** (images and PDFs) go to `apps/cms/media` while `S3_BUCKET` is unset. Set it and the `AWS_*` variables to use a bucket instead. The database schema is the same either way. On Vercel, the CMS refuses to start without a bucket, because its disk can't keep files.
- **`pnpm db:down`** stops Postgres and keeps the data. **`pnpm db:reset`** wipes it and starts empty, which is also the quickest way to check that migrations build a database from scratch.
- The port is 5434, not 5432, so it doesn't clash with a Postgres already installed on the machine. The container is named after the repo's folder, so two sites cloned side by side each get their own, though only one can run at a time on that port.

## Sample content

`pnpm --filter cms sample:content` fills an empty local site: a home page, posts, projects, a form, navigation, and `/sample`, which shows every shared block with a note on what it's for. `pnpm db:reset` followed by `pnpm --filter cms migrate` clears it.

It only runs on a local database with no content in it, and not while `S3_BUCKET` is set, so it can't touch a real site. It creates no users. The content is in `apps/cms/src/lib/sampleContent.ts`, and the images are drawn by the script, so there are no files to license or remove.

When you add a shared block, hero layout, background or form field type, add it there too. `tests/int/sample.int.spec.ts` fails until you do. A site's own blocks aren't checked.

## Schema changes & migrations

`push: false` is set in `payload.config.ts` — Payload explicitly warns against mixing push-mode auto-sync and migrations against the same database, so this project committed fully to migrations, including for local dev (not just production). After editing a collection/global's `fields`:

```bash
cd apps/cms          # not the root — see the Turborepo warning below
pnpm migrate:create  # generates a migration file from the config diff
pnpm migrate         # applies it to your local database
pnpm --filter cms generate:types
```

Everything here runs against the Docker database from "Local dev". **Read the generated migration before running it.** When a new column has a default, Postgres gives every *existing* row that default too, which may not be what those rows should get. Adding user roles was the example: `role` defaults to Contributor, which would have locked every existing user out of managing users, so that migration was hand-edited to make existing users admins. Hand-edits like that are fine — `migrate:create` only compares against the `.json` snapshot, not the `.ts` SQL.

**Run these directly through `apps/cms`, not via the root `pnpm dev`/Turborepo.** `migrate:create` can prompt interactively (arrow keys + Enter) when it can't tell whether a schema change is a genuine rename or an unrelated create/drop — Turborepo's `pnpm dev` multiplexes and prefixes each package's log output, which breaks real TTY access, so the prompt appears to hang with no way to answer it. At that prompt: pick **create/delete**, never **rename**, unless you're certain the old and new fields are genuinely the same data reshaped (in practice, across this project's schema changes so far, they never have been — different storage shapes across a restructure, even when a field's *name* stayed similar).

**One starting migration.** `src/migrations/` begins with `*_baseline`, which builds the whole schema as it was on 18 December 2026. It replaced 12 earlier migrations, and was checked to produce the same tables, indexes, constraints and enums. So:

- **A new site** starts from it, and needs nothing special.
- **A local database from before it** can't use it: `pnpm migrate` fails with `type "enum_users_role" already exists` and changes nothing. Run `pnpm db:reset`, then migrate.
- **A site made before it**, with real content, never takes the baseline. Copy the 12 earlier migrations from commit `1cf63d9` of the template instead, then any that come after the baseline, and leave the baseline file out. Both routes end at the same schema, so later migrations fit either way. Try it on a copy of the site's database first (a Neon branch).

Don't combine migrations again once real sites start from this one.

**Adopting migrations on a database that already has the schema** (from this project's earlier push-mode history, or if a teammate ever does local push-mode work before syncing to migrations): `migrate:create` will happily generate a migration full of `CREATE TABLE`/`CREATE TYPE` statements for things that already exist, and running it fails with `type "..." already exists`. That migration file's content is still correct and valuable — it's exactly what a *fresh* database (a new clone, CI, a new environment) needs to run. The fix for your *own* already-migrated database is to mark that one migration as applied without executing its SQL, e.g.:

```sql
insert into payload_migrations (name, batch) values ('<migration-file-name>', 1);
```

(No `psql` needed — a short Node script using the `pg` package already in the dependency tree works fine; see `apps/cms/src/migrations/` for the actual filename.) Verify with `pnpm migrate:status` — it should show the migration as `Ran: Yes`.

## Type checking

`packages/types` holds Payload's generated types and has no dependency on `payload` itself, so `typescript.declare` is off in `payload.config.ts` and `apps/cms/src/payload-env.d.ts` does the module augmentation instead. That file is what makes `req.user.role` a typed value in the CMS rather than `unknown`.

```bash
pnpm --filter web check            # Astro components
cd apps/cms && npx tsc --noEmit    # CMS (next build also runs this, and fails on errors)
```

**`typescript` must stay pinned to `^6.0.3`, not the latest `7.x`.** TypeScript 7's new native compiler doesn't yet expose the Language Service API that `astro check` (via `@astrojs/language-server`) depends on — `astro check` fails outright on 7.x with an explicit error pointing this out. If a future `pnpm install` bumps `typescript` past 6.x and `check` starts failing, re-pin it.

## Tests

**Run tests against a throwaway database, never the one in your `.env.local`.** Tests create and delete users and content, and the guards described under "Security" refuse a hosted default branch. Shell environment variables take priority over `.env` files, so point a single command at a local Postgres like this:

```bash
pnpm db:up
cd apps/cms
pnpm migrate
pnpm test:int
```

If `.env.local` still holds a hosted `DATABASE_URL`, override it for the shell instead: `export DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5434/cms`. `tests/int/roles.int.spec.ts` covers the role and publishing rules, so run it after changing `src/access/` or `forceContributorDrafts`. `tests/int/rebuild.int.spec.ts` covers batched rebuilds and the cron route, and `tests/int/links.int.spec.ts` the link field's validation and the page factory, `tests/int/site.int.spec.ts` the site globals and redirects, `tests/int/routes.int.spec.ts` slugs at the site root, `tests/int/pages.int.spec.ts` nested pages, heroes, search settings and list pages, `tests/int/media.int.spec.ts` image sizes and uploads, authors and related posts, `tests/int/forms.int.spec.ts` form submissions, spam checks, notification emails and who can read them, `tests/int/sample.int.spec.ts` that the sample content covers every shared block, `tests/int/blocks.int.spec.ts` the block set, shared content and the site block lists, `tests/int/sections.int.spec.ts` section settings, headings and post dates, and `tests/int/rowLabels.int.spec.ts` the admin's row labels.

`pnpm --filter web test` runs `apps/web`'s unit tests (`src/**/*.test.ts`) with Node's built-in test runner, no database needed. They cover how CMS links, images and rich text become HTML, and which related posts show. (Not Vitest: pnpm leaves Vitest's install in `apps/web` half-made. See "A dependency needed by only one workspace package" under Known gotchas.)

`pnpm test:e2e` needs Playwright's browser first (`pnpm exec playwright install chromium`), and starts `pnpm dev` itself unless something is already on port 3000.

## Checks on every PR

Three workflows in `.github/workflows/` run on every pull request and on pushes to `main`:

- **`ci.yml`**: checks formatting (`pnpm format:check`), lints and typechecks the CMS, runs `astro check` and the web unit tests, applies every migration to an empty Postgres and confirms they all ran (`migrate:verify`), fails if a schema change has no migration or if `generate:types`/`generate:importmap` output isn't committed, then runs the integration tests. It never sees a real database or secret.
- **`audit.yml`**: fails on high or critical advisories in production dependencies (also weekly; see "Security").
- **`secrets.yml`**: scans the full git history with [gitleaks](https://github.com/gitleaks/gitleaks). It runs the checksum-verified open-source binary because the gitleaks GitHub Action needs a paid license for organization repos. To bump it, update `GITLEAKS_VERSION` and `GITLEAKS_SHA256` together from the release's checksums file. If it flags something that isn't a secret, add a `.gitleaks.toml` allowlist rather than turning the check off. If it flags a real secret, rotate it first: rewriting history doesn't un-leak it.

When CI fails on the schema or generated-files step, its error message says which command to run in `apps/cms`. When it fails on formatting, run `pnpm format` at the root. Prettier and `.editorconfig` live at the root and cover both apps, with tabs in `.astro` files. The one-off commit that formatted the repo is listed in `.git-blame-ignore-revs`; run `git config blame.ignoreRevsFile .git-blame-ignore-revs` once so `git blame` skips it.

These checks only block merging if they're required. In GitHub, add a ruleset for `main` that requires the `check`, `audit`, and `gitleaks` checks to pass. Rulesets on private repos need a paid plan (an organization on Team, or a personal account on Pro). Repos created from this template get the workflows but not the ruleset, so add one to each new repo.

## Frontend baseline: what's included, what's deliberately not

**Included** (genuinely opinion-free, every content site wants it):

- `src/layouts/Layout.astro` — universal `<html>` shell: SEO and sharing tags, the site header and footer, and structured data (see "Site settings, navigation and redirects")
- `src/layouts/PostLayout.astro` — wraps `Layout`, adds the two-column content+sidebar grid
- `src/layouts/ListLayout.astro` — wraps `Layout` for pages that list a collection: hero, cards, then the editor's sections
- Three primitives (`Container`, `Button`, `Prose`) — the concretely-repeated needs across the block library, not a speculative larger set. Add a fourth only once real duplication shows up while building, not preemptively.
- Tailwind v4 (via `@tailwindcss/vite`, the current approach — the old `@astrojs/tailwind` integration is deprecated) + `@tailwindcss/typography`. This *was* planned as framework-agnostic plain CSS, reconsidered mid-build: baking in a CSS framework only "imposes an opinion on a future project" if that project's owner didn't already default to it — since Tailwind is the actual stated default here, and ripping Tailwind classes back out of real component code is roughly as much work as retrofitting plain CSS *to* Tailwind, there's no clearly safer neutral choice once real components exist.
- Design tokens live in `src/styles/global.css`'s `@theme` block (Tailwind v4's CSS-first config *is* the tokens mechanism — no separate `tokens.css`). Values there are neutral placeholders — swap them for your own brand.
- `@astrojs/sitemap` + a dynamic `src/pages/robots.txt.ts` (not a static `public/robots.txt`) that points at the sitemap using the same `site` config value — one source of truth for the domain rather than two files to keep in sync. **Requires `SITE_URL` to be set as a real environment variable at build time** (not a `.env` file — see the gotcha below) or the sitemap silently ships with the obviously-wrong `https://example.com` placeholder.

**Not included, by design**: a specific visual design/brand, any styling library beyond Tailwind+Typography, additional primitives beyond the starting three.

## Site settings, navigation and redirects

Under **Site** in the admin. All of these are live as soon as they're saved, with no drafts, so only editors and admins can change them. Every save queues a rebuild.

- **Header**: up to 8 navigation links and an optional button. `src/components/site/SiteHeader.astro` renders them, marking the current page.
- **Footer**: up to 4 columns of links with a heading each, legal links, and a copyright line where `{year}` becomes the build year. `src/components/site/SiteFooter.astro` renders them.
- **Site Settings**:
  - **Site name** and **title template**: a page's title goes where `%s` is (`%s | Acme`). A page's own SEO title is used as is, and the home page uses the site name.
  - **Default description and share image**, for pages that don't set their own.
  - **Favicon**: falls back to `apps/web/public/favicon.svg`.
  - **Allow search engines**: off adds `noindex` to every page and makes `robots.txt` disallow everything. Use it for staging copies.
  - **Organization**: name, logo and social profiles, which go into the site's schema.org structured data (JSON-LD) along with the site name.
- **Redirects**: an old path and where to send visitors, using the same link field as everything else. If the target is a page, the redirect follows it when its slug changes. A redirect whose target is unpublished or deleted is left out of the build. The old path must be a plain path (`/old-page`). Trailing slashes are dropped, and a path can only redirect once.

When a page that a link points at is deleted or unpublished, the site drops the link at the next build. The CMS doesn't clean it up, though: the next save of the document holding the link asks the editor to choose a new target ("Navigation 1 > Link > Page: Choose where this link goes"), or remove the row.

**How redirects reach the static site**: `apps/web/astro.config.mjs` fetches them when the build starts and hands them to Astro's `redirects` config. With no adapter, Astro builds each as a small page that forwards immediately (a meta refresh, marked `noindex`, with a canonical link to the target). Search engines treat that as a permanent redirect. Adding `@astrojs/vercel` would turn them into real 301s, but check `vercel.json`'s headers still apply before switching. An unreachable CMS only logs a warning, so `astro check` works without one. A CMS that answers with an error fails the build.

**Trailing slashes**: pages have exactly one URL, with no trailing slash (`/about`), matching how CMS links are written. Astro's `trailingSlash: 'never'` sets canonical URLs and the sitemap, and `trailingSlash: false` in `apps/web/vercel.json` redirects `/about/` to `/about`.

## Page types and links

**Page types.** `Pages`, `Utility Pages`, `Projects` and `Posts` are all built by `createPageType()` (`apps/cms/src/collections/createPageType.ts`), and any new routable content type should be too. It sets up the publish rules (contributors draft, editors publish), the rebuild hooks, drafts and versions, and the tabs: Hero (title, slug, hero), Content (`contentFields`, then the `layout` blocks), any extra `tabs`, and SEO. `hero: false` drops the hero group and calls the first tab "Page" instead. The SEO tab is added by the factory itself, so a new page type needs no change to the SEO plugin's config. Pages there's only one of, at a fixed URL, are globals built by `createPageGlobal()` (`apps/cms/src/globals/createPageGlobal.ts`), with the same tabs and publish rules. They get their SEO tab from the plugin's `globals` list in `payload.config.ts`, so add a new one there. Add any new collection or global to the admin sidebar there too, inside one of the `inGroup()` lists: where it sits in those lists is where editors find it.

| Collection | URL | Content |
| --- | --- | --- |
| Home (global) | `/` | Hero and `layout` blocks |
| Pages | `/<slug>`, or `/<parent>/<slug>` | Hero and `layout` blocks |
| Utility Pages | `/<slug>` | Rich text and an optional "Last updated" date, for legal and similar pages |
| Posts | `/posts/<slug>` | Summary, body, authors, categories, related posts, sidebar |
| Projects | `/projects/<slug>` | Hero, a summary for the list, and `layout` blocks |
| Posts page, Projects page (globals) | `/posts`, `/projects` | Title, hero, every post or project as a card, then `layout` blocks |

**List pages** work before anyone has edited them: the site shows the default title and the cards until one is published. To call posts "Insights" on a site, change the Posts page's title. The URL stays `/posts`.

**Authors** are their own collection, not CMS users, so a guest author needs no login and nothing about an account becomes public. A post can have several. The site shows the published ones, and a bio at the end of the post for those who have one. There are no author pages: to add them, give Authors a slug, a route under `apps/web/src/pages/`, and an entry in `linkableCollections`.

**Related posts** are up to three an editor picks, or else the newest that share a category (`apps/web/src/lib/relatedPosts.ts`). A post with neither shows none.

**Nested pages.** A page can sit under another: choose a **Parent page** and `/support` becomes `/services/support`, up to five levels deep. The URL is worked out each time a page is read (`pagePath` in `apps/cms/src/collections/routes.ts`, exposed as the virtual field `path`), not stored. So moving or renaming a parent updates every page under it and every link to them at the next build, with nothing to re-save. It also means:

- `path` can't be filtered or sorted on, because it isn't in the database.
- Pages under different parents can share a slug. Two under the same parent can't.
- A page with others under it can't be deleted until they're moved or deleted.
- Old URLs don't redirect on their own. After moving a page that people already link to, add a Redirect.

**Heroes.** Editors choose a layout and see only the fields it uses (`apps/cms/src/fields/heroFields.ts`, drawn by `Hero.astro`):

| Layout | Shows |
| --- | --- |
| Text only | Eyebrow, heading, text and button on a background |
| Text beside an image | The same, with a required image next to it |
| Text over a photo | The same, over a required full-width photo that's darkened so the text stays readable |
| None | Nothing visible. The page keeps an `<h1>` with its title for screen readers and search engines |

Without its own heading, a hero shows the page's title, or the site name on the home page. To add a layout, add an option at the end of `heroVariants`, its branch in `Hero.astro`, and a migration.

**Search settings**, on every page's SEO tab: **Hide from search engines** adds `noindex`, and **Canonical URL** is for a page that copies another one. The sitemap leaves out both kinds. It decides by reading each built page (`belongsInSitemap` in `apps/web/src/lib/site.ts`), so it always agrees with what the page says.

**URLs at the site root.** Top-level Pages and Utility Pages share `/<slug>`, so a slug used in one is refused in the other. Slugs that `apps/web` uses for its own routes (`posts`, `projects`, `category` and a few others) are refused too. Both lists are in `apps/cms/src/collections/routes.ts`: add a slug there when you add a route under `apps/web/src/pages/`, and add a collection to `rootCollections` if it should live at the root too. The check runs on publish, like other validation, so a clashing draft can be saved but not published, and only a published page holds its URL. Posts and Projects have their own URL prefix, so their slugs can repeat a page's.

**Renaming Projects for a site** ("Case Studies", "Portfolio"): change `labels` in `apps/cms/src/collections/Projects.ts`. That only changes the admin. The slug, the database tables and the `/projects` URL stay the same, which keeps the template's migrations valid on every site. If a site needs a different URL, change the route in `apps/web` (`src/pages/projects/`, `routes` in `src/lib/links.ts`) and `reservedRootSlugs`, not the collection slug.

**Links.** Every link an editor sets up uses `linkField()` or `linkGroup()` (`apps/cms/src/fields/link.ts`):

- **Page or PDF** (the default) picks a published document, or a PDF from Documents. Its URL follows the page's slug, so renaming a page doesn't break links to it. It can add a section ID (`#pricing`) and a query string.
- **Home or list page** is for the pages that are globals (`fixedPages` in `link.ts`), which a relationship can't point at.
- **Custom URL** is for anything else. It goes through the same allowlist as `urlField()`: relative paths, `http(s):`, `mailto:` and `tel:`.
- Options: `withLabel: false` when something else is the link text (a card title), `appearance` for a button-style select, and `required`. Links in a `linkGroup` are always required.
- An empty link renders nothing, but half a link is a save error: a target with no text, or text with nowhere to go.

`apps/web` renders every one through `resolveLink()` (`src/lib/links.ts`). It returns nothing for an empty link, or for one whose target has since been unpublished or deleted, so the build never ships a link to a page that doesn't exist. Rich-text links use the same route map, through `lexicalToHtml`. They can pick a page or PDF. For a list page, type its path (`/posts`).

**Adding a linkable collection** (every page type above is one already) takes three changes: add its slug to `linkableCollections` in `apps/cms/src/fields/link.ts`, add its URL pattern to `routes` in `apps/web/src/lib/links.ts`, and generate a migration. The migration only adds a column to the existing `_rels` tables, so it's safe on a live site.

**Button styles** (`linkAppearances` in `link.ts`) are matched by `Button.astro`'s `variant`. Each style is a Postgres enum value, so adding one needs a migration. Removing one needs the documents using it changed first.

`urlField()` on its own is now only for links that are always external, like a social profile in Site Settings, or a post's external Resource. A post's Resource can instead be a PDF from Documents; `apps/web/src/lib/resource.ts` decides whether a post's card opens the post or the file.

## Blocks: what's shared, and how a site adds its own

The template ships a deliberately small set of blocks. Sites add what they need without editing the shared files, so template updates keep merging cleanly.

**Sections.** Every page block is a section. `pageBlocks.ts` adds **Section settings** to each one, a site's own included, and `PageBlockRenderer.astro` draws the `<section>` around it:

- **Background**: Default, Muted, Dark or Tint. These are roles, not colors. Each site decides what they look like in `apps/web/src/styles/global.css` (`.surface-*`), where a surface redefines the color tokens for everything inside it. Text, borders and buttons then follow on their own, and a rebrand never touches the database.
- **Section ID**: what a link's own Section ID field jumps to. `pricing` makes `/this-page#pricing` work. Both fields clean up and check what's typed in the same way.
- **Spacing** isn't an editor's choice. It's set by block type in `apps/web/src/lib/sections.ts`, so pages keep one rhythm.

**Headings** in the hero, section headers and Call to Action are small rich text fields (`headlineEditor()`): each paragraph is a line, and the **Accent** button marks words for the site's accent color (`--color-accent`). Render one with `headlineToHtml()` from `apps/web/src/lib/headline.ts`. In body copy, Accent only works inside headings, where it has enough contrast.

**Rich text** offers only what the site renders. `bodyEditor()` is the default for every rich text field, and `postEditor()` adds images and dividers for Posts. To offer something new, add its feature in `apps/cms/src/fields/bodyEditor.ts` and its `case` in `apps/web/src/lib/lexicalToHtml.ts` together.

**Admin row labels**: rows and blocks are labeled by their content ("03 Call to Action · Ready when you are") everywhere, by `apps/cms/src/admin/rowLabels.ts`. It guesses from title-like fields. Set `custom: { rowLabel: ['fieldName'] }` on an array or block to choose, or `custom: { rowLabel: false }` for Payload's default.

**The shared blocks**, in `apps/cms/src/blocks/`:

| Block | What it's for |
| --- | --- |
| Content Layout | One row of 1–4 columns: rich text, images or cards |
| Card Grid | Cards typed in by hand: features, services, team members |
| Collection List | Cards for posts or projects: the newest, or ones picked by hand |
| Steps | A numbered process, 2–6 steps |
| Testimonials | Quotes from the Testimonials collection, as a grid or a carousel |
| FAQ | Questions from the FAQs collection |
| Call to Action | A section header on its own, larger and with more space |
| Form | A form from the Forms collection (see "Forms and email") |

Every one opens with the same **section header** (`sectionHeaderField()`, `SectionHeader.astro`): eyebrow, heading, intro and up to two links, laid out left, centered, right or split.

**Content Layout's columns** are cell blocks (`blocks/cells/`): Rich Text, Image and Card. Each gets a width automatically. They share the row equally unless given 1/4, 1/3, 5/12, 1/2, 2/3 or 3/4. From `md` up they always share one row and never wrap; below that, they stack. Saving refuses widths that don't fit.

**FAQs and Testimonials** are collections, so an answer or quote is written once and changes everywhere it's shown. They have drafts and the same publish rules as pages. A page can reference a draft, but the site leaves it out until it's published. For more content like this, spread `publishing` (`apps/cms/src/collections/publishing.ts`) into the collection, as `FAQs.ts` does.

**Cards** look the same wherever they come from: Card Grid, Card columns, and posts and projects in lists all draw `Card.astro` (with `CardList.astro` for a grid) in `apps/web/src/components/primitives/`. `lib/cards.ts` decides what a post or project shows on one, including its categories as labels. Card Grid and the Card column share their fields (`fields/card.ts`). To give a site its own cards, restyle `Card.astro` rather than adding another card component.

**Carousels** use `Carousel.astro` and `CarouselSlide.astro`, built on [Embla](https://www.embla-carousel.com). Use those rather than Embla directly, so behavior and accessibility stay in one place. The script only loads on pages with a carousel, and until it runs the slides are a row that swipes. There's no autoplay: it would need a pause button. For a row of cards that only has to swipe on phones, CSS scroll snapping is enough.

**Adding a site's own block:**

1. Define it in `apps/cms/src/blocks/site/`. Add it to `sitePageBlocks` (offered in every page type's layout) or `siteCellBlocks` (offered as Content Layout columns, with a width added for you), or both.
2. Give it a slug with the site's prefix, like `acmeTimeline`, not `timeline`, so a block the template adds later can't take the same name. The CMS refuses to start if a site block reuses a shared slug.
3. Add its Astro component to `apps/web/src/components/blocks/site/index.ts`, under the same slug. A page block renders inside a `<section>` that already has its background, ID and vertical spacing, so start from a `Container`. One that draws its own full-width band can set `custom: { sectionSettings: false }` in its config. `PageBlockRenderer` and `ContentLayout` render any slug they don't know through those maps.
4. Run `pnpm migrate:create` in `apps/cms`. A new block only adds tables.

Site blocks can use anything shared: `linkField`, `linkGroup`, `sectionHeaderField`, another block's fields, and on the web side `Button`, `Container`, `Prose`, `Card`, `Carousel`, `SectionHeader` and `lib/links`. Customizing how shared blocks look (spacing, typography, color) belongs in their Astro components and `global.css`. That doesn't touch the CMS schema.

**Changing a shared block without breaking sites:** add optional fields, and add options to the end of a select. Don't rename or remove a block slug, field or option that sites may have content in: each needs a migration that moves the data, and that's a breaking change for every site on the template.

**Database names:** Postgres refuses names over 63 characters, and nested fields are named after their whole path. Fields used inside many blocks share one Postgres type through `enumName` (link types, button styles, column widths, header layouts, backgrounds), which keeps names short and means an option is added once. Give every field that shares an `enumName` the same options. Payload refuses to start if a name is still too long, and the error says which one.

## Forms and email

An editor builds a form once under **Forms → Forms**, publishes it, and places it on any page with the **Form** block. Fields can be text, email, phone, long text, a dropdown or a checkbox. Each submission is stored under **Forms → Submissions**, then emailed to the form's recipients.

**How a submission travels.** The site is static, so its forms send straight to the CMS, to `apps/cms/src/app/forms/[id]/route.ts`. That route checks the answers against the published form, stores them, replies to the visitor, and emails in the background. Storing comes first, so a failed email never loses a message: the submission's **Email** field says whether it was sent. Nothing retries a failed one, so look there if someone expected an email. `Form.astro` shows errors beside their fields. With JavaScript off the form still sends, and the reply is a plain text page.

**Why not Payload's form builder plugin.** It lets anyone create submissions through the API without checking them against the form. Its notifications can also be addressed to whatever a visitor typed, which turns a form into a way to email strangers. Here recipients are fixed addresses, and only admins and editors can see or set them.

**Spam**, in `apps/cms/src/lib/forms.ts`, with the limits at the top of the file:

- A hidden field that only bots fill in. Those submissions are dropped, and the bot is told it worked.
- Five submissions per visitor in 10 minutes. Visitors are told apart by a keyed hash of their IP address that changes daily. The address itself isn't stored. Off Vercel, this relies on your proxy setting `X-Forwarded-For` itself rather than passing on what the visitor sent.
- After 30 submissions to one form in an hour, more are stored but not emailed, so a flood can't use up the day's email allowance.
- **Cloudflare Turnstile**, off unless a site needs it. Set `TURNSTILE_SITE_KEY` for `apps/web` and deploy, then `TURNSTILE_SECRET_KEY` for `apps/cms`. In the other order, forms refuse everything until the site is rebuilt. With it on, forms need JavaScript.

**Email** goes through [Resend](https://resend.com) (`apps/cms/src/lib/email.ts`), and also makes the CMS's own password reset work. For each site:

1. Add the site's domain in Resend and create the DNS records it asks for.
2. Create an API key for the site, limited to sending if Resend offers it.
3. In the `apps/cms` Vercel project, set `RESEND_API_KEY`, `EMAIL_FROM` (an address on that domain, like `website@example.com`) and `EMAIL_FROM_NAME`, then redeploy.

Recipients can be any inbox, Gmail included. Replying to a notification writes to the visitor. Resend's free plan covers 3 domains and 100 emails a day (December 2026), shared by every site on the account. Without `RESEND_API_KEY`, submissions are stored and marked as not sent.

**Privacy.** Submissions are personal details and stay until someone deletes them, so agree with each client how long to keep them, and mention the form in the site's privacy policy.

**Left out until a site needs it:** file uploads, payments, multi-step forms and automatic replies to visitors. A new field type goes in three places: `Forms.ts`, `lib/forms.ts` and `Form.astro`.

## Home: Global vs. Pages doc

`Home`, like the two list pages, is a Payload Global, not a `Pages` document with a reserved slug — decided deliberately. A Global gets its own independent field schema, so if the homepage ever needs content beyond the shared block library (home-exclusive block types, bespoke fields), those stay real CMS-editable fields. Folded into `Pages`, every document shares one schema — anything homepage-only would need hacky `admin.condition` tricks or end up hardcoded directly in `index.astro` instead of editable in `/admin`. Astro's per-route templating can render the same data differently, but it can't originate data a schema doesn't capture.

In the admin, Home still sits with the pages, not under a separate "Globals" heading: the sidebar groups by `admin.group`, which `inGroup()` in `payload.config.ts` sets for collections and globals alike. Inside a group Payload always lists collections before globals, so Home comes after Pages and Utility Pages. Putting it first would take a custom nav component.

If a given project's homepage genuinely never diverges from the shared blocks, simplifying to a `Pages` doc with slug `home` is a reasonable trade for that project — see step 5 in "Starting a new project from the template."

## Media URLs

Payload's `Media.url` field is **relative** (e.g. `/api/media/file/x.jpg`) — meant to resolve against the CMS's own origin, not the Astro site's. The same goes for a PDF's. Every place `apps/web` renders an upload's `url` goes through `resolveMediaUrl()` in `src/lib/cms.ts`, which prefixes it with `PAYLOAD_URL`. Rendering `image.url` directly produces a broken image (the browser resolves it against the Astro site's own origin instead) — this bit us once already; use `resolveMediaUrl()` for any upload. For images, `MediaImage.astro` does it for you.

## Images: sizes, focal points and uploads

**On the site**, render every CMS image with `MediaImage.astro`, not an `<img>`. It offers the browser each size the CMS made, so phones don't download desktop photos. Two props matter:

- `sizes`: how wide the image is on the page, as in HTML. Left out, the browser assumes the full window width and may download more than it needs.
- `cover`: fills a box of a fixed shape, cropping around the **focal point** an editor sets on the image in Media. Without it the whole image shows. The position is rounded to the nearest 10%, because the Content Security Policy rules out inline styles, so each position is a class (`styles/global.css`).

**In the CMS**, `imageSizes` in `apps/cms/src/collections/Media.ts` lists the sizes: four widths as WebP, and a 1200×630 crop for social cards. The site reads whatever is listed, so adding a width needs no change there. After changing the list, create a migration, then make the new sizes for images already uploaded:

```bash
pnpm --filter cms media:sizes
```

It uses the same `DATABASE_URL` and bucket settings as the CMS, keeps each file's name and focal point, and can be run again safely. If two older images differ only by extension (`photo.jpg`, `photo.png`), the second is renamed, since their sizes would overwrite each other. An image without sizes still shows: the site uses the original. For a hosted site, a person runs this, not an agent, and the site needs a rebuild afterwards.

**On upload**, `apps/cms/src/hooks/prepareImage.ts` removes hidden details from photos (often including where they were taken), turns sideways phone photos upright, scales anything over 2560 pixels down to that, and gives a file its own name if another image already uses it. The untouched original isn't kept, so keep print-quality files elsewhere.

## Images: required, optional, or unused is a per-component decision

Not a generic fallback chain on the data side. `post.meta?.image ?? post.hero?.image` is fine as "which of these two already-optional fields happens to be set" — but each specific component/variant decides whether it can render with no image at all (the default for most blocks) or whether an image is mandatory for that particular design. The hero's two image layouts require one when publishing, and fall back to Text only if it's later deleted.

## Rebuilds

`apps/web` is static, so publishing in the CMS has to trigger a new build. Rebuilds are batched, so a burst of publishes from several editors becomes one build, not one each.

- **What triggers one**: publishing, unpublishing, or deleting a published Post, Page, Project, Utility Page, Home, list page, Author, FAQ, Testimonial or Form; any change to a Category, Redirect, Header, Footer or Site Settings; editing or deleting Media or Documents (a new upload doesn't, since nothing uses it yet). Draft saves never do. The hooks are in `apps/cms/src/hooks/triggerDeploy.ts`.
- **How batching works** (`apps/cms/src/lib/rebuild.ts`): each trigger records a pending rebuild in Payload's key-value store, then waits in the background, through Next's `after()`. Once publishing has been quiet for 90 seconds, the deploy hook fires once. If publishing never goes quiet, it fires anyway after 15 minutes. The constants are at the top of the file.
- **Safety net**: if the background wait is cut short (the function instance stopped, or the write came from a script), the pending rebuild stays recorded. `apps/cms/vercel.json` schedules Vercel Cron to call `/cron/rebuild` once a day, which fires anything still pending. Vercel sends `CRON_SECRET` with each call, and the route refuses any request without it, so the safety net does nothing until `CRON_SECRET` is set. On Vercel Pro you can make the schedule hourly. Hobby allows once a day.
- **Locally**: without `DEPLOY_HOOK_URL`, nothing is recorded or fired.

Why not a cron every minute: each run queries the database, which would keep Neon's compute from ever scaling to zero.

## Deploying to Vercel

This template repo itself isn't meant to be directly hosted — this is the recipe a clone follows. Two separate Vercel projects, deployed in this order:

1. **`apps/cms`**: New Vercel project, **Root Directory = `apps/cms`**. Environment variables, **scoped to the Production environment only** (see "Security" below for why): `DATABASE_URL` (production Neon branch — not the local dev branch), `PAYLOAD_SECRET`, `AWS_ACCESS_KEY_ID`/`AWS_SECRET_ACCESS_KEY`/`AWS_ENDPOINT_URL_S3`/`AWS_REGION`/`S3_BUCKET` (production bucket credentials), `DEPLOY_HOOK_URL` (leave unset for the first deploy — set it after step 3), and `CRON_SECRET` (a random string of at least 16 characters, e.g. `openssl rand -base64 32`; see "Rebuilds"). For email, also `RESEND_API_KEY`, `EMAIL_FROM` and `EMAIL_FROM_NAME` (see "Forms and email"). Deploy, note the resulting production URL, and **immediately open `/admin` and create the first user** — until then, anyone who finds the URL can claim the admin account.
2. **`apps/web`**: New Vercel project, **Root Directory = `apps/web`**. Environment variables: `PAYLOAD_URL` set to `apps/cms`'s production URL from step 1, and `SITE_URL` set to the site's own domain (used by the sitemap). Both have to be available at build time, which is how Vercel provides them. Astro's static output (`output: 'static'`, the default — no SSR adapter) should deploy on Vercel's zero-config static/Astro detection. Deploy.
3. In the `apps/web` Vercel project, create a **Deploy Hook** (Settings → Git → Deploy Hooks). Copy its URL into `apps/cms`'s `DEPLOY_HOOK_URL` environment variable and redeploy `apps/cms`.

**Production migrations are automated.** `apps/cms`'s `build` script runs `payload migrate`, then `migrate:verify` (which fails the build if any committed migration still isn't recorded as applied), then `next build` — Vercel's build step applies any pending migrations before building, so a production deploy never depends on push mode (which is disabled anyway — see "Schema changes & migrations" above). Just make sure every schema change went through `migrate:create` locally and the resulting migration file is committed before deploying — a schema change made only via editing config, without generating its migration, won't apply in production.

## Security

**Per-project checklist** (the code can't do these for you):

- Create the first admin user right after the first CMS deploy. `/api/users/first-register` is open until one exists.
- Scope the CMS's production secrets to Vercel's Production environment, and give Preview its own Neon branch or turn previews off. `apps/cms`'s `build` runs `payload migrate`, so a preview build with the production `DATABASE_URL` would run a branch's migrations against production.
- Never run `pnpm test` against production. Tests write to whatever `DATABASE_URL` points at, and the e2e suite creates a user with a known password. `seedTestUser()` and the role tests refuse anything but a local database or a non-default Neon branch, and they rely on `NEON_BRANCH` to tell them apart.
- Set up email (see "Forms and email"). Without it, password resets and form notifications don't get sent, and Payload only logs them.
- Require the CI checks on `main` (see "Checks on every PR"). Without a ruleset they only warn.
- Consider a Vercel WAF rate limit on `/api/users/login`. Payload locks an account after 5 failed attempts but doesn't limit by IP. `/forms/*` is worth one too if a site's forms attract floods: the built-in limits stop the emails and repeat senders, but not a flood from many addresses.

**Roles** (`role` on `Users`, rules in `src/access/roles.ts`):

| | Admin | Editor | Contributor |
|---|---|---|---|
| Every page type, Home, list pages, Authors, FAQs, Testimonials, Forms: edit and save drafts | Yes | Yes | Yes |
| Every page type, Home, list pages, Authors, FAQs, Testimonials, Forms: publish or unpublish | Yes | Yes | No |
| Every page type, Authors, FAQs, Testimonials, Forms: delete | Yes | Yes | No |
| Forms: see or change who gets emailed | Yes | Yes | No |
| Submissions: read and delete | Yes | Yes | No |
| Categories: create, edit, delete | Yes | Yes | No (no drafts, so every save is live) |
| Header, Footer, Site Settings, Redirects | Yes | Yes | No (no drafts, so every save is live) |
| Media, Documents: upload | Yes | Yes | Yes |
| Media, Documents: edit or delete | Yes | Yes | No (it would change published pages) |
| Users: manage others, including roles | Yes | No | No |
| Own email and password | Yes | Yes | Yes |

- The first user is always an admin. New users default to Contributor unless an admin picks otherwise.
- Admins can't demote or delete themselves. That's what guarantees a site keeps at least one admin, so a sole admin who wants to leave has to promote a replacement first.
- Contributor edits to a published page are saved as a draft and the live page doesn't change until an editor or admin publishes. Nothing notifies editors that a draft is waiting. They can spot them in the list view, where the status reads "Draft (has published version)" or "Draft".
- A contributor's uploads are publicly reachable by URL as soon as they're uploaded, like all media, even before anything published uses them.
- New routable content types should use `createPageType()`, which applies both halves of the publish rule. Anything with drafts built by hand needs both halves of the publish rule: `canWriteContent` in `access` and `forceContributorDrafts` in `hooks.beforeOperation`. Access alone isn't enough, because a write outside draft mode changes the live document without touching `_status`. New collections without drafts should restrict writes with `isEditorOrAdmin`.
- Known rough edge: Payload's list view still shows contributors the bulk Publish and Unpublish buttons, and offers no way to hide them per role. The server refuses both, but the message is a generic "An unknown error has occurred."

**What's enforced, and what to change when a project needs more:**

- **Links**: any CMS field that ends up in an `href` uses `linkField()` or `urlField()` (see "Page types and links"), and `apps/web` renders it through `resolveLink()` or `safeHref()` (`src/lib/safeHref.ts`), because Astro's escaping doesn't stop a `javascript:` URL. Do both in every new block. The two allowlists are separate copies, so change them together. Section IDs and query strings on internal links are restricted to characters that can't break out of the URL. Note that Payload doesn't validate draft saves, so an unsafe URL can sit in a draft. Publishing refuses it, and `safeHref` drops it if one ever gets through.
- **Uploads**: raster images in Media and PDFs in Documents, 10 MB max (`collections/Media.ts`, `collections/Documents.ts`, `payload.config.ts`). Keeping them apart means a PDF can't be picked where an image belongs. SVG is left out on purpose. Images lose hidden details such as GPS location on upload; PDFs keep theirs. PDFs are public, and search engines can index them. Vercel's 4.5 MB request limit applies first on Vercel.
- **CMS cookies**: `Secure` in production, and only trusted origins can use them (`csrf` in `payload.config.ts`). The Vercel production, branch, and deployment URLs are trusted automatically. Anywhere else, or for an extra domain, set `SERVER_URL`. Production refuses to start with no trusted origin at all.
- **Forms**: `/forms/[id]` is the one public address that writes to the database. It accepts only the fields of a published form, with limits on length and repeat sending. The REST API refuses to create or edit submissions, even for admins. Visitors' answers are escaped in emails.
- **Web CSP**: `security.csp` in `apps/web/astro.config.mjs`. Images can only load from the site and the CMS, and forms and scripts can only send to those two, so add hosts there if a block embeds third-party images, video, or scripts. `PAYLOAD_URL` must be a real env var at build time for the CMS origin to be right (Vercel does this).
- **Other headers**: `apps/cms/next.config.ts` and `apps/web/vercel.json`. Both deny framing, so loosen `X-Frame-Options` and `frame-ancestors` if a site has to be embedded. Note HSTS is on: serve these domains over HTTPS only.
- **Turned off**: GraphQL and the `/_next/image` optimizer, because nothing uses them. To bring GraphQL back, remove `graphQL.disable` and restore its routes from `create-payload-app`.

**Keeping dependencies patched**: Dependabot opens weekly PRs, and `.github/workflows/audit.yml` fails on high or critical advisories in production dependencies, on a weekly schedule as well as on PRs. `overrides` in `pnpm-workspace.yaml` forces patched versions where a parent package pins a vulnerable one. Drop an entry once `pnpm why <pkg>` shows it's no longer needed.

Advisories accepted as of December 2026, all without a usable fix:

- `esbuild` 0.18 (moderate), via `drizzle-kit`. The advisory is about esbuild's dev server, which isn't used here.
- `css-what` 7 (moderate, three advisories), via Astro's `svgo`. The fix is `css-what` 8, which `svgo` 4.1 doesn't accept yet. `svgo` only optimizes the site's own SVG files at build time, and the CMS doesn't accept SVG uploads.
- `minimatch` 10 (moderate), via `eslint-config-next`. Lint tooling only.
- `deepmerge` 4.3.1 (low), via `payload`. No patched version exists.

**Using the template for a new site**: all of this comes along with "Use this template", but the dependency versions are frozen at whenever the new repo was created. Dependabot and the audit workflow take it from there. Check that they're enabled on the new repo.

## AI agents

- **`AGENTS.md`** at the root holds the working rules: local database only, how schema changes and migrations go, the Payload and Astro conventions that have caught us out, and the checks to run before a PR. Zed's agent reads it directly. Claude Code reads it through `CLAUDE.md`, which only imports it, so there's one copy to maintain. When a review keeps catching the same mistake, add the rule there, or better, a check in CI.
- **`apps/cms/AGENTS.md`** is written by `next dev` (it says to read Next's bundled docs). Leave it.
- **`.claude/skills/ponytail/`** is the [ponytail](https://github.com/DietrichGebert/ponytail) skill: prefer the smallest change that fully solves the task. Only the skill text is copied, not its plugin, which adds hooks and a usage log. It's MIT-licensed, with an "In this repository" section added at the end so it keeps this template's explanatory comments and extension points. Claude Code uses it on coding tasks; `/ponytail lite`, `ultra` or `off` changes the level for a session. To drop it from a site, delete the folder.
- The Neon skills in `.claude/skills/` come from `neondatabase/agent-skills`, tracked in `skills-lock.json`.

## Known gotchas (verbatim, so they don't get rediscovered)

- **Turbopack panics on `esbuild/lib/main.js` ("`@esbuild/aix-ppc64` could not be resolved")** after upgrading dependencies. An old `node_modules` can hold dangling symlinks to other platforms' optional packages. Delete every `node_modules` directory and run `pnpm install` again. Fresh installs (Vercel, CI) aren't affected.
- **CLI scaffolds land in the wrong place.** Both `create-payload-app` and `create-astro` have scaffolded with hyphenated package names (`apps-cms` instead of `cms`) and, once, wrote the directory itself as a root-level sibling instead of nested under `apps/`. Verify the actual output location and `package.json` `name` field after scaffolding; fix by hand if needed.
- **`pnpm dlx` + build scripts**: `ERR_PNPM_IGNORED_BUILDS` inside a `dlx` context can't be fixed with `pnpm approve-builds` (a known pnpm bug — `dlx` runs in an isolated store `approve-builds` can't reach). Use `pnpm dlx --allow-build <package> <command>` instead.
- **`payload migrate:create --force-accept-warning` does not generate an empty/no-op migration** — despite what at least one third-party guide claims. It generates the full real migration (all pending `CREATE TABLE`/`CREATE TYPE` statements) and just suppresses an interactive warning prompt. See "Adopting migrations on a database that already has the schema" above for the actual way to baseline an already-migrated database.
- **A dependency needed by only one workspace package can still fail to resolve** if pnpm decides it needs a separate "peerless" build for a package lacking the peer deps present elsewhere in the workspace, and that variant never gets materialized (dangling symlink, "Cannot find module"). If adding matching peer deps doesn't fix it, don't keep fighting pnpm's resolution — write the smaller amount of code yourself instead of pulling in a heavy dependency chain for one utility function (this is why `apps/web/src/lib/lexicalToHtml.ts` is a small hand-written Lexical-to-HTML walker instead of using `@payloadcms/richtext-lexical`'s official `convertLexicalToHTML` — that import pulled in a hard `react`/`react-dom`/`payload`/`@payloadcms/next` peer chain that never resolved correctly for a plain Astro app with no React anywhere in it).
- **`astro.config.mjs` can't use `import.meta.env`, and can't reliably import `vite` either.** Astro evaluates the config file before loading `.env` files (so `import.meta.env.X` is always undefined there), and Astro's config loader runs the file through its own isolated Vite module-runner where even directly importing `vite` (e.g. for its `loadEnv` helper) fails to resolve, despite being a real listed dependency. Plain `process.env.X` is the only thing that reliably works in `astro.config.mjs` — which is fine for values a real deploy sets as actual env vars (Vercel does), just not for local `.env`-file convenience.
