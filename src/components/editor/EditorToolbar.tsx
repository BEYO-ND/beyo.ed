'use client'

import { Editor } from '@tiptap/core'
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Code,
  Eraser,
  Highlighter,
  Heading1,
  Heading2,
  Heading3,
  Image as ImageIcon,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Minus,
  Table as TableIcon,
  Palette,
  Quote,
  Redo2,
  Scissors,
  Strikethrough,
  Subscript,
  Superscript,
  Type,
  Underline,
  Undo2,
} from 'lucide-react'
import { useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import type { LucideIcon } from 'lucide-react'

interface EditorToolbarProps {
  editor: Editor | null
}

export default function EditorToolbar({ editor }: EditorToolbarProps) {
  const [linkUrl, setLinkUrl] = useState('https://')
  const fileRef = useRef<HTMLInputElement | null>(null)

  const iconBtn = (
    label: string,
    Icon: LucideIcon,
    onClick: () => void,
    active?: boolean,
    disabled?: boolean
  ) => (
    <button
      type="button"
      title={label}
      aria-label={label}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'inline-flex h-9 w-9 items-center justify-center rounded-lg transition disabled:opacity-40',
        active ? 'bg-accent text-white' : 'text-text-2 hover:bg-surface-2 hover:text-text'
      )}
    >
      <Icon className="h-4 w-4" />
    </button>
  )

  if (!editor) {
    return <div className="h-12 rounded-2xl border-2 border-border bg-surface" />
  }

  const insertImage = () => {
    const url = window.prompt('Image URL (leave empty to upload a file)', '')
    if (url && url.trim()) {
      editor.chain().focus().setImage({ src: url.trim() }).run()
      return
    }
    fileRef.current?.click()
  }

  const onFile = async (file?: File | null) => {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const src = String(reader.result ?? '')
      if (src) editor.chain().focus().setImage({ src }).run()
    }
    reader.readAsDataURL(file)
  }

  return (
    <div className="sticky top-0 z-30 flex flex-wrap items-center gap-1 rounded-2xl border-2 border-border bg-surface p-2 shadow-sm">
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          void onFile(e.target.files?.[0])
          e.currentTarget.value = ''
        }}
      />
      {iconBtn('Undo', Undo2, () => editor.chain().undo().run(), false, !editor.can().undo())}
      {iconBtn('Redo', Redo2, () => editor.chain().redo().run(), false, !editor.can().redo())}
      <span className="mx-1 h-6 w-px bg-border" />
      {iconBtn('Bold', Bold, () => editor.chain().toggleMark('bold').run(), editor.can().toggleMark('bold'))}
      {iconBtn('Italic', Italic, () => editor.chain().toggleMark('italic').run(), editor.can().toggleMark('italic'))}
      {iconBtn('Underline', Underline, () => editor.chain().toggleMark('underline').run())}
      {iconBtn('Strikethrough', Strikethrough, () => editor.chain().toggleMark('strike').run())}
      {iconBtn('Superscript', Superscript, () => editor.chain().focus().toggleSuperscript().run())}
      {iconBtn('Subscript', Subscript, () => editor.chain().focus().toggleSubscript().run())}
      {iconBtn('Text color', Palette, () => {
        const color = window.prompt('Text color (hex)', '#e4002b')
        if (!color) return
        editor.chain().focus().setMark('textColor', { color: color.trim() }).run()
      })}
      {iconBtn('Highlight', Highlighter, () => {
        const color = window.prompt('Highlight color (hex)', '#ffe58f')
        if (!color) return
        editor.chain().focus().toggleMark('highlight', { color: color.trim() }).run()
      })}
      {iconBtn('Font size', Type, () => {
        const size = window.prompt('Font size (e.g. 16px, 20px)', '20px')
        if (!size) return
        editor.chain().focus().setMark('fontSize', { fontSize: size.trim() }).run()
      })}
      {iconBtn('Font family', Type, () => {
        const family = window.prompt('Font family', 'Georgia, serif')
        if (!family) return
        editor.chain().focus().setFontFamily(family.trim()).run()
      })}
      <span className="mx-1 h-6 w-px bg-border" />
      {iconBtn('Align left', AlignLeft, () => editor.chain().focus().setTextAlign('left').run())}
      {iconBtn('Align center', AlignCenter, () => editor.chain().focus().setTextAlign('center').run())}
      {iconBtn('Align right', AlignRight, () => editor.chain().focus().setTextAlign('right').run())}
      {iconBtn('Align justify', AlignJustify, () => editor.chain().focus().setTextAlign('justify').run())}
      {iconBtn('Heading 1', Heading1, () => editor.chain().focus().toggleHeading({ level: 1 }).run())}
      {iconBtn('Heading 2', Heading2, () => editor.chain().focus().toggleHeading({ level: 2 }).run())}
      {iconBtn('Heading 3', Heading3, () => editor.chain().focus().toggleHeading({ level: 3 }).run())}
      {iconBtn('Bullet list', List, () => editor.chain().focus().toggleBulletList().run())}
      {iconBtn('Numbered list', ListOrdered, () => editor.chain().focus().toggleOrderedList().run())}
      {iconBtn('Quote', Quote, () => editor.chain().focus().toggleBlockquote().run())}
      {iconBtn('Code block', Code, () => {
        if (editor.isActive('codeBlock')) {
          editor.chain().focus().toggleCodeBlock().run()
          return
        }
        const language = window.prompt('Code language (optional)', 'javascript') || undefined
        editor.chain().focus().toggleCodeBlock(language ? { language } : undefined).run()
      })}
      {iconBtn('Divider', Minus, () => editor.chain().focus().setHorizontalRule().run())}
      {iconBtn('Page break', Scissors, () => (editor.chain().focus() as any).insertPageBreak().run())}
      {iconBtn('Table', TableIcon, () => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run())}
      {iconBtn('Add row', List, () => editor.chain().focus().addRowAfter().run())}
      {iconBtn('Add column', ListOrdered, () => editor.chain().focus().addColumnAfter().run())}
      {iconBtn('Delete table', Eraser, () => editor.chain().focus().deleteTable().run())}
      {iconBtn('Image', ImageIcon, insertImage)}
      {iconBtn('Link', LinkIcon, () => {
        const prev = editor.getAttributes('link').href as string | undefined
        const url = window.prompt('Link URL (leave empty to remove)', prev ?? 'https://')
        if (url === null) return
        if (!url.trim()) {
          editor.chain().focus().extendMarkRange('link').unsetLink().run()
          return
        }
        editor.chain().focus().extendMarkRange('link').setLink({ href: url.trim() }).run()
      })}
      {iconBtn('Clear formatting', Eraser, () => editor.chain().focus().clearNodes().run())}
    </div>
  )
}
