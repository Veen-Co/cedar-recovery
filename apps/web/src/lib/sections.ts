// How a page section looks around its block: background and spacing.
// Editors pick a background and a section ID
// (apps/cms/src/fields/sectionSettings.ts); spacing is decided here by block
// type, so every page keeps one rhythm.

export interface SectionSettings {
  surface?: string | null
  anchorId?: string | null
}

// Defined in styles/global.css. Each redefines the color tokens inside it, so
// text, borders and buttons in a dark section adapt on their own.
const surfaces: Record<string, string> = {
  default: 'surface-default',
  muted: 'surface-muted',
  dark: 'surface-dark',
  tint: 'surface-tint',
}

const DEFAULT_SPACING = 'py-16'
// Blocks that need more or less room than the rest, by slug.
const spacing: Record<string, string> = {
  callToAction: 'py-24',
}

export const surfaceClass = (surface?: string | null) =>
  surfaces[surface ?? 'default'] ?? surfaces.default

export const sectionClasses = (blockType: string, section?: SectionSettings | null) => [
  surfaceClass(section?.surface),
  spacing[blockType] ?? DEFAULT_SPACING,
]
