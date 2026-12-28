import { withCellWidth } from '../../fields/cellWidth'
import { withSiteBlocks } from '../registry'
import { siteCellBlocks } from '../site'
import { Card } from './Card'
import { Image } from './Image'
import { RichText } from './RichText'

// What a Content Layout column can be: the shared cell blocks, then the
// site's own (blocks/site/). Each gets a width setting.
export const cellBlocks = withSiteBlocks('cell', [RichText, Image, Card], siteCellBlocks).map(
  withCellWidth,
)
