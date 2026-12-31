export interface HeadingEntry {
  id: string
  text: string
  level: number
  depth: number
}

function textOf(node: unknown): string {
  if (Array.isArray(node)) {
    return node.map(textOf).join('')
  }
  if (node && typeof node === 'object') {
    const obj = node as Record<string, unknown>
    if (obj.type === 'text' && typeof obj.text === 'string') return obj.text
    if (obj.content) return textOf(obj.content)
  }
  return ''
}

export function docToPlainText(doc: Record<string, unknown> | null): string {
  if (!doc) return ''
  const blocks = (doc as { content?: unknown }).content
  const parts: string[] = []
  const walk = (node: unknown, depth: number) => {
    if (Array.isArray(node)) {
      node.forEach((n) => walk(n, depth))
      return
    }
    if (node && typeof node === 'object') {
      const obj = node as Record<string, unknown>
      const type = String(obj.type ?? '')
      if (type.startsWith('heading')) {
        parts.push(`${'  '.repeat(depth)}${textOf(obj).trim()}`)
      }
      if (type === 'paragraph' || type === 'text') {
        const t = textOf(obj).trim()
        if (t) parts.push(t)
      }
      if (obj.content) walk(obj.content, type.startsWith('heading') ? depth + 1 : depth)
    }
  }
  walk(blocks, 0)
  return parts.join('\n').trim() + (parts.length ? '\n' : '')
}

export function countWords(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean)
  return words.length
}

export function estimatePageCount(doc: Record<string, unknown> | null): number {
  const text = docToPlainText(doc)
  const words = countWords(text)
  const chars = text.replace(/\s/g, '').length
  const pagesByChars = Math.max(1, Math.ceil(chars / 1800))
  const pagesByWords = Math.max(1, Math.ceil(words / 450))
  return Math.max(pagesByChars, pagesByWords)
}

export function collectHeadings(doc: Record<string, unknown> | null): HeadingEntry[] {
  const headings: HeadingEntry[] = []
  if (!doc) return headings
  const blocks = (doc as { content?: unknown }).content
  const walk = (node: unknown, depth: number) => {
    if (Array.isArray(node)) {
      node.forEach((n) => walk(n, depth))
      return
    }
    if (node && typeof node === 'object') {
      const obj = node as Record<string, unknown>
      const type = String(obj.type ?? '')
      if (type.startsWith('heading')) {
        const level = Number((obj.attrs as Record<string, unknown> | undefined)?.level ?? 2)
        headings.push({
          id: `h-${headings.length}-${Date.now()}`,
          text: textOf(obj).trim() || '(untitled heading)',
          level,
          depth,
        })
      }
      if (obj.content) walk(obj.content, type.startsWith('heading') ? depth + 1 : depth)
    }
  }
  walk(blocks, 0)
  return headings
}
