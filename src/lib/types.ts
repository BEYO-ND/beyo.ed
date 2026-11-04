// ─── Beyond Education · Papers & Books Platform ───────────────────────────────

export type CoverTheme = 'nature' | 'ocean' | 'sunset' | 'night' | 'custom'

export interface CoverConfig {
  theme: CoverTheme
  /** Uploaded background image (dataURL). Only used when theme === 'custom'. */
  customImage?: string
  /** Big headline, e.g. "MATHEMATICS" */
  title: string
  titleColor: string
  subtitle: string
  subtitleColor: string
  authorLabel: string
  showLogo: boolean
  showSign: boolean
}

export type NumberingStyle = 'letters' | 'numbers' | 'roman'

export interface InnerConfig {
  fontFamily: 'sans' | 'serif'
  headingSize: 'normal' | 'large'
  questionNumbering: NumberingStyle
  sectionNumbering: NumberingStyle
  showLogoMark: boolean
  showPageNumbers: boolean
}

export interface Block {
  id: string
  text: string
}

export interface Section {
  id: string
  /** Section heading, e.g. "Perimeters of Different Shapes" */
  title: string
  /** Optional bilingual heading line, e.g. Sinhala translation */
  subtitle?: string
  blocks: Block[]
}

export type BookKind = 'book' | 'paper'

export interface Book {
  id: string
  kind: BookKind
  title: string
  /** e.g. "Grade 10" */
  grade: string
  author: string
  cover: CoverConfig
  inner: InnerConfig
  sections: Section[]
  templateId: string
  createdAt: number
  updatedAt: number
}

export interface Template {
  id: string
  name: string
  description: string
  isDefault: boolean
  /** Built-in templates cannot be deleted, they can be duplicated. */
  builtin: boolean
  cover: CoverConfig
  inner: InnerConfig
  sampleKind: BookKind
}

export interface StoreData {
  version: number
  books: Book[]
  templates: Template[]
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4)
}
