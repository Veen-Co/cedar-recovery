const base = { format: '' as const, indent: 0, version: 1, direction: null }

/** A heading field's value: one line per string. `*word*` marks an accent. */
export const headline = (...lines: string[]) => ({
  root: {
    ...base,
    type: 'root',
    children: lines.map((line) => ({
      ...base,
      type: 'paragraph',
      textFormat: 0,
      children: line
        .split(/(\*[^*]+\*)/)
        .filter(Boolean)
        .map((part) => ({
          type: 'text',
          text: part.replace(/^\*|\*$/g, ''),
          ...(part.startsWith('*') ? { $: { accent: 'on' } } : {}),
          format: 0,
          mode: 'normal',
          style: '',
          detail: 0,
          version: 1,
        })),
    })),
  },
})
