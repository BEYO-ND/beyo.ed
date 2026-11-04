'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { BookOpen, Copy, FileText, Pencil, Plus, Printer, Trash2, Sparkles } from 'lucide-react'
import type { Book, Template } from '@/lib/types'
import {
  createBook,
  deleteBook,
  duplicateBook,
  loadStore,
} from '@/lib/store'
import BookCover from '@/components/books/BookCover'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'

export default function Dashboard() {
  const router = useRouter()
  const [ready, setReady] = useState(false)
  const [books, setBooks] = useState<Book[]>([])
  const [templates, setTemplates] = useState<Template[]>([])
  const [pickerOpen, setPickerOpen] = useState(false)

  useEffect(() => {
    const data = loadStore()
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate from localStorage
    setBooks(data.books)
    setTemplates(data.templates)
    setReady(true)
  }, [])

  const defaultTemplate = useMemo(
    () => templates.find((t) => t.isDefault) ?? templates[0],
    [templates]
  )

  function refresh() {
    const data = loadStore()
    setBooks([...data.books])
    setTemplates([...data.templates])
  }

  const templatesForPicker = ready ? templates : []

  return (
    <div className="min-h-screen bg-gray-100">
      {/* top bar */}
      <header className="sticky top-0 z-30 border-b-2 border-black bg-white/95 backdrop-blur">
        <div className="container mx-auto flex items-center justify-between px-6 py-3">
          <Link href="/" className="flex items-center gap-3">
            <div className="text-2xl font-display font-bold tracking-widest text-black">
              BEY<span className="text-green">O</span>ND
            </div>
            <div className="hidden text-sm font-semibold text-gray-800 sm:block">
              Papers &amp; Books Studio
            </div>
          </Link>
          <nav className="flex items-center gap-2">
            <Link
              href="/templates"
              className="rounded-lg px-3 py-2 text-sm font-bold text-gray-800 hover:bg-gray-100"
            >
              Templates
            </Link>
            <Link
              href="/perimeter"
              className="hidden rounded-lg px-3 py-2 text-sm font-bold text-gray-800 hover:bg-gray-100 sm:block"
            >
              Lessons
            </Link>
            <Button
              variant="green"
              size="sm"
              onClick={() => setPickerOpen(true)}
            >
              <span className="inline-flex items-center gap-2">
                <Plus className="h-4 w-4" /> New
              </span>
            </Button>
          </nav>
        </div>
      </header>

      <main className="container mx-auto px-6 py-10">
        {/* hero */}
        <motion.section
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="mb-10 flex flex-col gap-6 rounded-2xl border-2 border-black bg-white p-8 md:flex-row md:items-center md:justify-between"
        >
          <div>
            <h1 className="text-3xl font-display font-bold text-black md:text-4xl">
              Create educational papers &amp; books
            </h1>
            <p className="mt-2 max-w-2xl text-gray-800">
              Design an illustrated cover, add exercises in Sinhala &amp; English,
              and save your styling as a reusable template — a default template is
              always ready to go.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button variant="green" onClick={() => setPickerOpen(true)}>
              <span className="inline-flex items-center gap-2">
                <BookOpen className="h-5 w-5" /> New Book
              </span>
            </Button>
            <Button variant="red" onClick={() => setPickerOpen(true)}>
              <span className="inline-flex items-center gap-2">
                <FileText className="h-5 w-5" /> New Paper
              </span>
            </Button>
          </div>
        </motion.section>

        {/* library */}
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-display font-bold text-black">My Library</h2>
          <span className="text-sm text-gray-800">
            {books.length} item{books.length === 1 ? '' : 's'} · saved in this browser
          </span>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {/* new / create card */}
          <button
            onClick={() => setPickerOpen(true)}
            className="group flex min-h-[380px] flex-col items-center justify-center gap-4 rounded-2xl border-4 border-dashed border-gray-200 bg-white/60 p-6 text-gray-800 transition hover:border-green hover:bg-green/5"
          >
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-green/10 text-green transition group-hover:scale-110">
              <Plus className="h-8 w-8" />
            </span>
            <span className="font-display text-lg font-bold text-black">Create new</span>
            <span className="text-center text-sm">
              Start from the default template or pick another saved template
            </span>
            {defaultTemplate && (
              <Badge variant="green">Default: {defaultTemplate.name}</Badge>
            )}
          </button>

          {ready &&
            books.map((book) => (
              <BookCard
                key={book.id}
                book={book}
                onOpen={() => router.push(`/builder/${book.id}`)}
                onPrint={() => router.push(`/print/${book.id}`)}
                onDuplicate={() => {
                  duplicateBook(book.id)
                  refresh()
                }}
                onDelete={() => {
                  if (confirm(`Delete “${book.title}”?`)) {
                    deleteBook(book.id)
                    refresh()
                  }
                }}
              />
            ))}
        </div>
      </main>

      {pickerOpen && (
        <TemplatePicker
          templates={templatesForPicker}
          onClose={() => setPickerOpen(false)}
          onPick={(tpl, kind) => {
            const t = { ...tpl, sampleKind: kind }
            const book = createBook(t)
            setPickerOpen(false)
            router.push(`/builder/${book.id}`)
          }}
        />
      )}

      <footer className="container mx-auto px-6 py-8 text-center text-gray-800">
        © 2026 BEYOND Education · Papers &amp; Books Studio
      </footer>
    </div>
  )
}

