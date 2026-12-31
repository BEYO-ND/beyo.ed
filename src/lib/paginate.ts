import type { InnerConfig, Section } from './types'

/**
 * Naive pagination: estimates rendered lines for each section and packs
 * whole sections into A4 page chunks so the watermark/page number footer
 * can be repeated per page (same as the sample worksheet).
 */
export interface PageChunk {
  sections: Section[]
}

const CHARS_PER_LINE = 95

export function estimateSectionLines(section: Section, inner: InnerConfig): number {
  const headingLines =
    Math.ceil((section.title.length + (section.subtitle?.length ?? 0) + 4) / (CHARS_PER_LINE - 8)) +
    1
  const items = section.blocks.reduce((sum, b) => {
    const lines = Math.ceil(b.text.length / CHARS_PER_LINE)
    return sum + Math.max(1, lines) + 0.6
  }, 0)
  const sizeFactor = inner.headingSize === 'large' ? 1.15 : 0.95
  return (headingLines + items) * sizeFactor
}

export const LINES_PER_PAGE = 24

export function paginateSections(sections: Section[], inner: InnerConfig): PageChunk[] {
  const chunks: PageChunk[] = []
  let current: Section[] = []
  let used = 0
  for (const sec of sections) {
    const h = estimateSectionLines(sec, inner)
    if (used > 0 && used + h > LINES_PER_PAGE) {
      chunks.push({ sections: current })
      current = []
      used = 0
    }
    current.push(sec)
    used += h
  }
  if (current.length) chunks.push({ sections: current })
  if (!chunks.length) chunks.push({ sections: [] })
  return chunks
}
