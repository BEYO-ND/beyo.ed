import type { DocType } from '@/lib/types'

type Block = Record<string, unknown>

function headingBlock(text: string, level = 1): Block {
  return { type: 'heading', attrs: { level }, content: [{ type: 'text', text }] }
}

function paragraphBlock(text: string): Block {
  return { type: 'paragraph', content: [{ type: 'text', text }] }
}

function listBlock(items: string[], ordered: boolean): Block {
  return {
    type: ordered ? 'orderedList' : 'bulletList',
    content: items.map((text) => ({
      type: 'listItem',
      content: [paragraphBlock(text)],
    })),
  }
}

/**
 * Returns starter Tiptap content blocks for the lesson / worksheet /
 * question paper builders. Returns null for other document types.
 */
export function starterContentFor(type: DocType): Record<string, unknown> | null {
  if (type === 'lesson-notes') {
    return {
      type: 'doc',
      content: [
        headingBlock('Lesson Notes'),
        paragraphBlock('Key points from the lesson.'),
        listBlock(['Point one', 'Point two'], false),
      ],
    }
  }
  if (type === 'worksheet') {
    return {
      type: 'doc',
      content: [
        headingBlock('Worksheet'),
        paragraphBlock('Complete the activities below.'),
        listBlock(['Activity one', 'Activity two'], false),
      ],
    }
  }
  if (type === 'question-paper') {
    return {
      type: 'doc',
      content: [
        headingBlock('Question Paper'),
        paragraphBlock('Answer all questions. Marks are shown per question.'),
        listBlock(['1. Question one', '2. Question two'], true),
      ],
    }
  }
  return null
}
