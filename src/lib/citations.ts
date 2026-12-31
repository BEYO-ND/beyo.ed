import type { CitationStyleId, Reference } from './types'

export const CITATION_STYLE_INFO: Record<CitationStyleId, { name: string; fullName: string }> = {
  apa: { name: 'APA', fullName: 'APA 7th Edition' },
  ieee: { name: 'IEEE', fullName: 'IEEE' },
  harvard: { name: 'Harvard', fullName: 'Harvard' },
  mla: { name: 'MLA', fullName: 'MLA 9th Edition' },
  chicago: { name: 'Chicago', fullName: 'Chicago' },
}

const INITIAL = (name: string) => name.trim().charAt(0).toUpperCase()

/** "Rasindu Dulshan Siriwardhana" -> "R. D. Siriwardhana" */
export function authorInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  const init = (p: string) =>
    p
      .replace(/[^A-Za-z]/g, '')
      .split(/(?=[A-Z])/)
      .filter(Boolean)
      .map((s) => s.charAt(0).toUpperCase())
      .join('.')
  if (parts.length <= 2) {
    const first = parts[0]?.[0]?.toUpperCase() ?? ''
    const rest = parts[1]
      ? parts[1]
          .split(' ')
          .map((p) => p.charAt(0).toUpperCase())
          .join('. ')
      : ''
    return [first, rest].filter(Boolean).join('. ')
  }
  const last = parts[parts.length - 1]
  const lastInit = last
    .split(' ')
    .map((p) => p.charAt(0).toUpperCase())
    .join('. ')
  const others = parts
    .slice(0, -1)
    .map((p) =>
      p
        .split(' ')
        .map((s) => s.charAt(0).toUpperCase())
        .join('. ')
    )
    .join(', ')
  return `${others ? others + '. ' : ''}${lastInit}`
}

export function shortAuthor(ref: Reference): string {
  const names = ref.authors.filter((a) => a.trim().length > 0)
  if (names.length === 0) return 'Anonymous'
  if (names.length === 1) return authorInitials(names[0])
  if (names.length === 2) return `${authorInitials(names[0])} & ${authorInitials(names[1])}`
  return `${authorInitials(names[0])} et al.`
}

const clean = (s: string) => s.replace(/\s+/g, ' ').trim()

function publisherString(ref: Reference): string {
  const parts: string[] = []
  if (ref.publisher) parts.push(ref.publisher)
  if (ref.edition && ref.edition !== '1') parts.push(`(${ref.edition})`)
  const out = clean(parts.join(' '))
  return out
}

function urlOf(ref: Reference): string {
  if (ref.doi) return `https://doi.org/${ref.doi.replace(/^https?:\/\/(dx\.)?doi\.org\//i, '')}`
  if (ref.url) return ref.url
  return ''
}

/** Full-length reference entry for the bibliography. */
export function formatReference(ref: Reference, style: CitationStyleId, index?: number): string {
  const who = shortAuthor(ref)
  const whoFull = ref.authors.join(', ')
  const publisher = publisherString(ref)
  const year = ref.year ? `(${ref.year})` : ''
  const source = ref.source ?? ''
  switch (style) {
    case 'apa': {
      const authorsText = ref.authors.length
        ? ref.authors.map((a) => authorInitials(a)).join(', & ')
        : 'Anonymous'
      const entry =
        `${authorsText} (${ref.year ?? ''}). ${ref.title}. ${publisher}${source ? `, ${source}` : ''}${urlOf(ref) ? `. ${urlOf(ref)}` : ''}`
          .replace(/\s+/g, ' ')
          .trim()
      return entry
    }
    case 'ieee': {
      const parts = [
        `[${index ?? 1}]`,
        `${ref.authors[0] ? authorInitials(ref.authors[0]) + ' ' : ''}${ref.title}`,
      ]
      if (publisher) parts.push(publisher)
      if (ref.volume) parts.push(`vol. ${ref.volume}`)
      if (ref.issue) parts.push(`no. ${ref.issue}`)
      if (ref.pages) parts.push(`pp. ${ref.pages}`)
      if (year) parts.push(`${ref.year}`)
      return parts.join(', ')
    }
    case 'harvard': {
      const entry =
        `${whoFull ? authorInitials(ref.authors[0]) + ' ' : ''}${ref.title} ${year}. ${publisher}.`
          .replace(/\s+/g, ' ')
          .trim()
      return entry
    }
    case 'mla': {
      const entry =
        `${ref.authors[0] ? authorInitials(ref.authors[0]) + '. ' : ''}"${ref.title}." ${publisher} ${ref.year}.`
          .replace(/\s+/g, ' ')
          .trim()
      return entry
    }
    case 'chicago': {
      const entry =
        `${ref.authors[0] ? authorInitials(ref.authors[0]) + '. ' : ''}${ref.year}. "${ref.title}." ${publisher}.`
          .replace(/\s+/g, ' ')
          .trim()
      return entry
    }
  }
}

