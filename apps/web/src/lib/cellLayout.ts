// How much of the row each Content Layout cell takes, in 24ths. Fixed widths
// match `cellWidths` in apps/cms/src/fields/cellWidth.ts; "equal" cells
// share what's left. Whole 24ths keep the stylesheet in ContentLayout.astro
// finite, so the last equal cell takes any remainder.
const ROW = 24

const fixed: Record<string, number> = {
  '1/4': 6,
  '1/3': 8,
  '5/12': 10,
  '1/2': 12,
  '2/3': 16,
  '3/4': 18,
}

export function cellSpans(widths: (string | null | undefined)[]): number[] {
  const spans = widths.map((width) => (width ? fixed[width] : undefined))
  const used = spans.reduce<number>((sum, span) => sum + (span ?? 0), 0)
  const equal = spans.filter((span) => span === undefined).length
  if (equal === 0) return spans as number[]

  // The CMS refuses rows that don't fit, but an older or hand-made row still
  // renders: equal cells get at least 1/24 each.
  const share = Math.max(1, Math.floor(Math.max(0, ROW - used) / equal))
  const remainder = Math.max(0, ROW - used - share * equal)
  let seen = 0
  return spans.map((span) => {
    if (span !== undefined) return span
    seen += 1
    return seen === equal ? share + remainder : share
  })
}
