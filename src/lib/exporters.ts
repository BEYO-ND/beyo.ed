import { Document, Packer, Paragraph, TextRun, HeadingLevel, UnderlineType } from 'docx'
import type { CitationStyleId, Reference } from './types'
import { generateBibliography } from './citations'

export interface ExportFormatResult {
  blob: Blob
  fileName: string
  mime: string
}

export const HEADING_STYLES: Record<number, (typeof HeadingLevel)[keyof typeof HeadingLevel]> = {
  1: HeadingLevel.HEADING_1,
  2: HeadingLevel.HEADING_2,
  3: HeadingLevel.HEADING_3,
  4: HeadingLevel.HEADING_4,
  5: HeadingLevel.HEADING_5,
  6: HeadingLevel.HEADING_6,
}

export function contentToHtml(doc: Record<string, unknown> | null): string {
  const esc = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
  const renderInline = (node: unknown, marks: string[]): string => {
    if (Array.isArray(node)) return node.map((n) => renderInline(n, marks)).join('')
    if (!node || typeof node !== 'object') return ''
    const obj = node as Record<string, unknown>
    if (obj.type === 'text') {
      let out = esc(String(obj.text ?? ''))
      if (marks.includes('bold')) out = `<strong>${out}</strong>`
      if (marks.includes('italic')) out = `<em>${out}</em>`
      if (marks.includes('strike')) out = `<s>${out}</s>`
      if (marks.includes('underline')) out = `<u>${out}</u>`
      if (marks.includes('code')) out = `<code>${out}</code>`
      return out
    }
    if (obj.content) return renderInline(obj.content, marks)
    return ''
  }
  const renderNode = (node: unknown, marks: string[]): string => {
    if (Array.isArray(node)) return node.map((n) => renderNode(n, marks)).join('')
    if (!node || typeof node !== 'object') return ''
    const obj = node as Record<string, unknown>
    const type = String(obj.type ?? '')
    const attrs = (obj.attrs ?? {}) as Record<string, unknown>
    const level = Number(attrs.level ?? 2)
    if (type === 'text') return renderInline(node, marks)
    if (type === 'image') {
      const src = String(attrs.src ?? '')
      const alt = String(attrs.alt ?? '')
      return `<figure style="margin:12px 0"><img src="${esc(src)}" alt="${esc(alt)}" style="max-width:100%;height:auto;border-radius:8px" /></figure>`
    }
    if (type.startsWith('heading')) {
      const tag = `h${Math.min(6, Math.max(1, level))}`
      const inner = renderNode((obj.content as unknown) ?? [], marks)
      const boldOpen = marks.includes('bold') ? `<strong>` : ''
      const boldClose = marks.includes('bold') ? `</strong>` : ''
      return `<${tag}>${boldOpen}${inner}${boldClose}</${tag}>`
    }
    if (type === 'paragraph') {
      const inner = renderNode((obj.content as unknown) ?? [], marks)
      const boldOpen = marks.includes('bold') ? `<strong>` : ''
      const boldClose = marks.includes('bold') ? `</strong>` : ''
      return `<p>${boldOpen}${inner}${boldClose}</p>`
    }
    if (type === 'bulletList') {
      const list = Array.isArray(obj.content) ? obj.content : []
      const items = list
        .map((li) => `<li>${renderNode((li as { content?: unknown })?.content ?? [], marks)}</li>`)
        .join('')
      return `<ul>${items}</ul>`
    }
    if (type === 'orderedList') {
      const list = Array.isArray(obj.content) ? obj.content : []
      const items = list
        .map((li) => `<li>${renderNode((li as { content?: unknown })?.content ?? [], marks)}</li>`)
        .join('')
      return `<ol>${items}</ol>`
    }
    if (type === 'blockquote')
      return `<blockquote>${renderNode((obj.content as unknown) ?? [], marks)}</blockquote>`
    if (type === 'codeBlock')
      return `<pre><code>${renderNode((obj.content as unknown) ?? [], marks)}</code></pre>`
    if (type === 'horizontalRule') return '<hr />'
    if (obj.content) return renderNode(obj.content, marks)
    return ''
  }
  const blocks = (doc as { content?: unknown } | null)?.content
  const body = Array.isArray(blocks)
    ? blocks.map((b) => renderNode(b, [])).join('\n')
    : renderNode(blocks, [])
  const css = `body{font-family:Georgia,serif;color:#17231f} h1{font-size:28px} h2{font-size:22px} h3{font-size:18px} blockquote{border-left:3px solid #079669;padding-left:12px;color:#4c5f58} pre{background:#101c19;color:#f1f7f3;padding:12px;border-radius:8px;overflow:auto} code{font-family:ui-monospace,monospace}`
  return `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>${body}</body></html>`
}

