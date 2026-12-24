# Working in this repository

Rules for AI agents and people alike. Zed's agent reads this file, and Claude Code reads it through `CLAUDE.md`. [README.md](README.md) covers setup; [SETUP.md](SETUP.md) is the full reference and explains why things are the way they are. Read the relevant SETUP.md section before changing something it covers.

This is a **template**: each site is a separate repository made from it. Changes here should suit every future site, and must not break the ones that exist.

## Databases: local only

- Development, migrations, tests and seed scripts run against the local Postgres from `docker-compose.yml` (`pnpm db:up`, port 5434). Never against Neon or any hosted database.
- Check `DATABASE_URL` before running anything that writes. If `apps/cms/.env.local` points anywhere but `127.0.0.1:5434`, override it in the shell for that command instead.
- Don't read, print or copy the values in any `.env*` file. Only `.env.example` is safe to show.

## Schema changes

- Migrations only (`push: false`). After changing a collection, global, block or field, run `pnpm migrate:create` from `apps/cms` directly, not through `pnpm dev`: it may ask whether a column is new or renamed, and needs a real terminal.
- Read the generated SQL before running it. A renamed field must come out as `RENAME COLUMN`, not a drop and an add, or its data is lost. Hand-edit `up` (and `down`) when needed.
- Never edit, remove or combine migrations that have been merged; add a new one.
- Commit what `pnpm generate:types` and `pnpm generate:importmap` produce. CI fails when they're stale or when a schema change has no migration.

## Payload conventions

- New routable content types use `createPageType()` (`apps/cms/src/collections/createPageType.ts`). It applies both halves of the publish rule (`canWriteContent` and `forceContributorDrafts`), the rebuild hooks and the SEO tab. A page there's only one of, like a list page, uses `createPageGlobal()`.
- A page's URL is its `path`, worked out from its parents on read. Never build one from `slug`: on the site, use `pathFor()`.
- Every editor-set link uses `linkField()` or `linkGroup()`. A plain `urlField()` is only for links that are always external.
- After changing `imageSizes` in `Media.ts`, create a migration and run `pnpm media:sizes` locally. Images already uploaded don't get a new size on their own.
- A custom `validate` replaces Payload's built-in check, including `required`, `minRows` and `maxRows`. Call the matching validator from `payload/shared` first and return its error, as `urlField.ts` and `cellWidth.ts` do. The ones for blocks and relationships are async, so await them.
- Payload doesn't validate draft saves, only publishes. Don't rely on validation to keep bad values out of drafts.
- Postgres refuses names over 63 characters. A select used inside many blocks takes a shared `enumName` (see `link.ts`), and every field sharing one must have the same options.
- `filterOptions` on a relationship to several collections must return a filter that matches nothing, not `false`: Payload doesn't enforce `false` on save there. See `CollectionList.ts`.
- Submissions are created only by `app/forms/[id]/route.ts`, which checks them first. Don't open `create` on `form-submissions`, and never take an email's recipient from what a visitor sent.
- Tests and local work never send real email: leave `RESEND_API_KEY` unset.

## Blocks

- Shared blocks stay few. A site adds its own in `apps/cms/src/blocks/site/` and `apps/web/src/components/blocks/site/`, with a site-prefixed slug.
- A new shared block also goes in `apps/cms/src/lib/sampleContent.ts`. A test fails until it does.
- Change shared blocks additively: new optional fields, new select options at the end. Renaming or removing a slug, field or option is a breaking change for every site.
- Every page block opens with `sectionHeaderField()`, and cards and carousels use the shared `Card` and `Carousel` components.
- Page blocks render inside a `<section>` that `PageBlockRenderer.astro` draws. They don't set their own background, ID or vertical spacing.
- Use the color tokens (`text-muted`, `border-border`, `bg-primary`...), never fixed colors, so a block works on every background.
- Headings that editors can accent use `headlineEditor()` in the CMS and `headlineToHtml()` on the site.

## The Astro site

- Render CMS images with `MediaImage.astro`, not an `<img>`, and pass `sizes` when the image isn't full width.
- Every CMS value that ends up in an `href` goes through `resolveLink()` or `safeHref()`. Astro's escaping doesn't stop a `javascript:` URL.
- An editor feature and its rendering go together: `apps/cms/src/fields/bodyEditor.ts` and `apps/web/src/lib/lexicalToHtml.ts`. Otherwise the site silently drops what editors add.
- No inline `style` attributes or inline scripts: the site's Content Security Policy blocks them. Use classes, a component's `<style>` block, or a bundled script.
- `astro.config.mjs` can only read real environment variables (`process.env`), not `.env` files.

## Comments

The longer comments in this codebase are deliberate: they're how child sites learn why the code is shaped the way it is. Keep them accurate when you change the code they describe, and add one where a reader would otherwise have to rediscover a reason. Comments say why, not what.

## Dependencies

- Payload packages are pinned to one exact version and move together.
- TypeScript stays below 7 until typescript-eslint and `astro check` support it (see `.github/dependabot.yml`).
- Don't add a dependency for something a few lines can do, or something already installed does.

## Before opening a pull request

Run these, all against the local database:

```bash
pnpm format:check
pnpm --filter cms lint
cd apps/cms && pnpm exec tsc --noEmit && cd ../..
pnpm --filter web check
pnpm --filter web test
cd apps/cms
pnpm migrate && pnpm migrate:verify
pnpm migrate:create drift_check --skip-empty < /dev/null   # must create nothing
pnpm generate:types && pnpm generate:importmap            # must change nothing
pnpm test:int
```

Then check the change itself: build the site, or open the admin, and look at what you changed. Say what you verified and what you couldn't.

## Git

Work on a branch from an up-to-date `main`, one pull request per change. Don't force-push or rewrite pushed history; merge `main` in to resolve conflicts.
