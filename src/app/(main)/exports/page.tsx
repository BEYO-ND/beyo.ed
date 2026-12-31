'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { FileText, FileType, Globe, FileCode, FileJson, FileOutput } from 'lucide-react'
import { api } from '@/lib/api'
import { contentToHtml, contentToMarkdown, downloadBlob, generateDocxBlob } from '@/lib/exporters'
import type { Document, ExportRecord } from '@/lib/types'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import Card from '@/components/ui/Card'
import EmptyState from '@/components/ui/EmptyState'
import { useToast } from '@/components/ui/Toast'

const FORMATS = [
  {
    id: 'pdf',
    label: 'PDF',
    icon: FileText,
    description: 'Open the print-ready A4 view, then choose “Save as PDF”.',
  },
  {
    id: 'docx',
    label: 'DOCX',
    icon: FileType,
    description: 'Generate a Word-compatible document.',
  },
  { id: 'html', label: 'HTML', icon: Globe, description: 'Export as self-contained HTML.' },
  { id: 'markdown', label: 'Markdown', icon: FileCode, description: 'Export as plain Markdown.' },
  {
    id: 'template-json',
    label: 'Template JSON',
    icon: FileJson,
    description: 'Export the attached template configuration as JSON.',
  },
] as const

type FormatId = (typeof FORMATS)[number]['id']

