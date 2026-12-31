'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { ArrowRight, BookMarked, Plus, Quote, Trash2 } from 'lucide-react'
import { api, CITATION_STYLES } from '@/lib/api'
import { createDocument } from '@/lib/createDoc'
import { buildCitationGroups, generateBibliography, type BibliographyEntry } from '@/lib/citations'
import { computeCitationNumbers } from '@/lib/numbering'
import { ACADEMIC_DOC_TYPES } from '@/lib/types'
import type { CitationStyleId, Document, DocType, Publication, Reference } from '@/lib/types'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import Card from '@/components/ui/Card'
import Input from '@/components/ui/Input'
import { useToast } from '@/components/ui/Toast'

export default function PublishingPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [documents, setDocuments] = useState<Document[]>([])
  const [references, setReferences] = useState<Reference[]>([])
  const [publications, setPublications] = useState<Publication[]>([])
  const [citations, setCitations] = useState<
    Array<{ id: string; referenceId: string; docId?: string; quote?: string; page?: number }>
  >([])
  const [loading, setLoading] = useState(true)
  const [citationDocId, setCitationDocId] = useState('')
  const [citationRefId, setCitationRefId] = useState('')
  const [citationQuote, setCitationQuote] = useState('')
  const [citationPage, setCitationPage] = useState('')
  const [style, setStyle] = useState<CitationStyleId>('apa')
  const [refForm, setRefForm] = useState({
    type: 'book',
    title: '',
    authors: '',
    year: '',
    publisher: '',
    doi: '',
    url: '',
    verified: true,
  })

  useEffect(() => {
    async function load() {
      try {
        const [docsRes, refsRes, pubsRes, citesRes] = await Promise.all([
          api.documents.list({ sort: 'updated' }),
          api.references.list(),
          api.publications.list(),
          api.citations.list(),
        ])
        setDocuments(Array.isArray(docsRes) ? docsRes : [])
        setReferences(Array.isArray(refsRes) ? refsRes : ((refsRes as any).references ?? []))
        setPublications(Array.isArray(pubsRes) ? pubsRes : ((pubsRes as any).publications ?? []))
        setCitations(Array.isArray(citesRes) ? citesRes : ((citesRes as any).citations ?? []))
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const academicDocs = useMemo(
    () => documents.filter((d) => ACADEMIC_DOC_TYPES.includes(d.type)),
    [documents]
  )

  const citedRefIds = useMemo(() => {
    const ids = citations
      .filter((c) => !c.docId || c.docId === citationDocId)
      .map((c) => c.referenceId)
    return Array.from(new Set(ids))
  }, [citations, citationDocId])

  const citedRefs = useMemo(
    () => references.filter((r) => citedRefIds.includes(r.id)),
    [references, citedRefIds]
  )

  const numbers = useMemo(
    () => computeCitationNumbers(references, citedRefIds),
    [references, citedRefIds]
  )
  const groups = useMemo(
    () => buildCitationGroups(references, style, citedRefIds),
    [references, style, citedRefIds]
  )
  const bibliography: BibliographyEntry[] = useMemo(
    () =>
      generateBibliography(
        citedRefs,
        style,
        citedRefs.map((_, i) => i)
      ),
    [citedRefs, style, citedRefIds]
  )
  const bibText = useMemo(() => {
    const lines = bibliography.map((e) => e.text)
    if (style === 'ieee') {
      let n = 1
      const out = bibliography.map((e) => {
        const cleaned = e.text.replace(/^\[\d+\]\s*/, '')
        const final = cleaned.replace(/^\[(\d+)\]/, (_, i) => `[${n}]`)
        n += 1
        return final
      })
      return out.join('\n\n')
    }
    return lines.join('\n\n')
  }, [bibliography, style])

  async function addReference() {
    try {
      const authors = refForm.authors
        .split(',')
        .map((a) => a.trim())
        .filter(Boolean)
      await api.references.create({
        type: refForm.type as Reference['type'],
        title: refForm.title,
        authors,
        year: Number(refForm.year) || new Date().getFullYear(),
        publisher: refForm.publisher || undefined,
        doi: refForm.doi || undefined,
        url: refForm.url || undefined,
        verified: refForm.verified,
        citationKey: `ref-${Date.now().toString(36)}`,
      })
      setReferences((prev) => [
        ...prev,
        {
          id: `tmp-${Date.now()}`,
          type: refForm.type as Reference['type'],
          title: refForm.title,
          authors,
          year: Number(refForm.year) || new Date().getFullYear(),
          verified: refForm.verified,
          citationKey: '',
          createdAt: Date.now(),
        },
      ])
      setRefForm({
        type: 'book',
        title: '',
        authors: '',
        year: '',
        publisher: '',
        doi: '',
        url: '',
        verified: true,
      })
      toast('Reference added.')
    } catch {
      toast('Could not add the reference.', 'error')
    }
  }

  async function deleteReference(id: string) {
    try {
      await api.references.remove(id)
      setReferences((prev) => prev.filter((r) => r.id !== id))
    } catch {
      toast('Could not delete the reference.', 'error')
    }
  }

  async function insertCitation() {
    if (!citationRefId) return
    try {
      const created = await api.citations.create({
        referenceId: citationRefId,
        docId: citationDocId || undefined,
        quote: citationQuote || undefined,
        page: citationPage ? Number(citationPage) : undefined,
      })
      setCitations((prev) => [
        {
          id: (created as any).citation?.id ?? (created as any).id,
          referenceId: citationRefId,
          docId: citationDocId || undefined,
          quote: citationQuote || undefined,
          page: citationPage ? Number(citationPage) : undefined,
        },
        ...prev,
      ])
      toast('Citation inserted.')
    } catch {
      toast('Could not insert the citation.', 'error')
    }
  }

  return (
    <div className="space-y-10">
      <div className="section-rule">
        <div>
          <p className="section-kicker">Research &amp; citations</p>
          <h1 className="page-title mt-3">Academic Publishing</h1>
          <p className="page-lead">
            Manage research papers, references and citations with a clean, publication-ready
            workflow.
          </p>
        </div>
        <Button
          onClick={async () => {
            try {
              const doc = await createDocument({ type: 'research-paper' })
              router.push(`/editor/${doc.id}`)
            } catch {
              toast('Could not create the document.', 'error')
            }
          }}
        >
          <span className="inline-flex items-center gap-2">
            <Plus className="h-4 w-4" /> New research paper
          </span>
        </Button>
      </div>

      {/* Academic document types */}
      <section>
        <div className="mb-5">
          <p className="section-kicker">Formats</p>
          <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-ink">
            Academic document types
          </h2>
          <p className="mt-1 text-sm text-text-2">
            Start from a structure suited to your paper or thesis.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {ACADEMIC_DOC_TYPES.map((t) => (
            <motion.button
              key={t}
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={async () => {
                try {
                  const doc = await createDocument({ type: t })
                  router.push(`/editor/${doc.id}`)
                } catch {
                  toast('Could not create the document.', 'error')
                }
              }}
              className="group rounded-2xl border border-border bg-surface p-4 text-left transition hover:border-accent hover:shadow-md"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-dark text-white">
                <BookMarked className="h-5 w-5" />
              </span>
              <span className="mt-3 block text-sm font-bold text-text group-hover:text-accent">
                {t.replace(/-/g, ' ')}
              </span>
            </motion.button>
          ))}
        </div>
      </section>

      {/* References */}
      <section>
        <div className="section-rule">
          <div>
            <p className="section-kicker">Sources</p>
            <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-ink">
              Reference library
            </h2>
            <p className="mt-1 text-sm text-text-2">
              Keep your sources organized and ready to cite.
            </p>
          </div>
          <Badge variant="outline">{references.length} saved</Badge>
        </div>
        <Card className="mb-6">
          <h3 className="mb-4 font-display font-semibold text-ink">Add reference</h3>
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-text-2">
                Type
              </label>
              <select
                value={refForm.type}
                onChange={(e) => setRefForm({ ...refForm, type: e.target.value })}
                className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm font-bold text-text"
              >
                <option value="book">Book</option>
                <option value="journal">Journal article</option>
                <option value="conference">Conference paper</option>
                <option value="website">Website</option>
                <option value="techreport">Technical report</option>
                <option value="thesis">Thesis</option>
                <option value="dissertation">Dissertation</option>
                <option value="report">Report</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-text-2">
                Title
              </label>
              <Input
                value={refForm.title}
                onChange={(e) => setRefForm({ ...refForm, title: e.target.value })}
                placeholder="Paper title"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-text-2">
                Year
              </label>
              <Input
                type="number"
                value={refForm.year}
                onChange={(e) => setRefForm({ ...refForm, year: e.target.value })}
                placeholder="2026"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-text-2">
                Authors (comma separated)
              </label>
              <Input
                value={refForm.authors}
                onChange={(e) => setRefForm({ ...refForm, authors: e.target.value })}
                placeholder="Doe, J., Smith, A."
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-text-2">
                Publisher
              </label>
              <Input
                value={refForm.publisher}
                onChange={(e) => setRefForm({ ...refForm, publisher: e.target.value })}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-text-2">
                DOI / URL
              </label>
              <Input
                value={refForm.doi}
                onChange={(e) => setRefForm({ ...refForm, doi: e.target.value })}
                placeholder="10.xxxx/xxxx or https://…"
              />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-3">
            <label className="flex items-center gap-2 text-sm font-bold text-text">
              <input
                type="checkbox"
                checked={refForm.verified}
                onChange={(e) => setRefForm({ ...refForm, verified: e.target.checked })}
                className="h-4 w-4 accent-green"
              />
              Metadata verified (peer-reviewed / publisher confirmed)
            </label>
            <Button size="sm" onClick={addReference}>
              Add to library
            </Button>
          </div>
        </Card>

        {references.length > 0 && (
          <div className="grid gap-3 md:grid-cols-2">
            {references.map((r) => (
              <div key={r.id} className="rounded-2xl border border-border bg-surface p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-display font-semibold text-ink">{r.title}</p>
                    <p className="text-xs font-semibold text-text-2">
                      {r.authors.join(', ') || 'Unknown author'} · {r.year}
                    </p>
                  </div>
                  <Badge variant={r.verified ? 'accent' : 'outline'}>
                    {r.verified ? 'verified' : 'manual'}
                  </Badge>
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <Button size="sm" variant="outline" onClick={() => deleteReference(r.id)}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Citations + bibliography */}
      <section>
        <h2 className="mb-4 font-display text-xl font-semibold tracking-tight text-ink">
          Citations &amp; bibliography
        </h2>
        <Card>
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-text-2">
                Document
              </label>
              <select
                value={citationDocId}
                onChange={(e) => setCitationDocId(e.target.value)}
                className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm font-bold text-text"
              >
                <option value="">— global citations —</option>
                {documents.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-text-2">
                Reference
              </label>
              <select
                value={citationRefId}
                onChange={(e) => setCitationRefId(e.target.value)}
                className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm font-bold text-text"
              >
                <option value="">Select reference…</option>
                {references.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.authors[0] ?? 'Anonymous'} ({r.year}) — {r.title}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-end gap-2">
              <div className="flex-1">
                <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-text-2">
                  Quote / page
                </label>
                <Input
                  value={citationQuote}
                  onChange={(e) => setCitationQuote(e.target.value)}
                  placeholder="Optional quote"
                />
              </div>
              <div className="w-24">
                <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-text-2">
                  Page
                </label>
                <Input
                  type="number"
                  value={citationPage}
                  onChange={(e) => setCitationPage(e.target.value)}
                  placeholder="—"
                />
              </div>
              <Button size="sm" onClick={insertCitation} disabled={!citationRefId}>
                Insert citation
              </Button>
            </div>
          </div>
          <div className="mt-4">
            <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-text-2">
              Citation style
            </label>
            <div className="flex flex-wrap gap-2">
              {CITATION_STYLES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setStyle(s.id as CitationStyleId)}
                  className={`rounded-xl border-2 px-3 py-1.5 text-xs font-bold ${style === s.id ? 'border-accent bg-accent-soft text-accent' : 'border-border text-text-2'}`}
                >
                  {s.fullName}
                </button>
              ))}
            </div>
          </div>
        </Card>

        <Card className="mt-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-display font-semibold text-ink">
              Generated bibliography ({style.toUpperCase()})
            </h3>
            <Badge variant="outline">{bibliography.length} entries</Badge>
          </div>
          {bibliography.length === 0 ? (
            <p className="text-sm text-text-2">Cite a reference to generate a bibliography.</p>
          ) : (
            <pre className="max-h-72 overflow-auto rounded-2xl border border-border bg-surface-2 p-4 text-sm font-medium whitespace-pre-wrap text-text">
              {bibText}
            </pre>
          )}
        </Card>
      </section>

      {/* Publications */}
      <section>
        <h2 className="mb-4 font-display text-xl font-semibold tracking-tight text-ink">
          Publications
        </h2>
        {publications.length === 0 ? (
          <EmptyStateLike>
            No publications yet — submit a document for review from the publishing workflow.
          </EmptyStateLike>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {publications.map((p) => (
              <Card key={p.id}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-display font-semibold text-ink">{p.title}</p>
                    <p className="text-xs font-semibold text-text-2">
                      {p.venue} · v{p.version}
                    </p>
                  </div>
                  <Badge variant={p.status === 'published' ? 'accent' : 'outline'}>
                    {p.status}
                  </Badge>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

function EmptyStateLike({ children }: { children: React.ReactNode }) {
  return <p className="text-sm text-text-2">{children}</p>
}
