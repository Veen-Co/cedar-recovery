import {
  FixedToolbarFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'

import { AccentFeature } from './accent/feature.server'

// For headings: each paragraph is a line, and Accent is the only formatting.
// The size and tag come from the design, so editors can't change them here.
// ParagraphFeature is left out on purpose: paragraphs are built in, and it
// only adds a block-type menu with a single choice.
export const headlineEditor = () =>
  lexicalEditor({
    features: [
      AccentFeature({ allowIn: 'anywhere' }),
      FixedToolbarFeature(),
      InlineToolbarFeature(),
    ],
  })

export const headlineHelp =
  'Each line is a line of the heading. Select words and click the colored A to accent them.'
