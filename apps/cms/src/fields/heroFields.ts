import type { Condition, Field, UploadFieldValidation } from 'payload'
import { upload as defaultUploadValidate } from 'payload/shared'

import { headlineEditor, headlineHelp } from './headlineEditor'
import { linkField } from './link'
import { surfaces } from './sectionSettings'

// Used as a dedicated "Hero" tab on every page type and page global, so each
// has exactly one hero, always at the top, and never stacked mid-page.
//
// Editors pick a layout first and only see the fields it uses. Values in
// hidden fields are kept, so switching layouts back and forth loses nothing:
// the site ignores what the layout doesn't show
// (apps/web/src/components/blocks/Hero.astro draws each one).
export const heroVariants = [
  { label: 'Text only', value: 'textOnly' },
  { label: 'Text beside an image', value: 'split' },
  { label: 'Text over a photo', value: 'photo' },
  { label: 'None (no visible heading)', value: 'none' },
] as const

type HeroVariant = (typeof heroVariants)[number]['value']

const variantOf = (siblings: { variant?: HeroVariant | null } | undefined): HeroVariant =>
  siblings?.variant ?? 'textOnly'

const showFor =
  (...variants: HeroVariant[]): Condition =>
  (_, siblings) =>
    variants.includes(variantOf(siblings))

const visible = showFor('textOnly', 'split', 'photo')

const validateImage: UploadFieldValidation = async (value, args) => {
  // Payload's own check first: a custom validate replaces it.
  const base = await defaultUploadValidate(value, args)
  if (base !== true) return base
  // The field is hidden, and so not validated, for layouts without an image.
  return value ? true : 'This layout needs an image. Add one, or choose Text only.'
}

export const heroFields: Field[] = [
  {
    type: 'row',
    fields: [
      {
        name: 'variant',
        type: 'select',
        label: 'Layout',
        defaultValue: 'textOnly',
        options: [...heroVariants],
        // One Postgres enum for every hero, so a new layout is one change.
        enumName: 'enum_hero_layout',
        admin: { width: '50%', isClearable: false },
      },
      {
        name: 'surface',
        type: 'select',
        label: 'Background',
        defaultValue: 'default',
        options: [...surfaces],
        // Shared with section settings (sectionSettings.ts).
        enumName: 'enum_section_surface',
        admin: { width: '50%', isClearable: false, condition: showFor('textOnly', 'split') },
      },
    ],
  },
  { name: 'eyebrow', type: 'text', admin: { condition: visible } },
  {
    // Optional: without it, the site shows the document's title.
    name: 'heading',
    type: 'richText',
    editor: headlineEditor(),
    admin: { condition: visible, description: `Leave empty to use the title. ${headlineHelp}` },
  },
  { name: 'subheading', type: 'textarea', admin: { condition: visible } },
  {
    name: 'image',
    type: 'upload',
    relationTo: 'media',
    validate: validateImage,
    admin: { condition: showFor('split', 'photo') },
  },
  linkField({
    name: 'cta',
    label: 'Button',
    appearance: true,
    admin: { condition: visible },
  }),
]
