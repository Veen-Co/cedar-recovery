// The blocks every page type's Content tab offers (createPageType's `layout`,
// and Home). Hero is deliberately not here — it's a dedicated tab (see
// fields/heroFields.ts), so there's always exactly one and it can't end up
// stacked mid-page.
//
// Each one, a site's own included, gets a background and section ID
// (fields/sectionSettings.ts). apps/web draws the <section> around it.
//
// Shared blocks are listed here. A site adds its own in blocks/site/ instead,
// so template updates to this file still merge cleanly. Each block needs a
// matching Astro component (apps/web/src/components/blocks/).
import { withSectionSettings } from '../fields/sectionSettings'
import { CallToAction } from './CallToAction'
import { CardGrid } from './CardGrid'
import { CollectionList } from './CollectionList'
import { ContentLayout } from './ContentLayout'
import { FAQ } from './FAQ'
import { Form } from './Form'
import { withSiteBlocks } from './registry'
import { sitePageBlocks } from './site'
import { Steps } from './Steps'
import { Testimonials } from './Testimonials'

export const pageBlocks = withSiteBlocks(
  'page',
  [ContentLayout, CardGrid, CollectionList, Steps, Testimonials, FAQ, CallToAction, Form],
  sitePageBlocks,
).map(withSectionSettings)
