'use client'

import type { Block, Book, CoverConfig, InnerConfig, Section, TemplateV1 } from './types'
import { uid } from './types'

const STORE_KEY = 'beyoned:platform:v1'

interface LegacyStoreData {
  version: number
  books: Book[]
  templates: TemplateV1[]
}

// ─── Default template (matches the sample "MATHEMATICS" nature book) ─────────

export const DEFAULT_COVER: CoverConfig = {
  theme: 'nature',
  title: 'MATHEMATICS',
  titleColor: '#E4002B',
  subtitle: 'Grade 10 & 11',
  subtitleColor: '#FFD24A',
  authorLabel: 'Rasindu Dulshan Siriwardhana',
  showLogo: true,
  showSign: true,
}

export const DEFAULT_INNER: InnerConfig = {
  fontFamily: 'sans',
  headingSize: 'large',
  questionNumbering: 'letters',
  sectionNumbering: 'roman',
  showLogoMark: true,
  showPageNumbers: true,
}

const builtinTemplates: TemplateV1[] = [
  {
    id: 'tpl-nature-default',
    name: 'Nature Green',
    description:
      'Signature Beyond Education book cover — lush forest stream art, bold red title, gold subtitle, logo bottom-left.',
    isDefault: true,
    builtin: true,
    sampleKind: 'book',
    cover: { ...DEFAULT_COVER },
    inner: { ...DEFAULT_INNER },
  },
  {
    id: 'tpl-ocean',
    name: 'Ocean Blue',
    description: 'Calm blue seaside scene with coral accents. Great for primary science books.',
    isDefault: false,
    builtin: true,
    sampleKind: 'book',
    cover: {
      ...DEFAULT_COVER,
      theme: 'ocean',
      title: 'SCIENCE',
      titleColor: '#00A859',
      subtitle: 'Grade 6',
      authorLabel: 'Your Name',
    },
    inner: { ...DEFAULT_INNER },
  },
  {
    id: 'tpl-sunset',
    name: 'Meadow Sunset',
    description: 'Warm golden meadow at sunset. Friendly for storybooks and readers.',
    isDefault: false,
    builtin: true,
    sampleKind: 'book',
    cover: {
      ...DEFAULT_COVER,
      theme: 'sunset',
      title: 'ENGLISH',
      titleColor: '#B80023',
      subtitle: 'Grade 3',
      authorLabel: 'Your Name',
    },
    inner: { ...DEFAULT_INNER },
  },
  {
    id: 'tpl-exam',
    name: 'Exam White',
    description: 'Clean white worksheet layout for question papers with strict numbering.',
    isDefault: false,
    builtin: true,
    sampleKind: 'paper',
    cover: {
      ...DEFAULT_COVER,
      theme: 'night',
      title: 'QUESTION PAPER',
      titleColor: '#E4002B',
      subtitle: 'First Term — Mathematics',
      authorLabel: 'Beyond Education',
    },
    inner: {
      ...DEFAULT_INNER,
      fontFamily: 'serif',
      questionNumbering: 'numbers',
      headingSize: 'normal',
    },
  },
]

// ─── Seed demo book so the library is never empty on first run ───────────────

function seedSections(): Section[] {
  const b = (text: string): Block => ({ id: uid(), text })
  return [
    {
      id: uid(),
      title: 'Perimeters of Different Shapes',
      subtitle: 'විවිධ හැඩතලවල පරිමිතිය',
      blocks: [
        b(
          'A square of side 24 cm and a rectangle of dimensions 10 cm and 16 cm have equal perimeters. Find the perimeter of the largest circle that can be inscribed inside the rectangle. (Use π = 22/7)'
        ),
        b(
          'Three rectangles 9 cm, 12 cm, 15 cm and 18 cm long and of equal width have the same perimeter. Find that perimeter.'
        ),
      ],
    },
    {
      id: uid(),
      title: 'Problems on Square Roots',
      subtitle: 'වර්ගමූල ප්‍රශ්න',
      blocks: [
        b(
          'Show that the numbers 36, 64, 72, 100, 121, 150 contain five perfect squares and list them.'
        ),
        b('The area of a square plot of land is 400 m². Find the length of one side of the plot.'),
      ],
    },
  ]
}

function seedBook(): Book {
  const now = Date.now()
  return {
    id: 'bk-mathematics-demo',
    kind: 'book',
    title: 'Mathematics — Grade 10 & 11',
    grade: 'Grade 10 & 11',
    author: 'Rasindu Dulshan Siriwardhana',
    cover: { ...DEFAULT_COVER },
    inner: { ...DEFAULT_INNER },
    sections: seedSections(),
    templateId: 'tpl-nature-default',
    createdAt: now,
    updatedAt: now,
  }
}

function seedStore(): LegacyStoreData {
  return {
    version: 1,
    books: [seedBook()],
    templates: builtinTemplates,
  }
}

// ─── Persistence helpers (SSR-safe) ──────────────────────────────────────────

