/**
 * Fields tried for a row's label: title-like fields first (on the row, then one level into its groups,
 * e.g. `link.label`), then descriptive ones, then the first line of any rich text.
 */
const TITLES = ['title', 'heading', 'headline', 'name', 'label', 'question', 'quote', 'text']
const DESCRIPTIONS = ['eyebrow', 'caption', 'description']
const MAX = 50

export type Data = Record<string, unknown> | undefined

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v)

const get = (data: Data, path: string): unknown =>
  path.split('.').reduce<unknown>((acc, key) => (isObject(acc) ? acc[key] : undefined), data)

/**
 * The opening words of a Lexical rich text value, across lines, so a two-line headline reads
 * in full ("Big Decisions Deserve Better Information"). Stops once there's enough for a label.
 */
function richTextExcerpt(value: unknown): string {
  if (!isObject(value) || !isObject(value.root)) return ''
  const words: string[] = []
  let length = 0
  const walk = (node: unknown) => {
    if (!isObject(node) || length > MAX) return
    if (node.type === 'text' && typeof node.text === 'string' && node.text.trim()) {
      words.push(node.text.trim())
      length += node.text.length + 1
    }
    for (const child of (node.children as unknown[]) ?? []) walk(child)
  }
  walk(value.root)
  return words.join(' ')
}

const asText = (v: unknown) =>
  typeof v === 'string' ? v.trim() : typeof v === 'number' ? String(v) : richTextExcerpt(v).trim()

/** A row's label text: named fields if given, else the first likely title field or rich text line */
export function excerpt(data: Data, fields?: string[]): string {
  if (!data) return ''
  let found = ''
  if (fields?.length) {
    found = fields.map((f) => asText(get(data, f))).find(Boolean) ?? ''
  } else {
    // The row's own fields first, then its rich text, then fields one level into its groups,
    // so a column's text wins over its button label (link.label).
    const groups = Object.values(data).filter(isObject)
    const own = (keys: string[]) => keys.map((k) => asText(data[k])).find(Boolean)
    const inGroups = (keys: string[]) =>
      groups.flatMap((g) => keys.map((k) => asText(g[k]))).find(Boolean)
    found =
      own(TITLES) ||
      own(DESCRIPTIONS) ||
      Object.values(data).map(richTextExcerpt).find(Boolean) ||
      inGroups(TITLES) ||
      inGroups(DESCRIPTIONS) ||
      ''
  }
  found = found.replace(/\s+/g, ' ')
  return found.length > MAX ? `${found.slice(0, MAX).trimEnd()}…` : found
}

export type Nested = {
  /** The block's own blocks field, e.g. the Content block's `cells` */
  name: string
  singular: string
  plural: string
  /** Block type slug → label, e.g. `richTextCell` → "Rich text" */
  labels: Record<string, string>
}

/** "2 columns · Rich text: Helping CFOs…" from a block's nested blocks; empty when it has none */
export function nestedSummary(data: Data, nested?: Nested): string {
  const rows = nested && data?.[nested.name]
  if (!nested || !Array.isArray(rows) || rows.length === 0) return ''
  // The first nested block with text, so a leading image doesn't hide the copy beside it.
  const first = ((rows as Data[]).find((row) => excerpt(row)) ?? rows[0]) as Data
  const type = typeof first?.blockType === 'string' ? first.blockType : ''
  const label = nested.labels[type] ?? type
  const text = excerpt(first)
  const count = `${rows.length} ${(rows.length === 1 ? nested.singular : nested.plural).toLowerCase()}`
  return [count, [label, text].filter(Boolean).join(': ')].filter(Boolean).join(' · ')
}
