'use client'

import type {
  AppSettings,
  Asset,
  Citation,
  Document,
  DocStatus,
  DocType,
  ExportRecord,
  Publication,
  Question,
  QuestionSet,
  Reference,
  Template,
} from './types'

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error((data as { error?: string }).error ?? `Request failed: ${res.status}`)
  }
  return data as T
}

// ─── Documents ───────────────────────────────────────────────────────────────

export interface DocumentListParams {
  status?: DocStatus | 'all'
  type?: DocType | 'all'
  category?: string | 'all'
  search?: string
  favorites?: boolean
  sort?: 'updated' | 'created' | 'title'
}

export const api = {
  documents: {
    list: async (params: DocumentListParams = {}) => {
      const q = new URLSearchParams()
      if (params.status && params.status !== 'all') q.set('status', params.status)
      if (params.type && params.type !== 'all') q.set('type', params.type)
      if (params.category && params.category !== 'all') q.set('category', params.category)
      if (params.search) q.set('search', params.search)
      if (params.favorites) q.set('favorites', '1')
      const qs = q.toString()
      const res = await request<{ documents: Document[] } | Document[]>(
        `/api/documents${qs ? `?${qs}` : ''}`
      )
      return Array.isArray(res) ? res : (res.documents ?? [])
    },
    get: async (id: string) => {
      const res = await request<{ document: Document } | Document>(`/api/documents/${id}`)
      return (res as { document?: Document }).document ?? (res as Document)
    },
    create: async (input: Partial<Document> & { type: DocType; title: string }) => {
      const res = await request<{ document: Document } | Document>('/api/documents', {
        method: 'POST',
        body: JSON.stringify(input),
      })
      return (res as { document?: Document }).document ?? (res as Document)
    },
    update: async (id: string, patch: Partial<Document>) => {
      const res = await request<{ document: Document } | Document>(`/api/documents/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(patch),
      })
      return (res as { document?: Document }).document ?? (res as Document)
    },
    remove: (id: string) => request<{ ok: boolean }>(`/api/documents/${id}`, { method: 'DELETE' }),
    duplicate: async (id: string) => {
      const res = await request<{ document: Document } | Document>(`/api/documents/${id}/duplicate`, { method: 'POST' })
      return (res as { document?: Document }).document ?? (res as Document)
    },
  },
  versions: {
    list: async (id: string) => {
      const res = await request<
        | { versions: Array<{ id: string; version: number; savedAt: number; label: string }> }
        | Array<{ id: string; version: number; savedAt: number; label: string }>
      >(`/api/documents/${id}/versions`)
      return Array.isArray(res) ? res : (res.versions ?? [])
    },
    create: (id: string, label: string, content: unknown) =>
      request<{ version: number }>(`/api/documents/${id}/versions`, {
        method: 'POST',
        body: JSON.stringify({ label, content }),
      }),
    restore: (id: string, versionId: string) =>
      request<{ restored: boolean }>(`/api/documents/${id}/versions/${versionId}/restore`, {
        method: 'POST',
      }),
  },
  templates: {
    list: (params: { category?: string; docType?: string } = {}) => {
      const q = new URLSearchParams()
      if (params.category && params.category !== 'all') q.set('category', params.category)
      if (params.docType && params.docType !== 'all') q.set('docType', params.docType)
      const qs = q.toString()
      return request<Template[]>(`/api/templates${qs ? `?${qs}` : ''}`)
    },
    create: (input: Partial<Template>) =>
      request<Template>('/api/templates', { method: 'POST', body: JSON.stringify(input) }),
    update: (id: string, patch: Partial<Template>) =>
      request<Template>(`/api/templates/${id}`, { method: 'PATCH', body: JSON.stringify(patch) }),
    remove: (id: string) => request<{ ok: boolean }>(`/api/templates/${id}`, { method: 'DELETE' }),
    use: async (id: string) => {
      const res = await request<{ template: Template } | Template>(`/api/templates/${id}/use`, {
        method: 'POST',
      })
      return (res as { template?: Template }).template ?? (res as Template)
    },
  },
  references: {
    list: (params: { type?: string; verified?: boolean } = {}) => {
      const q = new URLSearchParams()
      if (params.type) q.set('type', params.type)
      if (params.verified) q.set('verified', '1')
      const qs = q.toString()
      return request<Reference[]>(`/api/references${qs ? `?${qs}` : ''}`)
    },
    create: (input: Omit<Reference, 'id' | 'createdAt'>) =>
      request<Reference>('/api/references', { method: 'POST', body: JSON.stringify(input) }),
    update: (id: string, patch: Partial<Reference>) =>
      request<Reference>(`/api/references/${id}`, { method: 'PATCH', body: JSON.stringify(patch) }),
    remove: (id: string) => request<{ ok: boolean }>(`/api/references/${id}`, { method: 'DELETE' }),
  },
  citations: {
    list: (docId?: string) =>
      request<Citation[]>(`/api/citations${docId ? `?docId=${docId}` : ''}`),
    create: (input: { referenceId: string; docId?: string; quote?: string; page?: number }) =>
      request<Citation>('/api/citations', { method: 'POST', body: JSON.stringify(input) }),
    remove: (id: string) => request<{ ok: boolean }>(`/api/citations/${id}`, { method: 'DELETE' }),
  },
  questionSets: {
    list: () => request<QuestionSet[]>('/api/questionsets'),
    create: (input: {
      name: string
      docType: DocType | 'question-paper'
      questions?: Question[]
    }) =>
      request<QuestionSet>('/api/questionsets', { method: 'POST', body: JSON.stringify(input) }),
    update: (id: string, patch: Partial<QuestionSet>) =>
      request<QuestionSet>(`/api/questionsets/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(patch),
      }),
    remove: (id: string) =>
      request<{ ok: boolean }>(`/api/questionsets/${id}`, { method: 'DELETE' }),
  },
  assets: {
    list: (params: { kind?: string; search?: string } = {}) => {
      const q = new URLSearchParams()
      if (params.kind) q.set('kind', params.kind)
      if (params.search) q.set('search', params.search)
      const qs = q.toString()
      return request<Asset[]>(`/api/assets${qs ? `?${qs}` : ''}`)
    },
    upload: async (file: File, kind: Asset['kind'] = 'image') => {
      const fd = new FormData()
      fd.append('file', file)
      fd.append('kind', kind)
      const res = await fetch('/api/assets', { method: 'POST', body: fd })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error((data as { error?: string }).error ?? 'Upload failed')
      return data as Asset
    },
    remove: (id: string) => request<{ ok: boolean }>(`/api/assets/${id}`, { method: 'DELETE' }),
  },
  exports: {
    list: (docId?: string) =>
      request<ExportRecord[]>(`/api/exports${docId ? `?docId=${docId}` : ''}`),
    create: (input: {
      docId?: string
      docTitle: string
      format: ExportRecord['format']
      fileName: string
    }) => request<ExportRecord>('/api/exports', { method: 'POST', body: JSON.stringify(input) }),
    remove: (id: string) => request<{ ok: boolean }>(`/api/exports/${id}`, { method: 'DELETE' }),
  },
  publications: {
    list: () => request<Publication[]>('/api/publications'),
    create: (input: {
      docId: string
      title: string
      venue: string
      status?: Publication['status']
      doi?: string
      version?: string
    }) =>
      request<Publication>('/api/publications', { method: 'POST', body: JSON.stringify(input) }),
    update: (id: string, patch: Partial<Publication>) =>
      request<Publication>(`/api/publications/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(patch),
      }),
  },
  settings: {
    get: () => request<AppSettings>('/api/settings'),
    update: (patch: Partial<AppSettings>) =>
      request<AppSettings>('/api/settings', { method: 'PUT', body: JSON.stringify(patch) }),
  },
}

export const CITATION_STYLES: { id: string; name: string; fullName: string }[] = [
  { id: 'apa', name: 'APA', fullName: 'APA 7th Edition' },
  { id: 'ieee', name: 'IEEE', fullName: 'IEEE' },
  { id: 'harvard', name: 'Harvard', fullName: 'Harvard' },
  { id: 'mla', name: 'MLA', fullName: 'MLA 9th Edition' },
  { id: 'chicago', name: 'Chicago', fullName: 'Chicago' },
]
