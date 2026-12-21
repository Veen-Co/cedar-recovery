import { createServerFeature } from '@payloadcms/richtext-lexical'

export type AccentFeatureProps = {
  /**
   * Where the Accent button works. `headings` (the default) keeps color off
   * body text, where accent colors rarely have enough contrast. `anywhere` is
   * for fields that are themselves a headline.
   */
  allowIn?: 'headings' | 'anywhere'
}

/** A toolbar toggle that marks text as accented. The site picks the color. */
export const AccentFeature = createServerFeature<
  AccentFeatureProps,
  AccentFeatureProps,
  AccentFeatureProps
>({
  key: 'accent',
  feature: ({ props }) => ({
    ClientFeature: '/fields/accent/feature.client#AccentFeatureClient',
    clientFeatureProps: { allowIn: props?.allowIn ?? 'headings' },
  }),
})
