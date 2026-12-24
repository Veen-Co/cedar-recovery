import type {
  ArrayField,
  CollectionSlug,
  Field,
  GroupField,
  RelationshipFieldValidation,
  TextFieldSingleValidation,
  SelectFieldSingleValidation,
  Validate,
} from 'payload'
import {
  relationship as defaultRelationshipValidate,
  select as defaultSelectValidate,
} from 'payload/shared'

import { offeredOptions } from '../site'
import { normalizeAnchor, validateAnchor } from './sectionSettings'
import { validateUrl } from './urlField'

// Collections an internal link can point to. apps/web/src/lib/links.ts maps
// each one to its URL, so add a collection to both together.
export const linkableCollections = [
  'pages',
  'utility-pages',
  'posts',
  'projects',
  'documents',
] as const satisfies CollectionSlug[]

// Pages with a fixed URL rather than a document: the globals built with
// createPageGlobal. apps/web/src/lib/links.ts maps these too.
export const fixedPages = [
  { label: 'Home', value: 'home' },
  { label: 'Posts', value: 'posts' },
  { label: 'Projects', value: 'projects' },
] as const

// Button styles a link can choose. These match apps/web's Button variants, so
// add one in both places. Each option is a Postgres enum value: adding one
// needs a migration, removing one needs the rows using it changed first.
export const linkAppearances = [
  { label: 'Primary', value: 'primary' },
  { label: 'Secondary', value: 'secondary' },
] as const

export interface LinkFieldOptions {
  /** Field name. Default `link`. */
  name?: string
  /** Shown above the group in the admin. */
  label?: string
  /** Whether editors type the link text. Default `true`. `false` when something else is the text, like a card title. */
  withLabel?: boolean
  /** Offer the button style select. Default `false`. */
  appearance?: boolean
  /** A link must be filled in. Default `false`: an empty link renders nothing. */
  required?: boolean
  admin?: GroupField['admin']
}

type LinkSiblings = {
  type?: 'reference' | 'fixed' | 'custom' | null
  reference?: unknown
  fixedPage?: string | null
  url?: string | null
  label?: string | null
}

// A link saved without a type is a reference, the default.
const typeOf = (link: LinkSiblings | undefined) => link?.type ?? 'reference'

const hasTarget = (link: LinkSiblings | undefined) =>
  Boolean({ reference: link?.reference, fixed: link?.fixedPage, custom: link?.url }[typeOf(link)])

