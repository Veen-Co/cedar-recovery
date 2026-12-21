import {
  BlockquoteFeature,
  BoldFeature,
  FixedToolbarFeature,
  HeadingFeature,
  HorizontalRuleFeature,
  InlineToolbarFeature,
  ItalicFeature,
  LinkFeature,
  OrderedListFeature,
  ParagraphFeature,
  UnorderedListFeature,
  UploadFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'

import { AccentFeature } from './accent/feature.server'
import { linkableCollections } from './link'

// Every feature here is one apps/web renders (src/lib/lexicalToHtml.ts). It's
// an explicit list rather than Payload's defaults, because those offer things
// the site would silently drop. Add a feature and its rendering together.
//
// - Headings are h2–h4, so h1 stays exclusive to a document's Hero.
// - No underline: on the web it reads as a link.
// - Internal links only point where linkField can, since apps/web only knows
//   those collections' URLs.
const bodyFeatures = () => [
  ParagraphFeature(),
  HeadingFeature({ enabledHeadingSizes: ['h2', 'h3', 'h4'] }),
  BoldFeature(),
  ItalicFeature(),
  LinkFeature({ enabledCollections: [...linkableCollections] }),
  BlockquoteFeature(),
  UnorderedListFeature(),
  OrderedListFeature(),
  AccentFeature(),
  FixedToolbarFeature(),
  InlineToolbarFeature(),
]

/** Body copy. Also the config's default, for a richText field that doesn't name an editor. */
export const bodyEditor = () => lexicalEditor({ features: bodyFeatures() })

/** Long-form posts: body copy plus images and dividers between paragraphs. */
export const postEditor = () =>
  lexicalEditor({
    features: [
      ...bodyFeatures(),
      UploadFeature({ collections: { media: { fields: [{ name: 'caption', type: 'text' }] } } }),
      HorizontalRuleFeature(),
    ],
  })
