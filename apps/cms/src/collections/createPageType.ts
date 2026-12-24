import {
  MetaDescriptionField,
  MetaImageField,
  MetaTitleField,
  OverviewField,
  PreviewField,
} from '@payloadcms/plugin-seo/fields'
import type { Block, CollectionConfig, Field, Tab } from 'payload'
import { slugField } from 'payload'

import { pageBlocks } from '../blocks/pageBlocks'
import { heroFields } from '../fields/heroFields'
import { searchFields } from '../fields/searchFields'
import { offeredBlocks } from '../site'
import { publishing } from './publishing'
import { rootCollections, validateRootSlug } from './routes'

// Every routable content type is built here, so they all get the same publish
// rules, rebuild hooks and SEO without each collection repeating them:
//
// - Drafts, who can publish, and site rebuilds (publishing.ts).
// - Tabs: Hero (title, slug, hero), Content, any extra tabs, then SEO.

export const seoTab: Tab = {
  label: 'SEO',
  fields: [
    {
      // Same shape the SEO plugin builds, so the schema matches. The plugin
      // still provides the Generate buttons: it detects these fields.
      name: 'meta',
      type: 'group',
      label: 'SEO',
      fields: [
        OverviewField({}),
        MetaTitleField({ hasGenerateFn: true }),
        MetaDescriptionField({ hasGenerateFn: true }),
        MetaImageField({ hasGenerateFn: true, relationTo: 'media' }),
        PreviewField({ hasGenerateFn: false }),
        ...searchFields(),
      ],
    },
  ],
}

export interface PageTabsOptions {
  /** Fields at the top of the first tab, e.g. title and slug. */
  identity?: Field[]
  /** The hero group. Default `true`. With `false`, the first tab is "Page". */
  hero?: boolean
  /** The `layout` blocks field on the Content tab. Default: pageBlocks. `false` for none. */
  layout?: Block[] | false
  /** Fields on the Content tab, before `layout`. */
  contentFields?: Field[]
  /** Tabs after Content. */
  tabs?: Tab[]
}

/**
 * The tabs every page-like document shares: Hero (or Page), Content, then any
 * extras. Collections get them through createPageType, and pages there's only
 * one of, like the home page, through createPageGlobal.
 */
export function pageTabs({
  identity = [],
  hero = true,
  layout = pageBlocks,
  contentFields = [],
  tabs = [],
}: PageTabsOptions): Tab[] {
  const content: Field[] = [
    ...contentFields,
    ...(layout
      ? [
          {
            name: 'layout',
            type: 'blocks',
            blocks: layout,
            filterOptions: offeredBlocks(layout),
          } satisfies Field,
        ]
      : []),
  ]
  const first: Field[] = [
    ...identity,
    ...(hero ? [{ name: 'hero', type: 'group', fields: heroFields } satisfies Field] : []),
  ]
  return [
    ...(first.length > 0 ? [{ label: hero ? 'Hero' : 'Page', fields: first }] : []),
    ...(content.length > 0 ? [{ label: 'Content', fields: content }] : []),
    ...tabs,
  ]
}

export interface PageTypeOptions extends Omit<PageTabsOptions, 'identity'> {
  slug: string
  labels?: CollectionConfig['labels']
  admin?: Partial<NonNullable<CollectionConfig['admin']>>
  /** Fields for the admin's sidebar. Each needs `admin.position: 'sidebar'`. */
  sidebar?: Field[]
  /** Whether the database refuses a slug used twice. Default `true`. */
  uniqueSlug?: boolean
}

export function createPageType({
  slug,
  labels,
  admin,
  sidebar = [],
  uniqueSlug = true,
  ...tabOptions
}: PageTypeOptions): CollectionConfig {
  // Pages at the site root share one URL space, and the slug says why a clash
  // was refused.
  const root = (rootCollections as readonly string[]).includes(slug)
  const slugRow = slugField({
    useAsSlug: 'title',
    disableUnique: !uniqueSlug,
    overrides: (row) => {
      if (!root) return row
      return {
        ...row,
        fields: row.fields.map((field) =>
          'name' in field && field.name === 'slug' && field.type === 'text'
            ? ({
                ...field,
                validate: validateRootSlug(slug as (typeof rootCollections)[number]),
              } as Field)
            : field,
        ),
      }
    },
  })

  return {
    slug,
    ...(labels ? { labels } : {}),
    admin: {
      useAsTitle: 'title',
      defaultColumns: ['title', '_status'],
      ...admin,
    },
    ...publishing,
    // What a link or relationship to this type loads: enough to build its URL
    // and show its name, not its whole layout.
    defaultPopulate: {
      title: true,
      slug: true,
    },
    fields: [
      {
        type: 'tabs',
        tabs: [
          ...pageTabs({
            ...tabOptions,
            identity: [{ name: 'title', type: 'text', required: true }, slugRow],
          }),
          seoTab,
        ],
      },
      // The admin only moves top-level fields to the sidebar.
      ...sidebar,
    ],
  }
}