// The section ID and query are appended to the URL, so neither may contain
// anything that could break out of it.
const validateQuery: Validate<string> = (value) =>
  !value || !/[#\s]/.test(value) ? true : 'Leave out spaces and #. Put a section in Section ID.'

export function linkField({
  name = 'link',
  label,
  withLabel = true,
  appearance = false,
  required = false,
  admin,
}: LinkFieldOptions = {}): GroupField {
  // Empty is allowed unless `required`, but half a link isn't: a target with
  // no text, or text with nowhere to go.
  const checkTarget: Validate = (_value, { siblingData }) => {
    const link = siblingData as LinkSiblings
    if (hasTarget(link)) return true
    if (required) return 'Choose where this link goes.'
    if (withLabel && link?.label) return 'Choose where this link goes, or clear the label.'
    return true
  }

  const validateReference: RelationshipFieldValidation = async (value, args) => {
    const target = checkTarget(value, args)
    return target === true ? defaultRelationshipValidate(value, args) : target
  }

  const validateFixedPage: SelectFieldSingleValidation = (value, args) => {
    const target = checkTarget(value, args)
    return target === true ? defaultSelectValidate(value, args) : target
  }

  const validateCustomUrl: TextFieldSingleValidation = (value, args) => {
    const target = checkTarget(value, args)
    if (target !== true) return target
    return (args.siblingData as LinkSiblings)?.type === 'custom' ? validateUrl(value, args) : true
  }

  const checkLabel: Validate<string> = (value, { siblingData }) =>
    value || !hasTarget(siblingData as LinkSiblings) ? true : 'Add the link text.'

  const fields: Field[] = [
    {
      type: 'row',
      fields: [
        {
          name: 'type',
          type: 'radio',
          defaultValue: 'reference',
          // One Postgres enum for every link. Named per field, they'd pass the
          // 63-character limit inside nested blocks.
          enumName: 'enum_link_type',
          options: [
            { label: 'Page or PDF', value: 'reference' },
            { label: 'Home or list page', value: 'fixed' },
            { label: 'Custom URL', value: 'custom' },
          ],
          admin: { layout: 'horizontal', width: '50%' },
        },
        {
          name: 'newTab',
          type: 'checkbox',
          label: 'Open in new tab',
          admin: { width: '50%', style: { alignSelf: 'flex-end' } },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'reference',
          type: 'relationship',
          label: 'Page or PDF',
          relationTo: [...linkableCollections],
          // Only published targets: a draft has no live URL yet. PDFs have no
          // drafts.
          filterOptions: ({ relationTo }) =>
            relationTo === 'documents' ? true : { _status: { equals: 'published' } },
          // Payload's own check runs too: it enforces filterOptions and that
          // the document exists.
          validate: validateReference,
          admin: {
            condition: (_, siblingData) => typeOf(siblingData) === 'reference',
            width: withLabel ? '50%' : '100%',
          },
        },
        {
          name: 'fixedPage',
          type: 'select',
          label: 'Page',
          options: [...fixedPages],
          filterOptions: offeredOptions,
          enumName: 'enum_link_fixed_page',
          validate: validateFixedPage,
          admin: {
            condition: (_, siblingData) => typeOf(siblingData) === 'fixed',
            width: withLabel ? '50%' : '100%',
          },
        },
        {
          name: 'url',
          type: 'text',
          label: 'URL',
          validate: validateCustomUrl,
          admin: {
            condition: (_, siblingData) => siblingData?.type === 'custom',
            description: 'A path like /about, or a full https://, mailto: or tel: link.',
            width: withLabel ? '50%' : '100%',
          },
        },
        ...(withLabel
          ? [
              {
                name: 'label',
                type: 'text',
                label: 'Link text',
                validate: checkLabel,
                admin: { width: '50%' },
              } satisfies Field,
            ]
          : []),
      ],
    },
    {
      type: 'row',
      admin: { condition: (_, siblingData) => siblingData?.type !== 'custom' },
      fields: [
        {
          name: 'hash',
          type: 'text',
          label: 'Section ID',
          hooks: { beforeValidate: [normalizeAnchor] },
          validate: validateAnchor,
          admin: {
            description: "Jump to a section: the Section ID in that section's settings.",
            width: '50%',
          },
        },
        {
          name: 'query',
          type: 'text',
          label: 'Query string',
          validate: validateQuery,
          admin: { description: 'Without the ?, e.g. utm_source=nav.', width: '50%' },
        },
      ],
    },
  ]

  if (appearance) {
    fields.push({
      name: 'appearance',
      type: 'select',
      label: 'Style',
      defaultValue: 'primary',
      options: [...linkAppearances],
      enumName: 'enum_link_appearance',
    })
  }

  return {
    name,
    type: 'group',
    ...(label ? { label } : {}),
    admin: { hideGutter: true, ...admin },
    fields,
  }
}

export interface LinkGroupOptions extends Omit<LinkFieldOptions, 'name' | 'label' | 'required'> {
  /** Field name. Default `links`. */
  name?: string
  /** Shown above the list in the admin. */
  label?: string
  maxRows?: number
}

/** A list of links, e.g. a row of buttons or a navigation menu. Every row must be a whole link. */
export function linkGroup({
  name = 'links',
  label,
  maxRows,
  ...link
}: LinkGroupOptions = {}): ArrayField {
  return {
    name,
    type: 'array',
    ...(label ? { label } : {}),
    ...(maxRows ? { maxRows } : {}),
    admin: { initCollapsed: true },
    fields: [linkField({ ...link, required: true, admin: { hideGutter: true } })],
  }
}
