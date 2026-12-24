'use client'
import { Pill, SectionTitle, useRowLabel } from '@payloadcms/ui'
import React from 'react'

import { type Data, excerpt, type Nested, nestedSummary } from './excerpt'

const number = (rowNumber?: number) => String((rowNumber ?? 0) + 1).padStart(2, '0')

type Props = {
  /** Field paths to label the row with, in order of preference; defaults to a best guess (see excerpt.ts) */
  fields?: string[]
  /** Shown when the row has no text yet, e.g. "Section" */
  singular?: string
}

/** Array rows: "01 · Discover" */
export const RowLabel: React.FC<Props> = ({ fields, singular }) => {
  const { data, rowNumber } = useRowLabel<Data>()
  const text = excerpt(data, fields)
  return (
    <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: '0.5rem' }}>
      <span style={{ opacity: 0.5, fontVariantNumeric: 'tabular-nums' }}>{number(rowNumber)}</span>
      {text ? (
        <span>{text}</span>
      ) : (
        <span style={{ opacity: 0.5 }}>{singular ? `${singular} (empty)` : '(empty)'}</span>
      )}
    </span>
  )
}

/**
 * Block rows: keeps Payload's number and block-type pill, then the block's name when an editor has
 * set one (still editable inline), otherwise its heading/title, otherwise a summary of its nested
 * blocks (the Content block's columns).
 */
export const BlockRowLabel: React.FC<
  Props & { blockLabel?: string; nested?: Nested; showBlockName?: boolean }
> = ({ blockLabel, fields, nested, showBlockName = true }) => {
  const { data, path, rowNumber } = useRowLabel<Data>()
  const name = typeof data?.blockName === 'string' ? data.blockName.trim() : ''
  const text = excerpt(data, fields)
  // No heading of its own: describe what's inside, still muted so it doesn't read as a title.
  const summary = text ? '' : nestedSummary(data, nested)
  return (
    <>
      <span className="blocks-field__block-number">{number(rowNumber)}</span>
      <Pill className="blocks-field__block-pill" pillStyle="white" size="small">
        {blockLabel}
      </Pill>
      {showBlockName && name ? (
        <SectionTitle path={`${path}.blockName`} readOnly={false} />
      ) : (
        <span style={{ opacity: text ? 0.8 : 0.5 }}>{text || summary || '(empty)'}</span>
      )}
    </>
  )
}
