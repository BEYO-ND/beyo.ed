'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import {
  Archive,
  Copy,
  Download,
  Info,
  LayoutGrid,
  List,
  Pencil,
  Plus,
  Search,
  Star,
  Tag,
  Trash2,
} from 'lucide-react'
import { api } from '@/lib/api'
import { createDocument } from '@/lib/createDoc'
import { docToPlainText } from '@/lib/editorUtils'
import type { DocStatus, Document, DocType } from '@/lib/types'
import { ALL_DOC_TYPES } from '@/lib/types'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import Card from '@/components/ui/Card'
import EmptyState from '@/components/ui/EmptyState'
import Input from '@/components/ui/Input'
import { useToast } from '@/components/ui/Toast'
import { ConfirmModal } from '@/components/ui/Modal'

type ViewMode = 'grid' | 'list'

export default function LibraryPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [documents, setDocuments] = useState<Document[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<DocStatus | 'all'>('all')
  const [type, setType] = useState<DocType | 'all'>('all')
  const [category, setCategory] = useState('all')
  const [tagFilter, setTagFilter] = useState('all')
  const [favoritesOnly, setFavoritesOnly] = useState(false)
  const [sort, setSort] = useState<'updated' | 'created' | 'title'>('updated')
  const [view, setView] = useState<ViewMode>('grid')
  const [deleting, setDeleting] = useState<Document | null>(null)
  const [renaming, setRenaming] = useState<Document | null>(null)
  const [renameValue, setRenameValue] = useState('')
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [bulkDeleteTarget, setBulkDeleteTarget] = useState<Document[] | null>(null)
  const [detailDoc, setDetailDoc] = useState<Document | null>(null)
  const [confirmBeforeDelete, setConfirmBeforeDelete] = useState(true)
  const [createOpen, setCreateOpen] = useState(false)
  const [creating, setCreating] = useState(false)
  const [createTitle, setCreateTitle] = useState('')
  const [createType, setCreateType] = useState<DocType>('research-paper')
  const [createCategory, setCreateCategory] = useState('General Knowledge')

  useEffect(() => {
    async function load() {
      try {
        const res = await api.documents.list({ sort })
        setDocuments(Array.isArray(res) ? res : ((res as any).documents ?? []))
      } catch {
        toast('Failed to load the library.', 'error')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [sort, toast])

  useEffect(() => {
    let cancelled = false
    api.settings
      .get()
      .then((settings) => {
        if (!cancelled) setConfirmBeforeDelete(settings.confirmBeforeDelete !== false)
      })
      .catch(() => undefined)
    return () => {
      cancelled = true
    }
  }, [])

  const filtered = useMemo(() => {
    let list = documents
    if (status !== 'all') list = list.filter((d) => d.status === status)
    if (type !== 'all') list = list.filter((d) => d.type === type)
    if (category !== 'all') list = list.filter((d) => d.category === category)
    if (tagFilter !== 'all') list = list.filter((d) => d.tags.includes(tagFilter))
    if (favoritesOnly) list = list.filter((d) => d.favorites)
    const q = search.trim().toLowerCase()
    if (q) {
      list = list.filter(
        (d) =>
          d.title.toLowerCase().includes(q) ||
          d.author.toLowerCase().includes(q) ||
          d.tags.some((t) => t.toLowerCase().includes(q))
      )
    }
    const sorted = [...list]
    if (sort === 'title') sorted.sort((a, b) => a.title.localeCompare(b.title))
    else if (sort === 'created') sorted.sort((a, b) => b.createdAt - a.createdAt)
    else sorted.sort((a, b) => b.updatedAt - a.updatedAt)
    return sorted
  }, [documents, search, status, type, category, tagFilter, favoritesOnly, sort])

  const categories = useMemo(() => {
    const set = new Set<string>()
    documents.forEach((d) => set.add(d.category))
    return ['all', ...Array.from(set).sort()]
  }, [documents])

  const docTypes = useMemo(() => {
    return Array.from(new Set(documents.map((d) => d.type))).sort()
  }, [documents])

  const tags = useMemo(() => {
    const set = new Set<string>()
    documents.forEach((d) => d.tags.forEach((t) => set.add(t)))
    return Array.from(set).sort()
  }, [documents])

  const filteredIds = filtered.map((d) => d.id)
  const allFilteredSelected = filteredIds.length > 0 && filteredIds.every((id) => selected.has(id))

  function toggleSelect(id: string) {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function toggleSelectAll() {
    setSelected((prev) => {
      const next = new Set(prev)
      if (allFilteredSelected) filteredIds.forEach((id) => next.delete(id))
      else filteredIds.forEach((id) => next.add(id))
      return next
    })
  }

  async function bulkArchiveSelected() {
    const targets = documents.filter((d) => selected.has(d.id))
    if (targets.length === 0) return
    try {
      for (const doc of targets) {
        const status = doc.status === 'archived' ? 'draft' : 'archived'
        const updated = await api.documents.update(doc.id, { status })
        setDocuments((prev) => prev.map((d) => (d.id === doc.id ? updated : d)))
      }
      toast('Archive action applied.')
    } catch {
      toast('Archive failed.', 'error')
    }
  }

  async function bulkTagSelected() {
    const tag = window.prompt('Tag to add (comma separated for multiple tags)')
    if (!tag) return
    const tags = tag
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean)
    const targets = documents.filter((d) => selected.has(d.id))
    if (targets.length === 0) return
    try {
      for (const doc of targets) {
        const next = Array.from(new Set([...doc.tags, ...tags]))
        const updated = await api.documents.update(doc.id, { tags: next })
        setDocuments((prev) => prev.map((d) => (d.id === doc.id ? updated : d)))
      }
      toast('Tags updated.')
    } catch {
      toast('Tag failed.', 'error')
    }
  }

  function requestDelete(doc: Document) {
    if (confirmBeforeDelete) setDeleting(doc)
    else void remove(doc)
  }

  function requestBulkDelete() {
    const targets = documents.filter((d) => selected.has(d.id))
    if (targets.length === 0) return
    if (confirmBeforeDelete) setBulkDeleteTarget(targets)
    else {
      targets.forEach((d) => void remove(d))
      setSelected(new Set())
    }
  }

  async function remove(doc: Document) {
    try {
      await api.documents.remove(doc.id)
      setDocuments((prev) => prev.filter((d) => d.id !== doc.id))
      toast(`Deleted “${doc.title}”.`)
    } catch {
      toast('Delete failed.', 'error')
    }
  }

  async function saveRename(doc: Document) {
    const title = renameValue.trim()
    if (!title) return
    try {
      const updated = await api.documents.update(doc.id, { title })
      setDocuments((prev) => prev.map((d) => (d.id === doc.id ? updated : d)))
      setRenaming(null)
      toast('Document renamed.')
    } catch {
      toast('Rename failed.', 'error')
    }
  }

  function duplicate(doc: Document) {
    api.documents
      .duplicate(doc.id)
      .then((created) => {
        setDocuments((prev) => [created, ...prev])
        toast('Document duplicated.')
        router.push(`/editor/${created.id}`)
      })
      .catch(() => toast('Duplicate failed.', 'error'))
  }

  async function toggleArchive(doc: Document) {
    const status = doc.status === 'archived' ? 'draft' : 'archived'
    try {
      const updated = await api.documents.update(doc.id, { status })
      setDocuments((prev) => prev.map((d) => (d.id === doc.id ? updated : d)))
      toast(status === 'archived' ? 'Document archived.' : 'Document restored.')
    } catch {
      toast('Could not update archive status.', 'error')
    }
  }

  async function toggleFavorite(doc: Document) {
    const next = !doc.favorites
    setDocuments((prev) => prev.map((d) => (d.id === doc.id ? { ...d, favorites: next } : d)))
    try {
      const updated = await api.documents.update(doc.id, { favorites: next })
      setDocuments((prev) => prev.map((d) => (d.id === doc.id ? updated : d)))
    } catch {
      setDocuments((prev) => prev.map((d) => (d.id === doc.id ? { ...d, favorites: !next } : d)))
      toast('Could not update favorite.', 'error')
    }
  }

  function exportDoc(doc: Document, format: 'pdf' | 'docx' | 'html' | 'markdown') {
    window.location.href = `/exports?doc=${doc.id}&format=${format}`
  }

  async function submitCreate() {
    setCreating(true)
    try {
      const doc = await createDocument({
        type: createType,
        title: createTitle.trim() || undefined,
        category: createCategory.trim() || 'General Knowledge',
      })
      setCreateOpen(false)
      router.push(`/editor/${doc.id}`)
    } catch {
      toast('Could not create the document.', 'error')
    } finally {
      setCreating(false)
    }
  }

  return (
    <div className="space-y-8">
      <div className="section-rule">
        <div>
          <p className="section-kicker">Your work</p>
          <h1 className="page-title mt-3">My Library</h1>
          <p className="page-lead">
            {documents.length} documents stored locally in SQLite — search, filter and pick up where
            you left off.
          </p>
        </div>
        <Button
          onClick={() => {
            setCreateTitle('')
            setCreateType('research-paper')
            setCreateCategory('General Knowledge')
            setCreateOpen(true)
          }}
        >
          <span className="inline-flex items-center gap-2">
            <Plus className="h-4 w-4" /> New document
          </span>
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-surface p-4">
        <div className="relative min-w-[220px] flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-3" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title, author, tag…"
            className="pl-9"
          />
        </div>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as DocStatus | 'all')}
          className="rounded-xl border border-border bg-surface px-3 py-2 text-sm font-bold text-text"
        >
          <option value="all">All statuses</option>
          <option value="draft">Draft</option>
          <option value="review">In review</option>
          <option value="published">Published</option>
          <option value="archived">Archived</option>
        </select>
        <select
          value={type}
          onChange={(e) => setType(e.target.value as DocType | 'all')}
          className="rounded-xl border border-border bg-surface px-3 py-2 text-sm font-bold text-text"
        >
          <option value="all">All types</option>
          {docTypes.map((t) => (
            <option key={t} value={t}>
              {t.replace(/-/g, ' ')}
            </option>
          ))}
        </select>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-xl border border-border bg-surface px-3 py-2 text-sm font-bold text-text"
        >
          {categories.map((c) => (
            <option key={c} value={c}>
              {c === 'all' ? 'All categories' : c}
            </option>
          ))}
        </select>
        <select
          value={tagFilter}
          onChange={(e) => setTagFilter(e.target.value)}
          className="rounded-xl border border-border bg-surface px-3 py-2 text-sm font-bold text-text"
        >
          <option value="all">All tags</option>
          {tags.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as typeof sort)}
          className="rounded-xl border border-border bg-surface px-3 py-2 text-sm font-bold text-text"
        >
          <option value="updated">Recently updated</option>
          <option value="created">Recently created</option>
          <option value="title">Title A–Z</option>
        </select>
        <label className="flex items-center gap-2 rounded-xl border border-border bg-surface px-3 py-2 text-sm font-bold text-text">
          <input
            type="checkbox"
            checked={favoritesOnly}
            onChange={(e) => setFavoritesOnly(e.target.checked)}
          />
          <Star className="h-4 w-4 text-amber-400" /> Favorites
        </label>
        <label className="flex items-center gap-2 rounded-xl border border-border bg-surface px-3 py-2 text-sm font-bold text-text">
          <input type="checkbox" checked={allFilteredSelected} onChange={toggleSelectAll} />
          Select all
        </label>
        <div className="flex rounded-xl border border-border">
          <button
            type="button"
            onClick={() => setView('grid')}
            className={`p-2.5 ${view === 'grid' ? 'bg-surface text-text' : 'text-text-2'}`}
            aria-label="Grid view"
          >
            <LayoutGrid className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setView('list')}
            className={`p-2.5 ${view === 'list' ? 'bg-surface text-text' : 'text-text-2'}`}
            aria-label="List view"
          >
            <List className="h-4 w-4" />
          </button>
        </div>
      </div>

      {selected.size > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-border bg-surface p-3">
          <span className="text-sm font-semibold text-text-2">
            {selected.size} document(s) selected
          </span>
          <Button variant="outline" size="sm" onClick={bulkArchiveSelected}>
            <Archive className="h-4 w-4" /> Archive
          </Button>
          <Button variant="outline" size="sm" onClick={bulkTagSelected}>
            <Tag className="h-4 w-4" /> Tag
          </Button>
          <Button variant="outline" size="sm" onClick={requestBulkDelete}>
            <Trash2 className="h-4 w-4" /> Delete
          </Button>
          <Button variant="outline" size="sm" onClick={() => setSelected(new Set())}>
            Clear selection
          </Button>
        </div>
      )}

      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="animate-pulse rounded-2xl border border-border bg-surface p-5">
              <div className="h-4 w-3/4 rounded bg-surface-2" />
              <div className="mt-3 h-3 w-1/2 rounded bg-surface-2" />
              <div className="mt-4 h-16 rounded bg-surface-2" />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No documents found"
          description="Adjust filters or create a new document."
        />
      ) : view === 'grid' ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((d) => (
            <motion.div
              key={d.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="group"
            >
              <Card className="flex h-full flex-col gap-3">
                <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-text-2">
                  <input
                    type="checkbox"
                    checked={selected.has(d.id)}
                    onChange={() => toggleSelect(d.id)}
                  />
                  Select
                </label>
                <div className="flex items-start justify-between gap-2">
                  <Badge variant="outline">{d.type.replace(/-/g, ' ')}</Badge>
                  <button
                    type="button"
                    onClick={() => toggleFavorite(d)}
                    className="text-text-3 hover:text-amber-400"
                    aria-label="Toggle favorite"
                  >
                    <Star
                      className={`h-4 w-4 ${d.favorites ? 'fill-amber-400 text-amber-400' : ''}`}
                    />
                  </button>
                </div>
                <div>
                  <Link
                    href={`/editor/${d.id}`}
                    className="font-display text-lg font-semibold text-ink hover:text-accent"
                  >
                    {d.title}
                  </Link>
                  <p className="mt-0.5 text-xs text-text-2">
                    {d.author} · {d.category}
                  </p>
                </div>
                <div className="mt-auto space-y-3 border-t border-border pt-3">
                  <div className="flex items-center justify-between">
                    <Badge
                      variant={
                        d.status === 'published'
                          ? 'accent'
                          : d.status === 'archived'
                            ? 'amber'
                            : 'outline'
                      }
                    >
                      {d.status}
                    </Badge>
                    <span className="text-xs text-text-3">
                      {new Date(d.updatedAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      title="Detail"
                      onClick={() => setDetailDoc(d)}
                      className="rounded-lg p-2 text-text-2 hover:bg-surface-2 hover:text-accent"
                    >
                      <Info className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      title="Edit"
                      onClick={() => router.push(`/editor/${d.id}`)}
                      className="rounded-lg p-2 text-text-2 hover:bg-surface-2 hover:text-accent"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      title="Duplicate"
                      onClick={() => duplicate(d)}
                      className="rounded-lg p-2 text-text-2 hover:bg-surface-2 hover:text-accent"
                    >
                      <Copy className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      title={d.status === 'archived' ? 'Unarchive' : 'Archive'}
                      onClick={() => toggleArchive(d)}
                      className="rounded-lg p-2 text-text-2 hover:bg-surface-2 hover:text-amber-600"
                    >
                      <Archive className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      title="Delete"
                      onClick={() => requestDelete(d)}
                      className="ml-auto rounded-lg p-2 text-text-2 hover:bg-danger-soft hover:text-danger"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-surface">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface-2 text-xs uppercase tracking-wide text-text-2">
              <tr>
                <th className="px-4 py-3">Select</th>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Updated</th>
                <th className="px-4 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((d) => (
                <tr key={d.id} className="border-t border-border">
                  <td className="px-4 py-3">
                    <input
                      type="checkbox"
                      checked={selected.has(d.id)}
                      onChange={() => toggleSelect(d.id)}
                    />
                  </td>
                  <td className="px-4 py-3 font-bold text-text">{d.title}</td>
                  <td className="px-4 py-3 text-text-2">{d.type}</td>
                  <td className="px-4 py-3">
                    <Badge variant={d.status === 'published' ? 'accent' : 'outline'}>
                      {d.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-text-2">
                    {new Date(d.updatedAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-1">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setDetailDoc(d)}
                        title="Detail"
                      >
                        <Info className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => router.push(`/editor/${d.id}`)}
                        title="Open"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setRenaming(d)
                          setRenameValue(d.title)
                        }}
                        title="Rename"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => duplicate(d)}
                        title="Duplicate"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => exportDoc(d, 'pdf')}
                        title="Export"
                      >
                        <Download className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => toggleArchive(d)}
                        title={d.status === 'archived' ? 'Unarchive' : 'Archive'}
                      >
                        <Archive className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => requestDelete(d)}
                        title="Delete"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmModal
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) remove(deleting)
          setDetailDoc(null)
        }}
        title="Delete document"
        message={`Permanently delete “${deleting?.title}”? This cannot be undone.`}
      />

      {detailDoc && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setDetailDoc(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-border bg-surface p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <h2 className="font-display text-xl font-semibold tracking-tight text-ink">
                {detailDoc.title}
              </h2>
              <button
                type="button"
                onClick={() => setDetailDoc(null)}
                className="rounded-lg p-1 text-text-2 hover:bg-surface-2"
                aria-label="Close details"
              >
                ×
              </button>
            </div>
            <div className="mt-3 flex flex-wrap gap-1">
              <Badge variant="outline">{detailDoc.type.replace(/-/g, ' ')}</Badge>
              <Badge
                variant={
                  detailDoc.status === 'published'
                    ? 'accent'
                    : detailDoc.status === 'archived'
                      ? 'amber'
                      : 'outline'
                }
              >
                {detailDoc.status}
              </Badge>
            </div>
            <dl className="mt-4 space-y-1 text-sm">
              <div className="flex gap-2">
                <dt className="w-20 font-semibold text-text-2">Author</dt>
                <dd>{detailDoc.author || '—'}</dd>
              </div>
              {detailDoc.institution ? (
                <div className="flex gap-2">
                  <dt className="w-20 font-semibold text-text-2">Institution</dt>
                  <dd>{detailDoc.institution}</dd>
                </div>
              ) : null}
              <div className="flex gap-2">
                <dt className="w-20 font-semibold text-text-2">Category</dt>
                <dd>{detailDoc.category}</dd>
              </div>
              <div className="flex gap-2">
                <dt className="w-20 font-semibold text-text-2">Tags</dt>
                <dd>{detailDoc.tags.join(', ') || '—'}</dd>
              </div>
              <div className="flex gap-2">
                <dt className="w-20 font-semibold text-text-2">Created</dt>
                <dd>{new Date(detailDoc.createdAt).toLocaleDateString()}</dd>
              </div>
              <div className="flex gap-2">
                <dt className="w-20 font-semibold text-text-2">Updated</dt>
                <dd>{new Date(detailDoc.updatedAt).toLocaleDateString()}</dd>
              </div>
            </dl>
            <h3 className="mt-4 font-display text-sm font-bold uppercase tracking-wide text-text-2">
              Content preview
            </h3>
            <div className="mt-1 max-h-64 overflow-y-auto rounded-xl border border-border bg-bg p-3 text-sm whitespace-pre-wrap">
              {docToPlainText(detailDoc.content) || 'No content yet.'}
            </div>
            <div className="mt-6 flex flex-wrap justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => router.push(`/editor/${detailDoc.id}`)}
              >
                Open in editor
              </Button>
              <Button variant="outline" size="sm" onClick={() => duplicate(detailDoc)}>
                Duplicate
              </Button>
              <Button variant="outline" size="sm" onClick={() => toggleArchive(detailDoc)}>
                {detailDoc.status === 'archived' ? 'Unarchive' : 'Archive'}
              </Button>
              <Button variant="outline" size="sm" onClick={() => requestDelete(detailDoc)}>
                Delete
              </Button>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={!!bulkDeleteTarget}
        onClose={() => setBulkDeleteTarget(null)}
        onConfirm={() => {
          bulkDeleteTarget?.forEach((d) => remove(d))
          setSelected(new Set())
          setBulkDeleteTarget(null)
        }}
        title="Delete documents"
        message={`Permanently delete ${bulkDeleteTarget?.length ?? 0} selected document(s)? This cannot be undone.`}
      />

      {renaming && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setRenaming(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-border bg-surface p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="mb-4 font-display text-xl font-semibold tracking-tight text-ink">
              Rename document
            </h2>
            <Input value={renameValue} onChange={(e) => setRenameValue(e.target.value)} autoFocus />
            <div className="mt-6 flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setRenaming(null)}>
                Cancel
              </Button>
              <Button size="sm" onClick={() => saveRename(renaming)}>
                Save
              </Button>
            </div>
          </div>
        </div>
      )}

      {createOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => !creating && setCreateOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-border bg-surface p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="mb-4 font-display text-xl font-semibold tracking-tight text-ink">
              Create document
            </h2>
            <div className="space-y-3">
              <label className="block text-xs font-bold uppercase tracking-wide text-text-2">
                Title
                <Input
                  value={createTitle}
                  onChange={(e) => setCreateTitle(e.target.value)}
                  placeholder="Untitled document"
                  className="mt-1"
                />
              </label>
              <label className="block text-xs font-bold uppercase tracking-wide text-text-2">
                Type
                <select
                  value={createType}
                  onChange={(e) => setCreateType(e.target.value as DocType)}
                  className="mt-1 w-full rounded-xl border border-border bg-bg px-3 py-2 text-sm font-semibold text-text"
                >
                  {ALL_DOC_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t.replace(/-/g, ' ')}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-xs font-bold uppercase tracking-wide text-text-2">
                Category
                <Input
                  value={createCategory}
                  onChange={(e) => setCreateCategory(e.target.value)}
                  className="mt-1"
                />
              </label>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCreateOpen(false)}
                disabled={creating}
              >
                Cancel
              </Button>
              <Button size="sm" onClick={submitCreate} disabled={creating}>
                {creating ? 'Creating…' : 'Create & open'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