export function loadStore(): LegacyStoreData {
  if (typeof window === 'undefined') return seedStore()
  try {
    const raw = window.localStorage.getItem(STORE_KEY)
    if (!raw) {
      const fresh = seedStore()
      window.localStorage.setItem(STORE_KEY, JSON.stringify(fresh))
      return fresh
    }
    const parsed = JSON.parse(raw) as Partial<LegacyStoreData>
    // Make sure builtin templates always exist exactly once.
    const templates = Array.isArray(parsed.templates) ? (parsed.templates as TemplateV1[]) : []
    const custom = templates.filter((t) => !builtinTemplates.some((b) => b.id === t.id))
    const books = Array.isArray(parsed.books) ? (parsed.books as Book[]) : []
    return {
      version: typeof parsed.version === 'number' ? parsed.version : 1,
      books,
      templates: [...builtinTemplates, ...custom],
    }
  } catch {
    return seedStore()
  }
}

export function saveStore(data: LegacyStoreData) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORE_KEY, JSON.stringify(data))
  } catch {
    // Storage full (e.g. large custom images) — ignore.
  }
}

export function getBook(id: string): Book | undefined {
  return loadStore().books.find((b) => b.id === id)
}

export function upsertBook(book: Book) {
  const data = loadStore()
  const i = data.books.findIndex((b) => b.id === book.id)
  if (i >= 0) data.books[i] = book
  else data.books.unshift(book)
  saveStore(data)
}

export function deleteBook(id: string) {
  const data = loadStore()
  data.books = data.books.filter((b) => b.id !== id)
  saveStore(data)
}

export function duplicateBook(id: string): Book | undefined {
  const data = loadStore()
  const src = data.books.find((b) => b.id === id)
  if (!src) return undefined
  const now = Date.now()
  const copy: Book = {
    ...JSON.parse(JSON.stringify(src)),
    id: uid(),
    title: `${src.title} (copy)`,
    createdAt: now,
    updatedAt: now,
  }
  copy.sections.forEach((s) => {
    s.id = uid()
    s.blocks.forEach((bl) => (bl.id = uid()))
  })
  data.books.unshift(copy)
  saveStore(data)
  return copy
}

export function createBook(template: TemplateV1): Book {
  const now = Date.now()
  const book: Book = {
    id: uid(),
    kind: template.sampleKind ?? 'book',
    title: template.sampleKind === 'book' ? 'Untitled Book' : 'Untitled Paper',
    grade: template.cover?.subtitle ?? '',
    author: template.cover?.authorLabel ?? '',
    cover: JSON.parse(JSON.stringify(template.cover)),
    inner: JSON.parse(JSON.stringify(template.inner)),
    sections: [{ id: uid(), title: 'Section I', subtitle: '', blocks: [] }],
    templateId: template.id,
    createdAt: now,
    updatedAt: now,
  }
  const data = loadStore()
  data.books.unshift(book)
  saveStore(data)
  return book
}

export function getTemplate(id: string): TemplateV1 | undefined {
  return loadStore().templates.find((t) => t.id === id)
}

export function getDefaultTemplate(): TemplateV1 {
  const data = loadStore()
  return data.templates.find((t) => t.isDefault) ?? data.templates[0]
}

export function saveTemplate(
  tmpl: Omit<TemplateV1, 'id' | 'builtin'> & { id?: string; builtin?: boolean }
): TemplateV1 {
  const data = loadStore()
  const base: TemplateV1 = {
    id: tmpl.id ?? uid(),
    name: tmpl.name,
    description: tmpl.description,
    isDefault: tmpl.isDefault,
    builtin: false,
    sampleKind: tmpl.sampleKind,
    cover: tmpl.cover,
    inner: tmpl.inner,
  }
  const i = data.templates.findIndex((t) => t.id === base.id)
  if (i >= 0) data.templates[i] = base
  else data.templates.push(base)
  if (base.isDefault) {
    data.templates.forEach((t) => {
      if (t.id !== base.id) t.isDefault = false
    })
  }
  saveStore(data)
  return base
}

export function setDefaultTemplate(id: string) {
  const data = loadStore()
  data.templates = data.templates.map((t) => ({ ...t, isDefault: t.id === id }))
  saveStore(data)
}

export function deleteTemplate(id: string) {
  const data = loadStore()
  const t = data.templates.find((x) => x.id === id)
  if (!t || t.builtin) return
  data.templates = data.templates.filter((x) => x.id !== id)
  saveStore(data)
}

// ─── Numbering helpers ───────────────────────────────────────────────────────

export function toRoman(n: number): string {
  const table: [number, string][] = [
    [100, 'C'],
    [90, 'XC'],
    [50, 'L'],
    [40, 'XL'],
    [10, 'X'],
    [9, 'IX'],
    [5, 'V'],
    [4, 'IV'],
    [1, 'I'],
  ]
  let out = ''
  let v = n
  for (const [num, sym] of table) {
    while (v >= num) {
      out += sym
      v -= num
    }
  }
  return out || 'I'
}

export function sectionLabel(style: InnerConfig['sectionNumbering'], n: number): string | null {
  if (style === 'roman') return `${toRoman(n)}.`
  if (style === 'numbers') return `${n}.`
  return null
}

export function blockLabel(style: InnerConfig['questionNumbering'], n: number): string | null {
  if (style === 'letters') {
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
    return n <= 26 ? `${letters[n - 1]}.` : `${n}.`
  }
  if (style === 'numbers') return `${n}.`
  return null
}