function docToPlainText(doc: Record<string, unknown> | null): string {
  const parts: string[] = []
  const walk = (node: unknown) => {
    if (Array.isArray(node)) return node.forEach(walk)
    if (!node || typeof node !== 'object') return
    const obj = node as Record<string, unknown>
    const type = String(obj.type ?? '')
    if (type.startsWith('heading')) {
      const lvl = Math.min(
        6,
        Math.max(1, Number((obj.attrs as Record<string, unknown>)?.level ?? 2))
      )
      parts.push(`${'#'.repeat(lvl)} ${String(obj.content ?? '')}`)
    } else if (type === 'paragraph') parts.push(String(obj.content ?? ''))
    if (obj.content) walk(obj.content)
  }
  walk((doc as { content?: unknown } | null)?.content)
  return parts.filter((p) => p.trim().length > 0).join('\n\n')
}

export function contentToMarkdown(doc: Record<string, unknown> | null): string {
  const lines = docToPlainText(doc)
    .split('\n')
    .filter((l) => l.trim().length > 0)
  return lines.map((l) => (l.startsWith('#') ? l : `- ${l}`)).join('\n') + '\n'
}

export async function generateDocxBlob(
  doc: Record<string, unknown> | null
): Promise<ExportFormatResult> {
  const children: Paragraph[] = []
  const blocks = (doc as { content?: unknown } | null)?.content
  const walk = (node: unknown) => {
    if (Array.isArray(node)) return node.forEach(walk)
    if (!node || typeof node !== 'object') return
    const obj = node as Record<string, unknown>
    const type = String(obj.type ?? '')
    const attrs = (obj.attrs ?? {}) as Record<string, unknown>
    if (type.startsWith('heading')) {
      const lvl = Math.min(6, Math.max(1, Number(attrs.level ?? 2)))
      children.push(new Paragraph({ heading: HEADING_STYLES[lvl] }))
      return
    }
    if (type === 'paragraph') {
      const runs = flattenToRuns(obj.content ?? [])
      if (runs.length > 0) children.push(new Paragraph({ children: runs }))
      return
    }
    if (obj.content) walk(obj.content)
  }
  walk(blocks)
  const d = new Document({ sections: [{ children }] })
  const buffer = await Packer.toBuffer(d)
  const blob = new Blob([new Uint8Array(buffer) as BlobPart], {
    type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  })
  return {
    blob,
    fileName: 'beyond-export.docx',
    mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  }
}

function flattenToRuns(node: unknown, marks: Record<string, unknown> = {}): TextRun[] {
  const runs: TextRun[] = []
  const walk = (n: unknown) => {
    if (Array.isArray(n)) return n.forEach(walk)
    if (!n || typeof n !== 'object') return
    const obj = n as Record<string, unknown>
    const type = String(obj.type ?? '')
    const m: Record<string, unknown> = { ...marks }
    for (const key of [
      'bold',
      'italic',
      'strike',
      'underline',
      'code',
      'subscript',
      'superscript',
    ]) {
      if (Array.isArray(obj.marks) && obj.marks.some((mk: { type?: string }) => mk.type === key))
        m[key] = true
    }
    if (type === 'text') {
      runs.push(
        new TextRun({
          text: String(obj.text ?? ''),
          bold: Boolean(m.bold),
          italics: Boolean(m.italic),
          strike: Boolean(m.strike),
          underline: m.underline ? { type: UnderlineType.SINGLE } : undefined,
          subScript: Boolean(m.subscript),
          superScript: Boolean(m.superscript),
          color: typeof m.color === 'string' ? m.color.replace('#', '') : undefined,
          font: typeof m.fontFamily === 'string' ? m.fontFamily : undefined,
          size:
            typeof m.fontSize === 'string' ? Math.round((parseFloat(m.fontSize) || 16) * 2) : 20,
        })
      )
      return
    }
    if (obj.content) walk(obj.content)
  }
  walk(node)
  return runs
}

export function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = fileName
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 5000)
}

export async function generateBibliographyText(
  refs: Reference[],
  style: CitationStyleId,
  citedRefIds: string[]
): Promise<string> {
  const cited = refs.filter((r) => citedRefIds.includes(r.id))
  const entries = generateBibliography(
    cited,
    style,
    cited.map((_, i) => i)
  )
  const lines = entries.map((e) => e.text)
  if (style === 'ieee') {
    let n = 1
    const out = entries.map((e) => {
      const cleaned = e.text.replace(/^\[\d+\]\s*/, '')
      const final = cleaned.replace(/^\[(\d+)\]/, (_m, i) => `[${n}]`)
      n += 1
      return final
    })
    return out.join('\n\n')
  }
  return lines.join('\n\n')
}