/** In-text citation string for the given reference (with resolved numeric position). */
export function formatInTextCitation(
  ref: Reference,
  style: CitationStyleId,
  number?: number
): string {
  const who = shortAuthor(ref)
  switch (style) {
    case 'apa':
      return `(${who}${ref.year ? `, ${ref.year}` : ''})`
    case 'ieee':
      return `[${number ?? 1}]`
    case 'harvard':
      return `(${who.split(' ')[0]} ${ref.year ?? ''})`.trim()
    case 'mla':
      return `(${who.split('. ')[0]})`
    case 'chicago':
      return `(${who.split('. ')[0]} ${ref.year ?? ''})`.trim()
  }
}

export interface BibliographyEntry {
  ref: Reference
  text: string
}

export function generateBibliography(
  refs: Reference[],
  style: CitationStyleId,
  firstUseOrder: number[] = refs.map((_, i) => i)
): BibliographyEntry[] {
  const sorted = [...refs].sort((a, b) => {
    const ia = firstUseOrder.indexOf(refs.indexOf(a))
    const ib = firstUseOrder.indexOf(refs.indexOf(b))
    const oa = ia === -1 ? 1e9 : ia
    const ob = ib === -1 ? 1e9 : ib
    if (oa !== ob) return oa - ob
    return a.title.localeCompare(b.title)
  })
  let counter = 1
  const entries: BibliographyEntry[] = []
  for (const ref of sorted) {
    entries.push({ ref, text: formatReference(ref, style, counter) })
    counter += 1
  }
  return entries
}

export interface CitationGroup {
  number: number
  ref: Reference
  text: string
  inText: string
}

/** Assign sequential numbers in first-use order and produce groups. */
export function buildCitationGroups(
  refs: Reference[],
  style: CitationStyleId,
  citedRefIds: string[]
): CitationGroup[] {
  const ordered = refs.filter((r) => citedRefIds.includes(r.id))
  let counter = 1
  const groups: CitationGroup[] = []
  for (const ref of ordered) {
    groups.push({
      number: counter,
      ref,
      text: formatReference(ref, style, counter),
      inText: formatInTextCitation(ref, style, counter),
    })
    counter += 1
  }
  return groups
}

export function formatBibliographyText(
  entries: BibliographyEntry[],
  style: CitationStyleId
): string {
  const body = entries.map((e) => e.text)
  if (style === 'ieee') {
    // IEEE: numbered entries starting at [1].
    let n = 1
    const withNumbers = entries.map((e) => {
      const cleaned = e.text.replace(/^\[\d+\]\s*/, '')
      const final = cleaned.replace(/^\[(\d+)\]/, (_, i) => `[${n}]`)
      n += 1
      return final
    })
    return withNumbers.join('\n\n')
  }
  return body.join('\n\n')
}