export default function ExportsPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [documents, setDocuments] = useState<Document[]>([])
  const [exports, setExports] = useState<ExportRecord[]>([])
  const [selectedDocId, setSelectedDocId] = useState<string>('')

  useEffect(() => {
    async function load() {
      const [docsRes, expRes] = await Promise.all([
        api.documents.list({ sort: 'updated' }),
        api.exports.list(),
      ])
      setDocuments(Array.isArray(docsRes) ? docsRes : [])
      setExports(Array.isArray(expRes) ? expRes : [])
      const first = Array.isArray(docsRes) ? docsRes : []
      if (first.length > 0) setSelectedDocId(first[0].id)
    }
    load()
  }, [])

  const selectedDoc = documents.find((d) => d.id === selectedDocId) ?? documents[0]

  async function handleExport(doc: Document, format: FormatId) {
    try {
      let fileName = `${doc.title.replace(/[^a-z0-9]+/gi, '-')}-${Date.now()}`
      if (format === 'pdf') {
        window.open(`/print/${doc.id}`, '_blank')
        await api.exports.create({
          docId: doc.id,
          docTitle: doc.title,
          format: 'pdf',
          fileName,
        } as any)
        toast('Print view opened — choose “Save as PDF”.')
        return
      }
      if (format === 'docx') {
        const result = await generateDocxBlob(doc.content as never)
        downloadBlob(result.blob, `${fileName}.docx`)
        await api.exports.create({
          docId: doc.id,
          docTitle: doc.title,
          format: 'docx',
          fileName: `${fileName}.docx`,
        } as any)
        toast('DOCX generated.')
        return
      }
      if (format === 'html') {
        const html = contentToHtml(doc.content as never)
        const blob = new Blob([html], { type: 'text/html' })
        downloadBlob(blob, `${fileName}.html`)
        await api.exports.create({
          docId: doc.id,
          docTitle: doc.title,
          format: 'html',
          fileName: `${fileName}.html`,
        } as any)
        toast('HTML exported.')
        return
      }
      if (format === 'markdown') {
        const md = contentToMarkdown(doc.content as never)
        const blob = new Blob([md], { type: 'text/markdown' })
        downloadBlob(blob, `${fileName}.md`)
        await api.exports.create({
          docId: doc.id,
          docTitle: doc.title,
          format: 'markdown',
          fileName: `${fileName}.md`,
        } as any)
        toast('Markdown exported.')
        return
      }
      if (format === 'template-json') {
        const json = JSON.stringify(
          { template: doc.templateId ?? null, doc: doc.content, meta: doc.meta },
          null,
          2
        )
        const blob = new Blob([json], { type: 'application/json' })
        downloadBlob(blob, `${fileName}.json`)
        await api.exports.create({
          docId: doc.id,
          docTitle: doc.title,
          format: 'template-json',
          fileName: `${fileName}.json`,
        } as any)
        toast('Template JSON exported.')
        return
      }
    } catch (e) {
      toast(`Export failed: ${String(e)}`, 'error')
    }
  }

  return (
    <div className="space-y-10">
      <div className="section-rule">
        <div>
          <p className="section-kicker">Output</p>
          <h1 className="page-title mt-3">Export &amp; Publishing</h1>
          <p className="page-lead">
            Export documents to PDF, DOCX, HTML, Markdown or template JSON, and keep track of
            outputs.
          </p>
        </div>
      </div>

      <Card>
        <div className="mb-5">
          <p className="section-kicker">Export</p>
          <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-ink">
            Export a document
          </h2>
          <p className="mt-1 text-sm text-text-2">
            Choose a document and format. PDF opens the print-ready view.
          </p>
        </div>
        <div className="mb-4">
          <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-text-2">
            Document
          </label>
          <select
            value={selectedDoc?.id ?? ''}
            onChange={(e) => setSelectedDocId(e.target.value)}
            className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm font-bold text-text"
          >
            {documents.map((d) => (
              <option key={d.id} value={d.id}>
                {d.title} ({d.type})
              </option>
            ))}
          </select>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {FORMATS.map((f) => {
            const Icon = f.icon
            return (
              <button
                key={f.id}
                type="button"
                disabled={!selectedDoc}
                onClick={() => selectedDoc && handleExport(selectedDoc, f.id)}
                className="rounded-2xl border border-border bg-surface p-4 text-left transition hover:border-accent hover:shadow-md disabled:opacity-50"
              >
                <span className="flex items-center gap-2">
                  <Icon className="h-5 w-5 text-accent" />
                  <span className="font-display font-semibold text-ink">{f.label}</span>
                </span>
                <span className="mt-2 block text-xs text-text-2">{f.description}</span>
              </button>
            )
          })}
        </div>
      </Card>

      <section>
        <div className="mb-5">
          <p className="section-kicker">History</p>
          <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-ink">
            Export history
          </h2>
        </div>
        {exports.length === 0 ? (
          <EmptyState title="No exports yet" description="Generated files will be tracked here." />
        ) : (
          <div className="overflow-hidden rounded-2xl border border-border bg-surface">
            <table className="w-full text-left text-sm">
              <thead className="bg-surface-2 text-xs uppercase tracking-wide text-text-2">
                <tr>
                  <th className="px-4 py-3">File</th>
                  <th className="px-4 py-3">Format</th>
                  <th className="px-4 py-3">Size</th>
                  <th className="px-4 py-3">Date</th>
                </tr>
              </thead>
              <tbody>
                {exports.map((e) => (
                  <tr key={e.id} className="border-t border-border">
                    <td className="px-4 py-3 font-bold text-text">{e.fileName}</td>
                    <td className="px-4 py-3">
                      <Badge variant="outline">{e.format}</Badge>
                    </td>
                    <td className="px-4 py-3 text-text-2">
                      {e.size ? `${(e.size / 1024).toFixed(1)} KB` : '—'}
                    </td>
                    <td className="px-4 py-3 text-text-2">
                      {new Date(e.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section>
        <div className="section-rule">
          <div>
            <p className="section-kicker">Publish</p>
            <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-ink">
              Publications
            </h2>
          </div>
          <Button variant="outline" size="sm" onClick={() => router.push('/publishing')}>
            <span className="inline-flex items-center gap-2">
              <FileOutput className="h-3.5 w-3.5" /> Publishing module
            </span>
          </Button>
        </div>
        <PublicationsSection />
      </section>
    </div>
  )
}

function PublicationsSection() {
  const [publications, setPublications] = useState<
    Array<{
      id: string
      title: string
      venue: string
      status: string
      doi?: string
      version: string
    }>
  >([])
  const [title, setTitle] = useState('')
  const [venue, setVenue] = useState('')
  const { toast } = useToast()

  useEffect(() => {
    api.publications
      .list()
      .then((r: any) => setPublications(Array.isArray(r) ? r : (r.publications ?? [])))
      .catch(() => undefined)
  }, [])

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) return
    try {
      const res: any = await api.publications.create({ docId: '', title, venue, status: 'draft' })
      setPublications(Array.isArray(res) ? res : (res.publications ?? []))
      setTitle('')
      setVenue('')
      toast('Publication submitted for review.')
    } catch {
      toast('Could not submit publication.', 'error')
    }
  }

  return (
    <Card>
      <h3 className="mb-4 font-display font-semibold text-ink">Submit for publication</h3>
      <form onSubmit={submit} className="grid gap-4 md:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-text-2">
            Title
          </label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm font-bold text-text"
            required
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-text-2">
            Venue
          </label>
          <input
            value={venue}
            onChange={(e) => setVenue(e.target.value)}
            className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm font-bold text-text"
          />
        </div>
        <div className="flex items-end">
          <Button type="submit">Submit</Button>
        </div>
      </form>
      {publications.length > 0 && (
        <ul className="mt-6 space-y-2">
          {publications.map((p) => (
            <li
              key={p.id}
              className="flex items-center justify-between rounded-xl border border-border p-3"
            >
              <div>
                <p className="font-bold text-text">{p.title}</p>
                <p className="text-xs text-text-2">
                  {p.venue} · v{p.version}
                </p>
              </div>
              <Badge variant={p.status === 'published' ? 'accent' : 'outline'}>{p.status}</Badge>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
