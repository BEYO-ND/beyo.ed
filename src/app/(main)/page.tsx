'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  BookMarked,
  BookOpen,
  FileText,
  FilePlus2,
  Plus,
  Clock,
  Layers,
} from 'lucide-react'
import { api } from '@/lib/api'
import { createDocument, QUICK_CREATE_PRESETS } from '@/lib/createDoc'
import type { Document, ExportRecord, Publication, Template } from '@/lib/types'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import Card from '@/components/ui/Card'
import EmptyState from '@/components/ui/EmptyState'
import { useToast } from '@/components/ui/Toast'

function formatDate(ts: number): string {
  return new Date(ts).toLocaleDateString()
}

function timeAgo(ts: number): string {
  const diff = Date.now() - ts
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 30) return `${days}d ago`
  return formatDate(ts)
}

export default function Dashboard() {
  const router = useRouter()
  const { toast } = useToast()
  const [documents, setDocuments] = useState<Document[]>([])
  const [templates, setTemplates] = useState<Template[]>([])
  const [exports, setExports] = useState<ExportRecord[]>([])
  const [publications, setPublications] = useState<Publication[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const [docsRes, tplRes, expRes, pubRes] = await Promise.all([
          api.documents.list({ sort: 'updated' }),
          api.templates.list(),
          api.exports.list(),
          api.publications.list(),
        ])
        if (cancelled) return
        setDocuments(Array.isArray(docsRes) ? docsRes : [])
        setTemplates(Array.isArray(tplRes) ? tplRes : [])
        setExports(Array.isArray(expRes) ? expRes : [])
        setPublications(Array.isArray(pubRes) ? pubRes : [])
      } catch {
        if (!cancelled) toast('Could not load your workspace data.', 'error')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [toast])

  const stats = useMemo(() => {
    const drafts = documents.filter((d) => d.status === 'draft').length
    const published = documents.filter((d) => d.status === 'published').length
    const educational = documents.filter(
      (d) =>
        d.type.startsWith('educational-') ||
        [
          'textbook',
          'worksheet',
          'lesson-notes',
          'lecture-notes',
          'question-paper',
          'mock-examination',
          'marking-scheme',
          'assessment-document',
          'curriculum-document',
          'course-material',
          'educational-report',
          'teacher-guide',
          'student-guide',
          'study-guide',
          'revision-book',
          'practice-exercises',
          'learning-activity',
          'student-handout',
          'educational-guide',
          'examination-paper',
          'answer-sheet',
          'reference-book',
          'educational-article',
          'learning-resource',
          'model-paper',
        ].includes(d.type)
    ).length
    const academic = documents.length - educational
    const favorites = documents.filter((d) => d.favorites).length
    const totalWords = documents.reduce((sum, d) => {
      let words = 0
      const walk = (node: unknown) => {
        if (Array.isArray(node)) return node.forEach(walk)
        if (node && typeof node === 'object') {
          const obj = node as Record<string, unknown>
          if (obj.type === 'text' && typeof obj.text === 'string') {
            words += obj.text.trim().split(/\s+/).filter(Boolean).length
          }
          if (obj.content) walk(obj.content)
        }
      }
      walk(d.content)
      return sum + words
    }, 0)
    return {
      total: documents.length,
      drafts,
      published,
      educational,
      academic,
      favorites,
      words: totalWords,
    }
  }, [documents])

  async function quickCreate(type: Parameters<typeof createDocument>[0]['type']) {
    try {
      const doc = await createDocument({ type })
      toast('Document created — happy writing!')
      router.push(`/editor/${doc.id}`)
    } catch {
      toast('Could not create the document. Is the local database running?', 'error')
    }
  }

  return (
    <div className="space-y-10">
      {/* Hero */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="relative overflow-hidden rounded-3xl border border-[#1a4a40] bg-[#0a3d33] text-white"
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_80%_10%,rgba(46,207,147,0.22),transparent_60%),radial-gradient(ellipse_50%_50%_at_10%_90%,rgba(255,255,255,0.06),transparent_60%)]" />
        <div className="relative grid gap-8 p-8 md:p-10 lg:grid-cols-12 lg:gap-10 lg:p-12">
          <div className="lg:col-span-7">
            <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-emerald-200/80">
              <span className="inline-block h-px w-5 bg-emerald-300/70" />
              Your education workspace
            </p>
            <h1 className="mt-5 font-display text-4xl font-bold leading-[1.06] tracking-[-0.02em] text-white sm:text-5xl lg:text-[3.5rem]">
              Create knowledge that
              <span className="block text-emerald-200/90">looks as good as it reads.</span>
            </h1>
            <p className="mt-5 max-w-xl text-[15px] leading-7 text-white/75">
              Write textbooks, research papers, worksheets and guides in one calm, professional
              studio. Everything stays local — your work, your machine, your pace.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button variant="primary" size="lg" onClick={() => quickCreate('research-paper')}>
                <span className="inline-flex items-center gap-2">
                  <FilePlus2 className="h-4 w-4" /> New Research Paper
                </span>
              </Button>
              <button
                type="button"
                onClick={() => quickCreate('textbook')}
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                <BookOpen className="h-4 w-4" /> New Textbook
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 lg:flex lg:items-end">
            <div className="grid w-full grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/15 bg-white/10">
              {[
                { label: 'Documents', value: stats.total, note: 'in your library' },
                { label: 'Published', value: stats.published, note: 'ready to share' },
                { label: 'Drafts', value: stats.drafts, note: 'in progress' },
                {
                  label: 'Words written',
                  value: stats.words.toLocaleString(),
                  note: 'across all docs',
                },
              ].map((s) => (
                <div key={s.label} className="bg-[#0a3d33]/60 p-5 backdrop-blur-sm">
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/55">
                    {s.label}
                  </p>
                  <p className="mt-2 font-display text-3xl font-bold tracking-tight text-white">
                    {s.value}
                  </p>
                  <p className="mt-1 text-[11px] text-white/50">{s.note}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="relative border-t border-white/10 px-8 py-4 md:px-10 lg:px-12">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[11px] font-medium tracking-wide text-white/55">
            <span className="inline-flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
              Local-first &amp; private
            </span>
            <span>SQLite storage</span>
            <span>Offline friendly</span>
            <span className="hidden sm:inline">PDF · DOCX · HTML export</span>
          </div>
        </div>
      </motion.section>

      {/* Quick create */}
      <section>
        <div className="section-rule">
          <div>
            <p className="section-kicker">Start writing</p>
            <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-ink md:text-[2rem]">
              Quick create
            </h2>
            <p className="mt-1 text-sm text-text-2">
              Pick a format and begin — structure is ready for you.
            </p>
          </div>
          <Link
            href="/library"
            className="hidden items-center gap-1.5 text-sm font-semibold text-accent transition hover:text-accent-strong sm:inline-flex"
          >
            Open library <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {QUICK_CREATE_PRESETS.slice(0, 12).map((p, i) => (
            <motion.button
              key={p.type}
              type="button"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: Math.min(i * 0.02, 0.25) }}
              onClick={() => quickCreate(p.type)}
              className="group flex items-start gap-4 rounded-2xl border border-border bg-surface p-4 text-left shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-md"
            >
              <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent ring-1 ring-accent/10 transition group-hover:bg-accent group-hover:text-white">
                <FilePlus2 className="h-[18px] w-[18px]" />
              </span>
              <span className="min-w-0">
                <span className="block text-[14px] font-semibold text-text group-hover:text-ink">
                  {p.label}
                </span>
                <span className="mt-1 block text-[12px] leading-relaxed text-text-2">
                  {p.description}
                </span>
              </span>
            </motion.button>
          ))}
        </div>
        <div className="mt-4 flex sm:hidden">
          <Link
            href="/library"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent"
          >
            Open library <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Recent documents */}
      <section>
        <div className="section-rule">
          <div>
            <p className="section-kicker">Your work</p>
            <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-ink md:text-[2rem]">
              Recent documents
            </h2>
            <p className="mt-1 text-sm text-text-2">Pick up where you left off.</p>
          </div>
          <Link
            href="/library"
            className="hidden items-center gap-1.5 text-sm font-semibold text-accent transition hover:text-accent-strong sm:inline-flex"
          >
            My Library <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <Card>
            <div className="flex items-center gap-3 text-sm text-text-2">
              <span className="h-4 w-4 animate-spin rounded-full border border-border border-t-accent" />
              Loading your workspace…
            </div>
          </Card>
        ) : documents.length === 0 ? (
          <EmptyState
            title="No documents yet"
            description="Create your first research paper, textbook or worksheet to get started."
            action={
              <Button onClick={() => quickCreate('research-paper')}>
                <span className="inline-flex items-center gap-2">
                  <Plus className="h-4 w-4" /> Create a document
                </span>
              </Button>
            }
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {[...documents]
              .sort((a, b) => b.updatedAt - a.updatedAt)
              .slice(0, 6)
              .map((d, i) => (
                <motion.div
                  key={d.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: i * 0.03 }}
                >
                  <Link
                    href={`/editor/${d.id}`}
                    className="group flex h-full flex-col rounded-2xl border border-border bg-surface p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-accent/35 hover:shadow-md"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-display text-[1.2rem] font-semibold leading-snug tracking-tight text-ink group-hover:text-accent-strong">
                          {d.title}
                        </p>
                        <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-text-3">
                          {d.type.replace(/-/g, ' ')}{' '}
                          <span className="mx-1 text-border-strong">·</span> {d.category}
                        </p>
                      </div>
                      <Badge
                        variant={
                          d.status === 'published'
                            ? 'accent'
                            : d.status === 'draft'
                              ? 'outline'
                              : 'amber'
                        }
                      >
                        {d.status}
                      </Badge>
                    </div>
                    <div className="mt-auto flex items-center justify-between gap-3 border-t border-border pt-4 mt-5 text-[12px] text-text-2">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-text-3" />
                        Edited {timeAgo(d.updatedAt)}
                      </span>
                      <span className="inline-flex items-center gap-1 font-medium text-accent opacity-0 transition group-hover:opacity-100">
                        Continue editing <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </Link>
                </motion.div>
              ))}
          </div>
        )}
      </section>

      {/* Overview panels */}
      <section>
        <div className="section-rule">
          <div>
            <p className="section-kicker">At a glance</p>
            <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-ink md:text-[2rem]">
              Studio overview
            </h2>
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-soft text-accent">
                  <Layers className="h-4 w-4" />
                </span>
                <h3 className="font-display text-lg font-semibold text-ink">Saved templates</h3>
              </div>
              <Link href="/templates" className="text-xs font-semibold text-accent hover:underline">
                View all
              </Link>
            </div>
            {templates.length === 0 ? (
              <p className="text-sm leading-relaxed text-text-2">
                No templates saved yet. Create one to speed up your next document.
              </p>
            ) : (
              <ul className="space-y-2">
                {templates.slice(0, 5).map((t) => (
                  <li
                    key={t.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-border bg-bg-warm/50 px-3.5 py-3"
                  >
                    <span className="truncate text-sm font-medium text-text">{t.name}</span>
                    {t.isDefault && <Badge variant="accent">Default</Badge>}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-soft text-accent">
                  <FileText className="h-4 w-4" />
                </span>
                <h3 className="font-display text-lg font-semibold text-ink">Recently exported</h3>
              </div>
              <Link href="/exports" className="text-xs font-semibold text-accent hover:underline">
                Exports
              </Link>
            </div>
            {exports.length === 0 ? (
              <p className="text-sm leading-relaxed text-text-2">
                Nothing exported yet — your PDF, DOCX and HTML outputs will appear here.
              </p>
            ) : (
              <ul className="space-y-2">
                {exports.slice(0, 5).map((e) => (
                  <li
                    key={e.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-border bg-bg-warm/50 px-3.5 py-3"
                  >
                    <span className="truncate text-sm font-medium text-text">{e.fileName}</span>
                    <Badge variant="outline">{e.format}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-soft text-accent">
                  <BookMarked className="h-4 w-4" />
                </span>
                <h3 className="font-display text-lg font-semibold text-ink">Publications</h3>
              </div>
              <Link
                href="/publishing"
                className="text-xs font-semibold text-accent hover:underline"
              >
                Publishing
              </Link>
            </div>
            {publications.length === 0 ? (
              <p className="text-sm leading-relaxed text-text-2">
                No publications yet. When you publish a document, it will show up here.
              </p>
            ) : (
              <ul className="space-y-2">
                {publications.slice(0, 5).map((p) => (
                  <li
                    key={p.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-border bg-bg-warm/50 px-3.5 py-3"
                  >
                    <span className="truncate text-sm font-medium text-text">{p.title}</span>
                    <Badge variant={p.status === 'published' ? 'accent' : 'outline'}>
                      {p.status}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>

      <footer className="border-t border-border pt-6">
        <div className="flex flex-col gap-2 text-[12px] text-text-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-medium text-text-2">
            <span className="font-display text-[15px] font-semibold text-ink">
              Beyon<span className="text-accent">.ed</span>
            </span>
            <span className="mx-2 text-border-strong">·</span>
            Education &amp; Publication Studio
          </p>
          <p>Local-first · SQLite · offline friendly</p>
        </div>
      </footer>
    </div>
  )
}
