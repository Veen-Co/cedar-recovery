'use client'

import {
  createClientFeature,
  toolbarFormatGroupWithItems,
} from '@payloadcms/richtext-lexical/client'
import {
  $getNodeByKey,
  $getState,
  $isRangeSelection,
  $isTextNode,
  $setState,
  type BaseSelection,
  createState,
  type LexicalNode,
  TextNode,
} from '@payloadcms/richtext-lexical/lexical'
import { useLexicalComposerContext } from '@payloadcms/richtext-lexical/lexical/react/LexicalComposerContext'
import { $isHeadingNode } from '@payloadcms/richtext-lexical/lexical/rich-text'
import { $forEachSelectedTextNode } from '@payloadcms/richtext-lexical/lexical/selection'
import { $findMatchingParent } from '@payloadcms/richtext-lexical/lexical/utils'
import React, { useEffect } from 'react'

import { ACCENT_STATE_KEY, ACCENT_STATE_VALUE } from './state'

import type { AccentFeatureProps } from './feature.server'

/** Stored on the text node as `"$": { "accent": "on" }`; anything else reads as off. */
const accentState = createState(ACCENT_STATE_KEY, {
  parse: (value) => (value === ACCENT_STATE_VALUE ? ACCENT_STATE_VALUE : undefined),
})

// Only for the editor's preview. The site's own color is --color-accent in
// apps/web/src/styles/global.css.
const PREVIEW_COLOR = 'light-dark(#1d4ed8, #93b4ff)'

const selectedTextNodes = (selection: BaseSelection | null): TextNode[] =>
  $isRangeSelection(selection) ? selection.getNodes().filter($isTextNode) : []

const inHeading = (node: LexicalNode) => $findMatchingParent(node, $isHeadingNode) !== null

const AccentIcon: React.FC = () => (
  <span aria-hidden style={{ color: PREVIEW_COLOR, fontWeight: 700 }}>
    A
  </span>
)

/** Colors accented text inside the editor, so editors see what they set. */
const AccentPreviewPlugin: React.FC = () => {
  const [editor] = useLexicalComposerContext()
  useEffect(
    () =>
      editor.registerMutationListener(TextNode, (mutations) => {
        editor.getEditorState().read(() => {
          for (const [key, mutation] of mutations) {
            if (mutation === 'destroyed') continue
            const node = $getNodeByKey(key)
            const dom = editor.getElementByKey(key)
            if (!node || !dom) continue
            dom.style.color = $getState(node, accentState) ? PREVIEW_COLOR : ''
          }
        })
      }),
    [editor],
  )
  return null
}

const makeToolbarGroups = (anywhere: boolean) => [
  toolbarFormatGroupWithItems([
    {
      ChildComponent: AccentIcon,
      key: 'accent',
      label: anywhere ? 'Accent' : 'Accent (headings only)',
      order: 3,
      // Highlighted when every selected piece of text is accented.
      isActive: ({ selection }) => {
        const nodes = selectedTextNodes(selection)
        return nodes.length > 0 && nodes.every((node) => $getState(node, accentState))
      },
      // Greyed out outside headings, unless the whole field is a headline.
      isEnabled: ({ selection }) => {
        const nodes = selectedTextNodes(selection)
        return nodes.length > 0 && (anywhere || nodes.every(inHeading))
      },
      onSelect: ({ editor, isActive }) => {
        editor.update(() => {
          $forEachSelectedTextNode((node) => {
            $setState(node, accentState, isActive ? undefined : ACCENT_STATE_VALUE)
          })
        })
      },
    },
  ]),
]

export const AccentFeatureClient = createClientFeature<AccentFeatureProps>(({ props }) => {
  const toolbarGroups = makeToolbarGroups(props?.allowIn === 'anywhere')
  return {
    plugins: [{ Component: AccentPreviewPlugin, position: 'normal' }],
    toolbarFixed: { groups: toolbarGroups },
    toolbarInline: { groups: toolbarGroups },
  }
})
