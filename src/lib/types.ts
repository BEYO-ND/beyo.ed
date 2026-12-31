// ─── BEYOND Education & Publication Studio ───────────────────────────────────
// Unified local-first document model.

export type DocStatus = 'draft' | 'review' | 'published' | 'archived'

export type DocType =
  // Educational
  | 'textbook'
  | 'educational-book'
  | 'subject-book'
  | 'revision-book'
  | 'study-guide'
  | 'reference-book'
  | 'teacher-guide'
  | 'student-guide'
  | 'lesson-notes'
  | 'lecture-notes'
  | 'worksheet'
  | 'practice-exercises'
  | 'learning-activity'
  | 'student-handout'
  | 'educational-guide'
  | 'examination-paper'
  | 'question-paper'
  | 'model-paper'
  | 'mock-examination'
  | 'answer-sheet'
  | 'marking-scheme'
  | 'assessment-document'
  | 'educational-article'
  | 'learning-resource'
  | 'curriculum-document'
  | 'course-material'
  | 'educational-report'
  // Academic
  | 'research-paper'
  | 'journal-article'
  | 'conference-paper'
  | 'technical-paper'
  | 'technical-report'
  | 'thesis'
  | 'dissertation'
  | 'academic-book'
  | 'monograph'
  | 'literature-review'
  | 'research-proposal'
  | 'case-study'
  | 'white-paper'
  | 'scientific-report'

export const EDUCATIONAL_DOC_TYPES: DocType[] = [
  'textbook',
  'educational-book',
  'subject-book',
  'revision-book',
  'study-guide',
  'reference-book',
  'teacher-guide',
  'student-guide',
  'lesson-notes',
  'lecture-notes',
  'worksheet',
  'practice-exercises',
  'learning-activity',
  'student-handout',
  'educational-guide',
  'examination-paper',
  'question-paper',
  'model-paper',
  'mock-examination',
  'answer-sheet',
  'marking-scheme',
  'assessment-document',
  'educational-article',
  'learning-resource',
  'curriculum-document',
  'course-material',
  'educational-report',
]

export const ACADEMIC_DOC_TYPES: DocType[] = [
  'research-paper',
  'journal-article',
  'conference-paper',
  'technical-paper',
  'technical-report',
  'thesis',
  'dissertation',
  'academic-book',
  'monograph',
  'literature-review',
  'research-proposal',
  'case-study',
  'white-paper',
  'scientific-report',
]

export const ALL_DOC_TYPES: DocType[] = [...EDUCATIONAL_DOC_TYPES, ...ACADEMIC_DOC_TYPES]

export type DocCategory =
  | 'Mathematics'
  | 'Science'
  | 'English'
  | 'Sinhala'
  | 'Tamil'
  | 'History'
  | 'Geography'
  | 'Art'
  | 'Music'
  | 'Physical Education'
  | 'Computer Science'
  | 'General Knowledge'

export interface DocMeta {
  subject?: string
  grade?: string
  academicLevel?: 'school' | 'high-school' | 'undergraduate' | 'graduate' | 'postgraduate'
  curriculum?: string
  durationMinutes?: number
  pagesEstimate?: number
  pageSettings?: Record<string, unknown>
}

export interface DocVersion {
  id: string
  version: number
  savedAt: number
  label: string
  content: unknown
  author: string
}

export interface Document {
  id: string
  title: string
  type: DocType
  status: DocStatus
  category: DocCategory | string
  tags: string[]
  favorites: boolean
  templateId?: string
  templateName?: string
  author: string
  institution?: string
  createdAt: number
  updatedAt: number
  publishedAt?: number
  publishedBy?: string
  versions: DocVersion[]
  content: Record<string, unknown> | null
  meta: DocMeta
}

export interface TemplateConfig {
  pageSize?: 'a4' | 'a3' | 'letter' | 'legal' | 'custom'
  orientation?: 'portrait' | 'landscape'
  widthMm?: number
  heightMm?: number
  margins?: { top: number; right: number; bottom: number; left: number }
  fontFamily?: 'sans' | 'serif' | 'nunito' | 'georgia'
  fontFamilyName?: string
  headingFontFamily?: string
  headingSize?: number
  paragraphFontSize?: number
  lineSpacing?: number
  paragraphSpacing?: number
  headingStyles?: Record<
    string,
    { fontSize: number; bold: boolean; color?: string; fontFamily?: string }
  >
  paragraphStyles?: Record<string, { fontSize: number; color?: string; italic?: boolean }>
  pageBackground?: string
  header?: {
    enabled: boolean
    text?: string
    alignment?: string
    fontSize?: number
    color?: string
  } | null
  footer?: {
    enabled: boolean
    text?: string
    alignment?: string
    fontSize?: number
    color?: string
  } | null
  pageNumbers?: { enabled: boolean; start: number; format: 'arabic' | 'roman' | 'letters' } | null
  firstPageHeaderFooter?: { headerEnabled: boolean; footerEnabled: boolean } | null
  columns?: number
  borders?: { enabled: boolean; color?: string; style?: string; thickness?: number } | null
  cover?: CoverConfigLite | null
  components?: TemplateComponent[]
}

