'use client'

import { useEffect, useRef } from 'react'
import { useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'
import TextAlign from '@tiptap/extension-text-align'
import TextStyle from '@tiptap/extension-text-style'
import FontFamily from '@tiptap/extension-font-family'
import Highlight from '@tiptap/extension-highlight'
import Link from '@tiptap/extension-link'
import Table from '@tiptap/extension-table'
import CodeBlock from '@tiptap/extension-code-block'
import History from '@tiptap/extension-history'
import Superscript from '@tiptap/extension-superscript'
import Subscript from '@tiptap/extension-subscript'
import Image from '@tiptap/extension-image'
import { Mark, Node } from '@tiptap/core'
import type { Editor } from '@tiptap/core'

const FontSizeMark = Mark.create({
  name: 'fontSize',
  addAttributes() {
    return {
      fontSize: { default: '16px' },
    }
  },
})

const TextColorMark = Mark.create({
  name: 'textColor',
  addAttributes() {
    return {
      color: { default: '#17231f' },
    }
  },
})

const BackgroundColorMark = Mark.create({
  name: 'backgroundColor',
  addAttributes() {
    return {
      color: { default: '#ffe58f' },
    }
  },
})

const PageBreak = Node.create({
  name: 'pageBreak',
  group: 'block',
  atom: true,
  selectable: true,
  parseHTML() {
    return [{ tag: 'div[data-page-break]' }]
  },
  renderHTML() {
    return ['div', { 'data-page-break': 'true', class: 'page-break' }, ['span', { class: 'page-break-label' }, 'Page break']]
  },
  addCommands() {
    return {
      insertPageBreak:
        () =>
        ({ commands }: any) =>
          commands.insertContent({ type: this.name }),
    } as any
  },
})

const editorExtensions = [
  StarterKit,
  Underline,
  TextAlign,
  TextStyle,
  FontFamily,
  Highlight,
  Link,
  Table,
  CodeBlock,
  History,
  Superscript,
  Subscript,
  Image.configure({ inline: false, allowBase64: true }),
  PageBreak,
  FontSizeMark,
  TextColorMark,
  BackgroundColorMark,
]

export interface BeyonEditorHandle {
  editor: Editor | null
}

export function useBeyonEditor(options: {
  content?: Record<string, unknown> | null
  onChange?: (json: Record<string, unknown>) => void
  editable?: boolean
}) {
  const { content, onChange, editable = true } = options

  const onChangeRef = useRef(onChange)
  onChangeRef.current = onChange

  const editor = useEditor(
    {
      extensions: editorExtensions,
      content: (content as never) ?? undefined,
      immediatelyRender: false,
      editable,
      editorProps: {
        attributes: {
          class: 'beyon-editor-doc',
        },
      },
    },
    []
  )

  const contentRef = useRef(content)
  contentRef.current = content

  useEffect(() => {
    if (!editor) return
    const incoming = content as Record<string, unknown> | null | undefined
    const current = editor.getJSON()
    const same = JSON.stringify(current) === JSON.stringify(incoming ?? null)
    if (!same) {
      editor.commands.setContent(
        incoming ?? { type: 'doc', content: [{ type: 'paragraph' }] },
        false
      )
    }
  }, [editor, content])

  useEffect(() => {
    if (!editor) return
    const handler = () => onChangeRef.current?.(editor.getJSON())
    editor.on('update', handler)
    return () => {
      editor.off('update', handler)
    }
  }, [editor])

  return { editor, isReady: !!editor }
}
