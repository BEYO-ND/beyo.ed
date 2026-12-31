'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Check, Clock, FileText, Loader2, RotateCcw, Save } from 'lucide-react'
import type { Editor } from '@tiptap/core'
import { EditorContent } from '@tiptap/react'
import { api } from '@/lib/api'
import { useBeyonEditor } from '@/components/editor/useBeyonEditor'
import EditorToolbar from '@/components/editor/EditorToolbar'
import { docToPlainText, estimatePageCount, collectHeadings } from '@/lib/editorUtils'
import type { Document, DocMeta } from '@/lib/types'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import { useToast } from '@/components/ui/Toast'

type SaveState = 'saved' | 'saving' | 'error'

interface MarginSettings {
  top: number
  right: number
  bottom: number
  left: number
}
interface PageDesignSettings {
  pageSize: 'a4' | 'a3' | 'letter' | 'legal' | 'custom'
  orientation: 'portrait' | 'landscape'
  widthMm?: number
  heightMm?: number
  margins: MarginSettings
  columns: number
  background: string
  header: {
    enabled: boolean
    text: string
    alignment: 'left' | 'center' | 'right'
    fontSize: number
  } | null
  footer: {
    enabled: boolean
    text: string
    alignment: 'left' | 'center' | 'right'
    fontSize: number
    showPageNumber: boolean
  } | null
  pageNumbers: {
    enabled: boolean
    start: number
    format: 'arabic' | 'roman' | 'letters'
    fontSize: number
  } | null
  borders: { enabled: boolean; color: string; thickness: number } | null
}

const DEFAULT_PAGE_DESIGN: PageDesignSettings = {
  pageSize: 'a4',
  orientation: 'portrait',
  margins: { top: 10, right: 10, bottom: 10, left: 10 },
  columns: 1,
  background: '#ffffff',
  header: null,
  footer: null,
  pageNumbers: { enabled: false, start: 1, format: 'arabic', fontSize: 10 },
  borders: null,
}

const PAGE_SIZE_MAP: Record<string, { label: string; widthMm: number; heightMm: number }> = {
  a4: { label: 'A4', widthMm: 210, heightMm: 297 },
  a3: { label: 'A3', widthMm: 297, heightMm: 420 },
  letter: { label: 'Letter', widthMm: 215.9, heightMm: 279.4 },
  legal: { label: 'Legal', widthMm: 215.9, heightMm: 355.6 },
}

function PageSheet({
  doc,
  design,
  editor,
}: {
  doc: Document
  design: PageDesignSettings
  editor: Editor | null
}) {
  const isLandscape = design.orientation === 'landscape'
  const size = PAGE_SIZE_MAP[design.pageSize] ?? PAGE_SIZE_MAP.a4
  const widthMm = design.pageSize === 'custom' ? Number(design.widthMm ?? 210) : size.widthMm
  const heightMm = design.pageSize === 'custom' ? Number(design.heightMm ?? 297) : size.heightMm
  const width = Math.max(240, ((isLandscape ? heightMm : widthMm) * 96) / 25.4)
  const height = Math.max(340, ((isLandscape ? widthMm : heightMm) * 96) / 25.4)
  const px = (mm: number) => Math.max(6, (mm * 96) / 25.4)

  const pageNumberText = useMemo(() => {
    if (!design.pageNumbers?.enabled) return ''
    const start = design.pageNumbers.start || 1
    const format = design.pageNumbers.format
    if (format === 'roman') {
      const map: Record<number, string> = {
        1: 'I',
        2: 'II',
        3: 'III',
        4: 'IV',
        5: 'V',
        6: 'VI',
        7: 'VII',
        8: 'VIII',
        9: 'IX',
        10: 'X',
      }
      return map[start] ?? String(start)
    }
    if (format === 'letters') {
      const alpha = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
      let s = ''
      let x = start
      while (x > 0) {
        s = alpha[(x - 1) % 26] + s
        x = Math.floor((x - 1) / 26)
      }
      return s
    }
    return String(start)
  }, [design.pageNumbers])

  if (!editor) {
    return (
      <div
        className="editor-canvas-page mx-auto rounded-lg border border-border bg-white shadow-lg"
        style={{ width, height }}
      />
    )
  }

  return (
    <div
      className="editor-canvas-page mx-auto rounded-lg border border-border bg-white shadow-lg"
      style={{
        width,
        height,
        background: design.background || '#ffffff',
        padding: `${px(design.margins.top)}px ${px(design.margins.right)}px ${px(design.margins.bottom)}px ${px(design.margins.left)}px`,
        columns: design.columns > 1 ? design.columns : undefined,
        columnGap: design.columns > 1 ? 24 : undefined,
      }}
    >
      {design.header?.enabled && design.header.text ? (
        <div
          className="flex items-center text-black"
          style={{
            fontSize: design.header.fontSize,
            textAlign: design.header.alignment,
            borderBottom: '1px solid #e5e7eb',
            paddingBottom: 4,
            marginBottom: 8,
          }}
        >
          {design.header.text}
        </div>
      ) : null}
      <div className="beyon-editor-doc min-h-0 grow">
        <EditorContent editor={editor} />
      </div>
      {design.footer?.enabled ? (
        <div
          className="mt-4 text-black"
          style={{ fontSize: design.footer.fontSize, textAlign: design.footer.alignment }}
        >
          {design.footer.showPageNumber && design.pageNumbers?.enabled
            ? pageNumberText
            : design.footer.text}
        </div>
      ) : null}
      {design.pageNumbers?.enabled ? (
        <div
          className="absolute bottom-2 right-3 text-gray-500"
          style={{ fontSize: design.pageNumbers.fontSize }}
        >
          {pageNumberText}
        </div>
      ) : null}
      {design.borders?.enabled ? (
        <div
          className="pointer-events-none absolute inset-0 rounded-md"
          style={{ border: `${design.borders.thickness ?? 1}px solid ${design.borders.color}` }}
        />
      ) : null}
    </div>
  )
}