export interface TemplateComponent {
  id: string
  type:
    | 'cover-block'
    | 'title-block'
    | 'author-block'
    | 'abstract-block'
    | 'heading-block'
    | 'image-block'
    | 'table-block'
    | 'header-block'
    | 'footer-block'
    | 'page-number-block'
    | 'callout-block'
  props: Record<string, unknown>
}

export interface CoverConfigLite {
  background: string
  title: string
  titleColor: string
  subtitle: string
  subtitleColor: string
  author: string
  authorColor: string
  accent: string
  logoPosition?: 'left' | 'center' | 'right'
  showLogo?: boolean
  borderStyle?: string
}

export interface Template {
  id: string
  name: string
  description: string
  category: string
  docType: DocType | 'blank'
  status: DocStatus
  isDefault: boolean
  builtin: boolean
  config: TemplateConfig
  createdAt: number
  updatedAt: number
  usedCount: number
  /** @deprecated Legacy book-builder metadata kept for the legacy book routes. */
  sampleKind?: BookKind
  cover?: CoverConfig
  inner?: InnerConfig
}

export type ReferenceType =
  | 'book'
  | 'journal'
  | 'conference'
  | 'website'
  | 'techreport'
  | 'thesis'
  | 'dissertation'
  | 'report'

export interface Reference {
  id: string
  type: ReferenceType
  title: string
  authors: string[]
  year: number
  publisher?: string
  volume?: string
  issue?: string
  pages?: string
  doi?: string
  isbn?: string
  url?: string
  edition?: string
  source?: string
  verified: boolean
  citationKey: string
  createdAt: number
}

export interface Citation {
  id: string
  referenceId: string
  docId?: string
  quote?: string
  page?: number
  createdAt?: number
  reference?: Reference
}

export type QuestionType = 'mcq' | 'truefalse' | 'short' | 'long' | 'fill' | 'essay'

export interface Question {
  id: string
  setId?: string
  text: string
  type: QuestionType
  marks: number
  difficulty: 'easy' | 'medium' | 'hard'
  explanation?: string
}

export interface QuestionSet {
  id: string
  name: string
  docType: DocType | 'question-paper'
  questions: Question[]
  createdAt: number
  updatedAt: number
}

export type AssetKind = 'image' | 'logo' | 'diagram' | 'chart' | 'document' | 'audio' | 'video'

export interface Asset {
  id: string
  name: string
  kind: AssetKind
  mime: string
  size: number
  path: string
  dataUrl?: string
  width?: number
  height?: number
  usedBy: string[]
  createdAt: number
  tags: string[]
}

export interface ExportRecord {
  id: string
  docId?: string
  docTitle: string
  format: 'pdf' | 'docx' | 'html' | 'markdown' | 'template-json'
  fileName: string
  size?: number
  status: 'completed' | 'failed'
  published: boolean
  createdAt: number
}

export interface Publication {
  id: string
  docId?: string
  title: string
  venue: string
  status: 'draft' | 'in-review' | 'accepted' | 'published'
  doi?: string
  publishedAt?: number
  version: string
}

export interface AppSettings {
  defaultTemplateId?: string
  autosaveIntervalMs: number
  confirmBeforeDelete: boolean
  autoIncrementCitations: boolean
  defaultCitationStyle: CitationStyleId
  defaultDocLanguage: 'en' | 'si' | 'ta' | 'both'
}

export type CitationStyleId = 'apa' | 'ieee' | 'harvard' | 'mla' | 'chicago'

export interface StoreData {
  version: number
  documents: Document[]
  books?: Book[]
  templates: Template[]
  references: Reference[]
  questionSets: QuestionSet[]
  assets: Asset[]
  exports: ExportRecord[]
  publications: Publication[]
  settings: AppSettings
}

// ─── Legacy shapes kept for the previous localStorage-backed demo store ───────

export interface Block {
  id: string
  text: string
}

export interface Section {
  id: string
  title: string
  subtitle?: string
  blocks: Block[]
}

export type BookKind = 'book' | 'paper'

export type CoverTheme = 'nature' | 'ocean' | 'sunset' | 'night' | 'custom'

export interface CoverConfig {
  theme: CoverTheme | string
  customImage?: string
  title: string
  titleColor: string
  subtitle: string
  subtitleColor: string
  authorLabel: string
  showLogo: boolean
  showSign: boolean
}

export interface InnerConfig {
  fontFamily: 'sans' | 'serif'
  headingSize: 'normal' | 'large'
  questionNumbering: 'letters' | 'numbers' | 'roman'
  sectionNumbering: 'roman' | 'numbers'
  showLogoMark: boolean
  showPageNumbers: boolean
}

export interface Book {
  id: string
  kind: BookKind
  title: string
  grade: string
  author: string
  cover: CoverConfig
  inner: InnerConfig
  sections: Section[]
  templateId: string
  createdAt: number
  updatedAt: number
}

export interface TemplateV1 {
  id: string
  name: string
  description: string
  isDefault: boolean
  builtin: boolean
  sampleKind: BookKind
  cover: CoverConfig
  inner: InnerConfig
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4)
}

export function uidShort(): string {
  return Math.random().toString(36).slice(2, 8)
}
