import { api } from './api'
import type { DocMeta, DocStatus, DocType, Document } from './types'
export interface CreateDocumentInput {
  type: DocType
  title?: string
  category?: string
  status?: DocStatus
  tags?: string[]
  author?: string
  institution?: string
  meta?: Partial<DocMeta>
  content?: Record<string, unknown> | null
}

export const BLANK_TIPTAP_DOC: Record<string, unknown> = {
  type: 'doc',
  content: [{ type: 'paragraph' }],
}

export function emptyContent(): Record<string, unknown> {
  return JSON.parse(JSON.stringify(BLANK_TIPTAP_DOC))
}

export const QUICK_CREATE_PRESETS: Array<{
  type: DocType
  label: string
  description: string
  category: string
}> = [
  {
    type: 'research-paper',
    label: 'New Research Paper',
    description: 'Full academic structure with references',
    category: 'Science',
  },
  {
    type: 'journal-article',
    label: 'New Journal Article',
    description: 'Manuscript for peer-reviewed journals',
    category: 'Science',
  },
  {
    type: 'conference-paper',
    label: 'New Conference Paper',
    description: 'Short paper for conferences',
    category: 'Computer Science',
  },
  {
    type: 'technical-report',
    label: 'New Technical Report',
    description: 'Internal technical documentation',
    category: 'Computer Science',
  },
  {
    type: 'thesis',
    label: 'New Thesis',
    description: 'Graduate-level thesis work',
    category: 'Science',
  },
  {
    type: 'dissertation',
    label: 'New Dissertation',
    description: 'Doctoral dissertation',
    category: 'Humanities',
  },
  {
    type: 'academic-book',
    label: 'New Academic Book',
    description: 'Scholarly monograph',
    category: 'Humanities',
  },
  {
    type: 'monograph',
    label: 'New Monograph',
    description: 'Focused scholarly book',
    category: 'Humanities',
  },
  {
    type: 'literature-review',
    label: 'New Literature Review',
    description: 'Systematic literature synthesis',
    category: 'Humanities',
  },
  {
    type: 'research-proposal',
    label: 'New Research Proposal',
    description: 'Grant-ready proposal',
    category: 'Science',
  },
  {
    type: 'case-study',
    label: 'New Case Study',
    description: 'Clinical or business case analysis',
    category: 'Business',
  },
  {
    type: 'white-paper',
    label: 'New White Paper',
    description: 'Authoritative industry position paper',
    category: 'Business',
  },
  {
    type: 'scientific-report',
    label: 'New Scientific Report',
    description: 'Lab / field research report',
    category: 'Science',
  },
  {
    type: 'educational-report',
    label: 'New Educational Report',
    description: 'Curriculum impact report',
    category: 'Education',
  },
  {
    type: 'textbook',
    label: 'New Textbook',
    description: 'Full course textbook',
    category: 'Education',
  },
  {
    type: 'educational-book',
    label: 'New Educational Book',
    description: 'Student-facing illustrated book',
    category: 'Education',
  },
  {
    type: 'subject-book',
    label: 'New Subject Book',
    description: 'Subject-specific textbook',
    category: 'Education',
  },
  {
    type: 'revision-book',
    label: 'New Revision Book',
    description: 'Exam-focused revision guide',
    category: 'Education',
  },
  {
    type: 'study-guide',
    label: 'New Study Guide',
    description: 'Exam study companion',
    category: 'Education',
  },
  {
    type: 'reference-book',
    label: 'New Reference Book',
    description: 'Encyclopedic reference',
    category: 'Education',
  },
  {
    type: 'teacher-guide',
    label: 'New Teacher Guide',
    description: 'Instructor companion',
    category: 'Education',
  },
  {
    type: 'student-guide',
    label: 'New Student Guide',
    description: 'Student-facing guide',
    category: 'Education',
  },
  {
    type: 'lesson-notes',
    label: 'New Lesson Notes',
    description: 'Classroom lesson notes',
    category: 'Education',
  },
  {
    type: 'lecture-notes',
    label: 'New Lecture Notes',
    description: 'Lecture transcript notes',
    category: 'Education',
  },
  {
    type: 'worksheet',
    label: 'New Worksheet',
    description: 'Practice worksheet',
    category: 'Education',
  },
  {
    type: 'practice-exercises',
    label: 'New Practice Exercises',
    description: 'Drill exercises',
    category: 'Education',
  },
  {
    type: 'learning-activity',
    label: 'New Learning Activity',
    description: 'Interactive activity',
    category: 'Education',
  },
  {
    type: 'student-handout',
    label: 'New Student Handout',
    description: 'Handout for students',
    category: 'Education',
  },
  {
    type: 'educational-guide',
    label: 'New Educational Guide',
    description: 'Learning guide',
    category: 'Education',
  },
  {
    type: 'examination-paper',
    label: 'New Examination Paper',
    description: 'Formal exam paper',
    category: 'Education',
  },
  {
    type: 'question-paper',
    label: 'New Question Paper',
    description: 'Exam question paper',
    category: 'Education',
  },
  {
    type: 'model-paper',
    label: 'New Model Paper',
    description: 'Sample/model paper',
    category: 'Education',
  },
  {
    type: 'mock-examination',
    label: 'New Mock Examination',
    description: 'Full mock exam',
    category: 'Education',
  },
  {
    type: 'answer-sheet',
    label: 'New Answer Sheet',
    description: 'Answer sheet layout',
    category: 'Education',
  },
  {
    type: 'marking-scheme',
    label: 'New Marking Scheme',
    description: 'Marking scheme',
    category: 'Education',
  },
  {
    type: 'assessment-document',
    label: 'New Assessment Document',
    description: 'Assessment plan',
    category: 'Education',
  },
  {
    type: 'educational-article',
    label: 'New Educational Article',
    description: 'Published-style article',
    category: 'Education',
  },
  {
    type: 'learning-resource',
    label: 'New Learning Resource',
    description: 'Curated resource',
    category: 'Education',
  },
  {
    type: 'curriculum-document',
    label: 'New Curriculum Document',
    description: 'Curriculum map',
    category: 'Education',
  },
  {
    type: 'course-material',
    label: 'New Course Material',
    description: 'Course module',
    category: 'Education',
  },
  {
    type: 'educational-report',
    label: 'New Educational Report',
    description: 'Impact report',
    category: 'Education',
  },
]

export function createDocument(input: CreateDocumentInput): Promise<Document> {
  return api.documents.create({
    type: input.type,
    title: input.title ?? `${input.type.replace(/-/g, ' ')}`,
    status: input.status ?? 'draft',
    category: input.category ?? 'General Knowledge',
    tags: input.tags ?? [],
    author: input.author ?? 'Local Author',
    institution: input.institution,
    meta: input.meta,
    content: input.content === undefined ? emptyContent() : input.content,
  })
}
