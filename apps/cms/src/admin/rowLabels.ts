import type { Block, Config, Field, Plugin } from 'payload'
import { toWords } from 'payload'

/**
 * Admin standard: every array row and block row is labelled by its content, not "Section 01".
 *
 *   01 · Discover                                     (array row)
 *   03 [Content] Fresh Thinking for Familiar Chall…    (block row)
 *
 * Applied to every collection and global (including plugin-added ones) unless the field already has
 * its own label component. Per field/block, `custom.rowLabel` can:
 *   - name the fields to label with, in order:  custom: { rowLabel: ['name'] }
 *   - opt out and keep Payload's default:       custom: { rowLabel: false }
 */
const ROW_LABEL = '/admin/RowLabel#RowLabel'
const BLOCK_ROW_LABEL = '/admin/RowLabel#BlockRowLabel'

type RowLabelOption = string[] | false | undefined

const plural = (labels: { plural?: unknown } | undefined, fallback: string) =>
  typeof labels?.plural === 'string' ? labels.plural : toWords(fallback)

/**
 * A block holding its own blocks (the Content block's columns) labels an untitled row from
 * them: "2 columns · Rich text: Helping CFOs and Their Teams…" instead of "(empty)".
 */
function nestedBlocks(block: Block) {
  const field = block.fields.find((f) => f.type === 'blocks')
  if (field?.type !== 'blocks') return undefined
  const names = plural(field.labels, field.name)
  return {
    name: field.name,
    singular:
      typeof field.labels?.singular === 'string' ? field.labels.singular : names.replace(/s$/, ''),
    plural: names,
    labels: Object.fromEntries(
      field.blocks.map((child) => [child.slug, singular(child.labels, child.slug)]),
    ),
  }
}

const singular = (labels: { singular?: unknown } | undefined, fallback: string) =>
  typeof labels?.singular === 'string' ? labels.singular : toWords(fallback)

function labelBlock(block: Block) {
  const option = block.custom?.rowLabel as RowLabelOption
  if (option !== false && !block.admin?.components?.Label) {
    block.admin = {
      ...block.admin,
      components: {
        ...block.admin?.components,
        Label: {
          path: BLOCK_ROW_LABEL,
          clientProps: {
            blockLabel: singular(block.labels, block.slug),
            fields: option || undefined,
            nested: nestedBlocks(block),
            showBlockName: !block.admin?.disableBlockName,
          },
        },
      },
    }
  }
  labelFields(block.fields)
}

function labelFields(fields: Field[]) {
  for (const field of fields) {
    if (field.type === 'array') {
      const option = field.custom?.rowLabel as RowLabelOption
      if (option !== false && !field.admin?.components?.RowLabel) {
        field.admin = {
          ...field.admin,
          components: {
            ...field.admin?.components,
            RowLabel: {
              path: ROW_LABEL,
              clientProps: {
                fields: option || undefined,
                singular: singular(field.labels, field.name),
              },
            },
          },
        }
      }
    }
    if (field.type === 'blocks') field.blocks.forEach(labelBlock)
    if (field.type === 'tabs') field.tabs.forEach((tab) => labelFields(tab.fields))
    if ('fields' in field && Array.isArray(field.fields)) labelFields(field.fields)
  }
}

/** List it last in `plugins`, so fields added by other plugins are covered too. */
export const rowLabels = (): Plugin => (config: Config) => {
  config.collections?.forEach((c) => labelFields(c.fields))
  config.globals?.forEach((g) => labelFields(g.fields))
  config.blocks?.forEach(labelBlock)
  return config
}