/* ─────────────────────────── book card ─────────────────────────── */

function BookCard({
  book,
  onOpen,
  onPrint,
  onDuplicate,
  onDelete,
}: {
  book: Book
  onOpen: () => void
  onPrint: () => void
  onDuplicate: () => void
  onDelete: () => void
}) {
  return (
    <div className="flex min-h-[380px] flex-col overflow-hidden rounded-2xl border-2 border-black bg-white shadow-[0_4px_0_rgba(0,0,0,1)] transition hover:-translate-y-1">
      <button onClick={onOpen} className="relative block aspect-[210/297] w-full overflow-hidden border-b-2 border-black">
        <BookCover cover={book.cover} />
      </button>
      <div className="flex grow flex-col gap-2 p-4">
        <div className="flex items-center justify-between">
          <Badge variant={book.kind === 'book' ? 'green' : 'red'}>{book.kind === 'book' ? 'Book' : 'Paper'}</Badge>
          <span className="text-xs text-gray-500">
            {new Date(book.updatedAt).toLocaleDateString()}
          </span>
        </div>
        <h3 className="line-clamp-2 font-display font-bold text-black">{book.title}</h3>
        <p className="text-sm text-gray-800">{book.grade}</p>
        <div className="mt-auto flex gap-2 pt-2">
          <Button variant="black" size="sm" className="grow" onClick={onOpen}>
            <span className="inline-flex items-center gap-1 text-xs">
              <Pencil className="h-3.5 w-3.5" /> Edit
            </span>
          </Button>
          <Button variant="outline" size="sm" onClick={onPrint} title="Print / PDF">
            <Printer className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="sm" onClick={onDuplicate} title="Duplicate">
            <Copy className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="sm" onClick={onDelete} title="Delete" className="hover:bg-red hover:text-white">
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}

/* ─────────────────────────── template picker ────────────────────── */

function TemplatePicker({
  templates,
  onClose,
  onPick,
}: {
  templates: Template[]
  onClose: () => void
  onPick: (t: Template, kind: Book['kind']) => void
}) {
  const [kind, setKind] = useState<'book' | 'paper'>('book')
  const sorted = [...templates].sort((a, b) => Number(b.isDefault) - Number(a.isDefault))
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={onClose}>
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border-2 border-black bg-white"
      >
        <div className="flex items-center justify-between border-b-2 border-black px-6 py-4">
          <h3 className="text-lg font-display font-bold">Choose a template</h3>
          <div className="flex overflow-hidden rounded-lg border-2 border-black">
            {(['book', 'paper'] as const).map((k) => (
              <button
                key={k}
                onClick={() => setKind(k)}
                className={`px-4 py-1.5 text-sm font-bold capitalize ${
                  kind === k ? 'bg-black text-white' : 'bg-white text-black'
                }`}
              >
                {k}
              </button>
            ))}
          </div>
        </div>
        <div className="grow overflow-y-auto p-6">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {sorted.map((tpl) => (
              <button
                key={tpl.id}
                onClick={() => onPick(tpl, kind)}
                className="group rounded-xl border-2 border-gray-200 p-2 text-left transition hover:border-green hover:shadow-md"
              >
                <div className="relative aspect-[210/297] overflow-hidden rounded-lg border border-gray-200">
                  <BookCover cover={{ ...tpl.cover, title: tpl.cover.title }} />
                  {tpl.isDefault && (
                    <span className="absolute left-1 top-1 inline-flex items-center gap-1 rounded-full bg-green px-2 py-0.5 text-[10px] font-bold text-white shadow">
                      <Sparkles className="h-3 w-3" /> Default
                    </span>
                  )}
                </div>
                <p className="mt-2 text-sm font-bold text-black group-hover:text-green">{tpl.name}</p>
                <p className="line-clamp-2 text-xs text-gray-500">{tpl.description}</p>
              </button>
            ))}
          </div>
        </div>
        <div className="flex justify-end border-t-2 border-gray-100 px-6 py-3">
          <Button variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </motion.div>
    </div>
  )
}