export default function EditorWorkspace({ doc, onBack }: { doc: Document; onBack: () => void }) {
  const router = useRouter()
  const { toast } = useToast()
  const [content, setContent] = useState<Record<string, unknown> | null>(doc.content as never)
  const [design, setDesign] = useState<PageDesignSettings>(() => {
    const raw = (doc.meta.pageSettings ?? {}) as Partial<PageDesignSettings>
    return {
      ...DEFAULT_PAGE_DESIGN,
      ...raw,
      margins: { ...DEFAULT_PAGE_DESIGN.margins, ...(raw.margins ?? {}) },
      header: raw.header ?? null,
      footer: raw.footer ?? null,
      pageNumbers: raw.pageNumbers ?? DEFAULT_PAGE_DESIGN.pageNumbers,
      borders: raw.borders ?? null,
    }
  })
  const [saveState, setSaveState] = useState<SaveState>('saved')
  const [lastSavedAt, setLastSavedAt] = useState<number>(doc.updatedAt)
  const [versions, setVersions] = useState<
    Array<{ id: string; version: number; savedAt: number; label: string }>
  >([])
  const [showVersions, setShowVersions] = useState(false)
  const [metaOpen, setMetaOpen] = useState(false)
  const [title, setTitle] = useState(doc.title)
  const [status, setStatus] = useState<Document['status']>(doc.status)
  const [category, setCategory] = useState(doc.category ?? '')
  const [author, setAuthor] = useState(doc.author ?? '')
  const [institution, setInstitution] = useState(doc.institution ?? '')
  const [tagsText, setTagsText] = useState((doc.tags ?? []).join(', '))
  const [meta, setMeta] = useState<DocMeta>(doc.meta ?? {})
  const [conflict, setConflict] = useState(false)
  const savedJsonRef = useRef<string>(JSON.stringify(doc.content ?? null))
  const serverUpdatedAtRef = useRef<number>(doc.updatedAt)

  const { editor } = useBeyonEditor({ content, onChange: setContent })

  // Autosave (debounced) + dirty tracking.
  useEffect(() => {
    if (!doc) return
    const json = JSON.stringify(content)
    if (json === savedJsonRef.current) return
    let cancelled = false
    let retryTimer: ReturnType<typeof setTimeout> | null = null

    const runSave = async (attempt = 0) => {
      setSaveState('saving')
      try {
        const updated = await api.documents.update(doc.id, {
          content,
          expectedUpdatedAt: serverUpdatedAtRef.current,
        } as never)
        if (cancelled) return
        serverUpdatedAtRef.current = updated.updatedAt
        savedJsonRef.current = json
        setSaveState('saved')
        setLastSavedAt(Date.now())
      } catch (e) {
        if (cancelled) return
        const message = e instanceof Error ? e.message : ''
        if (/modified|conflict|409/i.test(message)) {
          setConflict(true)
          setSaveState('error')
          toast('This document was changed elsewhere. Reload to avoid overwriting it.', 'error')
          return
        }
        if (attempt < 1) {
          retryTimer = setTimeout(() => void runSave(attempt + 1), 3000)
          return
        }
        setSaveState('error')
        toast('Autosave failed — check that the local database is reachable.', 'error')
      }
    }

    const timer = setTimeout(() => {
      void runSave()
    }, 2500)

    return () => {
      cancelled = true
      clearTimeout(timer)
      if (retryTimer) clearTimeout(retryTimer)
    }
  }, [content, doc, toast])

  // Debounced title persistence.
  useEffect(() => {
    if (!doc) return
    if (title === doc.title) return
    const t = setTimeout(() => {
      api.documents.update(doc.id, { title }).catch(() => undefined)
    }, 800)
    return () => clearTimeout(t)
  }, [doc, title])

  // Unsaved-change protection.
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (JSON.stringify(content) !== savedJsonRef.current) e.preventDefault()
    }
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [content])

  useEffect(() => {
    api.versions
      .list(doc.id)
      .then((r) => setVersions(r))
      .catch(() => undefined)
  }, [doc.id])

  const wordStats = useMemo(() => {
    const text = docToPlainText(content)
    const words = text.split(/\s+/).filter(Boolean).length
    const chars = text.replace(/\s/g, '').length
    const pages = estimatePageCount(content as never)
    const readingMinutes = Math.max(1, Math.ceil(words / 200))
    return { words, chars, pages, readingMinutes }
  }, [content])

  const headings = useMemo(() => collectHeadings(content as never), [content])

  const dirty = JSON.stringify(content) !== savedJsonRef.current

  const save = useCallback(async () => {
    if (!doc) return
    try {
      setSaveState('saving')
      const updated = await api.documents.update(doc.id, {
        content,
        expectedUpdatedAt: serverUpdatedAtRef.current,
      } as never)
      serverUpdatedAtRef.current = updated.updatedAt
      savedJsonRef.current = JSON.stringify(content)
      setSaveState('saved')
      setLastSavedAt(Date.now())
      toast('Document saved.')
    } catch (e) {
      const message = e instanceof Error ? e.message : ''
      if (/modified|conflict|409/i.test(message)) {
        setConflict(true)
        toast('This document was changed elsewhere. Reload to get the latest version.', 'error')
      } else {
        toast('Save failed.', 'error')
      }
      setSaveState('error')
    }
  }, [doc, content, toast])

  const saveVersion = useCallback(async () => {
    if (!doc) return
    try {
      setSaveState('saving')
      const updated = await api.documents.update(doc.id, {
        content,
        expectedUpdatedAt: serverUpdatedAtRef.current,
      } as never)
      serverUpdatedAtRef.current = updated.updatedAt
      savedJsonRef.current = JSON.stringify(content)
      await api.versions.create(doc.id, `Manual version ${new Date().toLocaleTimeString()}`, content)
      const list = await api.versions.list(doc.id)
      setVersions(list)
      setSaveState('saved')
      setLastSavedAt(Date.now())
      toast('Version saved.')
    } catch (e) {
      const message = e instanceof Error ? e.message : ''
      if (/modified|conflict|409/i.test(message)) setConflict(true)
      setSaveState('error')
      toast('Could not save version.', 'error')
    }
  }, [doc, content, toast])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey
      if (!mod) return
      const key = e.key.toLowerCase()
      if (key === 's') {
        e.preventDefault()
        if (e.shiftKey) void saveVersion()
        else void save()
      }
      if (key === 'p') {
        e.preventDefault()
        window.open(`/print/${doc.id}`, '_blank')
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [doc.id, save, saveVersion])

  if (!editor) {
    return (
      <div className="flex h-[calc(100vh-64px)] items-center justify-center bg-bg">
        <Loader2 className="h-8 w-8 animate-spin text-accent" />
      </div>
    )
  }

  const persistDesign = (next: PageDesignSettings) => {
    setDesign(next)
    const nextMeta: DocMeta = {
      ...meta,
      pageSettings: { ...next } as DocMeta['pageSettings'],
    }
    setMeta(nextMeta)
    api.documents.update(doc.id, { meta: nextMeta }).catch(() => undefined)
  }

  return (
    <div className="flex h-[calc(100vh-64px)] flex-col overflow-hidden bg-bg">
      {conflict && (
        <div className="flex items-center justify-between gap-3 border-b-2 border-danger bg-danger-soft px-4 py-2 text-sm font-bold text-danger">
          <span>This document was modified in another tab or session. Reload to avoid overwriting newer changes.</span>
          <Button size="sm" variant="danger" onClick={() => window.location.reload()}>Reload document</Button>
        </div>
      )}
      {/* top bar */}
      <div className="flex items-center gap-3 border-b-2 border-border bg-surface px-4 py-2">
        <Button variant="outline" size="sm" onClick={onBack}>
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="min-w-[160px] grow rounded-xl border-2 border-border bg-surface px-3 py-1.5 font-display text-lg font-bold text-text focus:border-accent focus:outline-none"
          placeholder="Untitled document"
        />
        <Badge
          variant={saveState === 'error' ? 'danger' : saveState === 'saving' ? 'amber' : 'accent'}
        >
          {saveState === 'saving' ? (
            <Loader2 className="mr-1 inline h-3 w-3 animate-spin" />
          ) : saveState === 'error' ? (
            <RotateCcw className="mr-1 inline h-3 w-3" />
          ) : (
            <Check className="mr-1 inline h-3 w-3" />
          )}
          {saveState === 'saving'
            ? 'Saving…'
            : saveState === 'error'
              ? 'Save failed'
              : dirty
                ? 'Unsaved changes'
                : 'All changes saved'}
        </Badge>
        <span className="hidden text-xs font-semibold text-text-3 md:inline">
          Saved {new Date(lastSavedAt).toLocaleTimeString()}
        </span>
        <div className="ml-auto flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setMetaOpen((v) => !v)}>
            Details
          </Button>
          <Button variant="outline" size="sm" onClick={save}>
            <Save className="h-4 w-4" /> Save
          </Button>
          <Button variant="outline" size="sm" onClick={saveVersion}>
            <Clock className="h-4 w-4" /> Save version
          </Button>
          <Button variant="dark" size="sm" onClick={() => setShowVersions((v) => !v)}>
            <FileText className="h-4 w-4" /> Versions
          </Button>
          <Button variant="green" size="sm" onClick={() => router.push(`/exports?doc=${doc.id}`)}>
            Export
          </Button>
        </div>
      </div>

      {metaOpen && (
        <div className="border-b-2 border-border bg-surface px-4 py-3">
          <div className="grid gap-3 md:grid-cols-5">
            <label className="text-xs font-semibold text-text-2">
              Status
              <select value={status} onChange={(e) => setStatus(e.target.value as Document['status'])} className="mt-1 w-full rounded-lg border border-border bg-bg px-2 py-2 text-sm">
                <option value="draft">Draft</option>
                <option value="review">Review</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>
            </label>
            <label className="text-xs font-semibold text-text-2">
              Category
              <input value={category} onChange={(e) => setCategory(e.target.value)} className="mt-1 w-full rounded-lg border border-border bg-bg px-2 py-2 text-sm" />
            </label>
            <label className="text-xs font-semibold text-text-2">
              Author
              <input value={author} onChange={(e) => setAuthor(e.target.value)} className="mt-1 w-full rounded-lg border border-border bg-bg px-2 py-2 text-sm" />
            </label>
            <label className="text-xs font-semibold text-text-2">
              Institution
              <input value={institution} onChange={(e) => setInstitution(e.target.value)} className="mt-1 w-full rounded-lg border border-border bg-bg px-2 py-2 text-sm" />
            </label>
            <label className="text-xs font-semibold text-text-2">
              Tags (comma separated)
              <input value={tagsText} onChange={(e) => setTagsText(e.target.value)} className="mt-1 w-full rounded-lg border border-border bg-bg px-2 py-2 text-sm" />
            </label>
          </div>
          <div className="mt-3 flex justify-end">
            <Button size="sm" variant="primary" onClick={async () => {
              const tags = tagsText.split(',').map((t) => t.trim()).filter(Boolean)
              try {
                const nextMeta: DocMeta = { ...meta }
                setMeta(nextMeta)
                await api.documents.update(doc.id, { status, category, author, institution, tags, meta: nextMeta })
                toast('Document details saved.')
              } catch {
                toast('Could not save document details.', 'error')
              }
            }}>Save details</Button>
          </div>
        </div>
      )}

      <div className="flex min-h-0 flex-1">
        {/* left: outline + pages */}
        <aside className="hidden w-64 shrink-0 overflow-y-auto border-r-2 border-border bg-surface p-4 lg:block">
          <h3 className="mb-3 font-display text-sm font-bold uppercase tracking-wide text-text-2">
            Outline
          </h3>
          {headings.length === 0 ? (
            <p className="text-xs text-text-3">No headings yet. Use Heading 1–3 in the toolbar.</p>
          ) : (
            <ol className="space-y-1">
              {headings.map((h, i) => (
                <li key={i} className="border-l-2 border-border pl-2 text-xs font-bold text-text-2">
                  <span style={{ paddingLeft: 4 }}>
                    {'  '.repeat(h.depth)}
                    {h.text}
                  </span>
                </li>
              ))}
            </ol>
          )}
          <h3 className="mt-6 mb-3 font-display text-sm font-bold uppercase tracking-wide text-text-2">
            Pages
          </h3>
          <p className="text-xs font-semibold text-text-2">{wordStats.pages} page(s) estimated</p>
        </aside>

        {/* center: canvas */}
        <main className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto w-[min(100%, 820px)] p-6">
            <EditorToolbar editor={editor} />
            <div className="mt-4">
              <PageSheet doc={doc} design={design} editor={editor} />
            </div>
          </div>
        </main>

        {/* right: design + page settings */}
        <aside className="hidden w-72 shrink-0 overflow-y-auto border-l-2 border-border bg-surface p-4 lg:block">
          <h3 className="mb-3 font-display text-sm font-bold uppercase tracking-wide text-text-2">
            Page design
          </h3>
          <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-text-2">
            Page size
          </label>
          <select
            value={design.pageSize}
            onChange={(e) =>
              persistDesign({
                ...design,
                pageSize: e.target.value as PageDesignSettings['pageSize'],
              })
            }
            className="mb-3 w-full rounded-xl border-2 border-border bg-surface px-3 py-2 text-sm font-bold text-text"
          >
            {Object.entries(PAGE_SIZE_MAP).map(([k, v]) => (
              <option key={k} value={k}>
                {v.label}
              </option>
            ))}
            <option value="custom">Custom</option>
          </select>
          <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-text-2">
            Orientation
          </label>
          <select
            value={design.orientation}
            onChange={(e) =>
              persistDesign({
                ...design,
                orientation: e.target.value as PageDesignSettings['orientation'],
              })
            }
            className="mb-3 w-full rounded-xl border-2 border-border bg-surface px-3 py-2 text-sm font-bold text-text"
          >
            <option value="portrait">Portrait</option>
            <option value="landscape">Landscape</option>
          </select>
          {design.pageSize === 'custom' && (
            <div className="mb-3 grid grid-cols-2 gap-2">
              <label className="block text-xs font-bold uppercase tracking-wide text-text-2">
                Width (mm)
              </label>
              <input
                type="number"
                value={design.widthMm ?? 210}
                onChange={(e) => persistDesign({ ...design, widthMm: Number(e.target.value) })}
                className="rounded-xl border-2 border-border bg-surface px-3 py-2 text-sm font-bold text-text"
              />
              <label className="block text-xs font-bold uppercase tracking-wide text-text-2">
                Height (mm)
              </label>
              <input
                type="number"
                value={design.heightMm ?? 297}
                onChange={(e) => persistDesign({ ...design, heightMm: Number(e.target.value) })}
                className="rounded-xl border-2 border-border bg-surface px-3 py-2 text-sm font-bold text-text"
              />
            </div>
          )}
          {(['top', 'right', 'bottom', 'left'] as const).map((k) => (
            <label
              key={k}
              className="mb-2 block text-xs font-bold uppercase tracking-wide text-text-2"
            >
              Margin {k.charAt(0).toUpperCase() + k.slice(1)}
              <input
                type="number"
                value={design.margins[k]}
                onChange={(e) =>
                  persistDesign({
                    ...design,
                    margins: { ...design.margins, [k]: Number(e.target.value) },
                  })
                }
                className="mt-1 w-full rounded-xl border-2 border-border bg-surface px-3 py-2 text-sm font-bold text-text"
              />
            </label>
          ))}
          <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-text-2">
            Columns
          </label>
          <select
            value={design.columns}
            onChange={(e) => persistDesign({ ...design, columns: Number(e.target.value) })}
            className="mb-2 w-full rounded-xl border-2 border-border bg-surface px-3 py-2 text-sm font-bold text-text"
          >
            {[1, 2, 3].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
          <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-text-2">
            Background
          </label>
          <input
            type="color"
            value={design.background}
            onChange={(e) => persistDesign({ ...design, background: e.target.value })}
            className="mb-2 h-10 w-full rounded-xl border-2 border-border"
          />
          <div className="mt-4 border-t border-border pt-3">
            <label className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-text-2">
              <input
                type="checkbox"
                checked={design.pageNumbers?.enabled ?? false}
                onChange={(e) => persistDesign({ ...design, pageNumbers: { ...(design.pageNumbers ?? { start: 1, format: 'arabic', fontSize: 10 }), enabled: e.target.checked } })}
              />
              Page numbers
            </label>
            <label className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-text-2">
              <input
                type="checkbox"
                checked={design.header?.enabled ?? false}
                onChange={(e) => persistDesign({ ...design, header: { ...(design.header ?? { text: '', alignment: 'center', fontSize: 10 }), enabled: e.target.checked } })}
              />
              Header
            </label>
            {design.header?.enabled && (
              <input
                value={design.header.text}
                onChange={(e) => persistDesign({ ...design, header: { ...(design.header!), text: e.target.value } })}
                placeholder="Header text"
                className="mb-2 w-full rounded-xl border-2 border-border bg-surface px-3 py-2 text-sm font-bold text-text"
              />
            )}
            <label className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-text-2">
              <input
                type="checkbox"
                checked={design.footer?.enabled ?? false}
                onChange={(e) => persistDesign({ ...design, footer: { ...(design.footer ?? { text: '', alignment: 'center', fontSize: 10, showPageNumber: false }), enabled: e.target.checked } })}
              />
              Footer
            </label>
            {design.footer?.enabled && (
              <input
                value={design.footer.text}
                onChange={(e) => persistDesign({ ...design, footer: { ...(design.footer!), text: e.target.value } })}
                placeholder="Footer text"
                className="mb-2 w-full rounded-xl border-2 border-border bg-surface px-3 py-2 text-sm font-bold text-text"
              />
            )}
          </div>
          <Button variant="outline" size="sm" onClick={() => persistDesign(DEFAULT_PAGE_DESIGN)}>
            Reset page design
          </Button>
        </aside>
      </div>

      {/* status bar */}
      <div className="flex items-center gap-4 border-t-2 border-border bg-surface px-4 py-2 text-xs font-bold text-text-2">
        <span>{wordStats.words} words</span>
        <span>{wordStats.chars} characters</span>
        <span>{wordStats.pages} page(s)</span>
        <span>{wordStats.readingMinutes} min read</span>
        <span className="ml-auto flex items-center gap-2">
          {saveState === 'saved' ? (
            <Check className="h-3.5 w-3.5 text-accent" />
          ) : saveState === 'saving' ? (
            <Clock className="h-3.5 w-3.5 text-amber-500" />
          ) : (
            <RotateCcw className="h-3.5 w-3.5 text-danger" />
          )}
          {saveState === 'saved' ? 'Saved' : saveState === 'saving' ? 'Saving…' : 'Error'}
        </span>
      </div>

      {/* versions drawer */}
      {showVersions && (
        <div className="absolute right-0 top-16 z-40 h-[60vh] w-80 overflow-y-auto rounded-l-2xl border-2 border-border bg-surface p-4 shadow-xl">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display font-bold text-text">Version history</h3>
            <Button variant="outline" size="sm" onClick={() => setShowVersions(false)}>
              Close
            </Button>
          </div>
          {versions.length === 0 ? (
            <p className="text-xs text-text-2">No versions yet — use manual save.</p>
          ) : (
            <ul className="space-y-2">
              {versions.map((v) => (
                <li key={v.id} className="rounded-xl border-2 border-border p-3">
                  <p className="text-sm font-bold text-text">
                    v{v.version} — {v.label}
                  </p>
                  <p className="text-xs text-text-2">{new Date(v.savedAt).toLocaleString()}</p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-2"
                    onClick={async () => {
                      try {
                        await api.versions.restore(doc.id, v.id)
                        toast('Version restored.')
                        const updated = await api.documents.get(doc.id)
                        setContent(updated.content as never)
                        savedJsonRef.current = JSON.stringify(updated.content ?? null)
                      } catch {
                        toast('Restore failed.', 'error')
                      }
                    }}
                  >
                    Restore
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
