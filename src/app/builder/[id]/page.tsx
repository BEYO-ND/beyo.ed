'use client'

import { Suspense } from 'react'
import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import {
  ArrowLeft,
  Check,
  BookOpen,
  Image as ImageIcon,
  LayoutTemplate,
  Printer,
  Save,
  Sparkles,
  Trash2,
  Plus,
  ListOrdered,
} from 'lucide-react'
import type { Book, CoverTheme, TemplateV1 } from '@/lib/types'
import { uid } from '@/lib/types'
import { loadStore, upsertBook, saveTemplate } from '@/lib/store'
import { paginateSections } from '@/lib/paginate'
import { COVER_THEMES } from '@/components/books/CoverArt'
import BookCover from '@/components/books/BookCover'
import InnerPage from '@/components/books/InnerPage'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'

type Tab = 'cover' | 'content' | 'layout'

export default function BuilderPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-100" />}>
      <BuilderInner />
    </Suspense>
  )
}

function BuilderInner() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [book, setBook] = useState<Book | null>(null)
  const [ready, setReady] = useState(false)
  const [tab, setTab] = useState<Tab>('cover')
  const [templates, setTemplates] = useState<TemplateV1[]>([])

  useEffect(() => {
    const data = loadStore()
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate from localStorage
    setBook(data.books.find((b) => b.id === id) ?? null)
    setTemplates(data.templates)
    setReady(true)
  }, [id])

  // auto-save
  useEffect(() => {
    if (book) upsertBook(book)
  }, [book])

  const pages = useMemo(() => (book ? paginateSections(book.sections, book.inner) : []), [book])

  function patch(p: Partial<Book>) {
    setBook((b) => (b ? { ...b, ...p, updatedAt: Date.now() } : b))
  }

  function patchCover(p: Partial<Book['cover']>) {
    setBook((b) => (b ? { ...b, cover: { ...b.cover, ...p }, updatedAt: Date.now() } : b))
  }

  function patchInner(p: Partial<Book['inner']>) {
    setBook((b) => (b ? { ...b, inner: { ...b.inner, ...p }, updatedAt: Date.now() } : b))
  }

  function patchSection(sid: string, p: Partial<Book['sections'][number]>) {
    setBook((b) =>
      b
        ? {
            ...b,
            sections: b.sections.map((s) => (s.id === sid ? { ...s, ...p } : s)),
            updatedAt: Date.now(),
          }
        : b
    )
  }

  function addSection() {
    setBook((b) =>
      b
        ? {
            ...b,
            sections: [...b.sections, { id: uid(), title: '', subtitle: '', blocks: [] }],
            updatedAt: Date.now(),
          }
        : b
    )
  }

  function removeSection(sid: string) {
    setBook((b) =>
      b ? { ...b, sections: b.sections.filter((s) => s.id !== sid), updatedAt: Date.now() } : b
    )
  }

  async function onUploadImage(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    if (!f || !book) return
    const dataUrl = await new Promise<string>((res) => {
      const r = new FileReader()
      r.onload = () => res(String(r.result))
      r.readAsDataURL(f)
    })
    patchCover({ customImage: dataUrl, theme: 'custom' })
  }

  function applyTemplate(t: TemplateV1) {
    patchCover(JSON.parse(JSON.stringify(t.cover)))
    patchInner(JSON.parse(JSON.stringify(t.inner)))
    patch({ templateId: t.id })
  }

  function saveAsTemplate(opts: { name: string; description: string; isDefault: boolean }) {
    if (!book) return
    saveTemplate({
      id: undefined,
      name: opts.name,
      description: opts.description,
      isDefault: opts.isDefault,
      sampleKind: book.kind,
      cover: JSON.parse(JSON.stringify(book.cover)),
      inner: JSON.parse(JSON.stringify(book.inner)),
    })
    const data = loadStore()
    setTemplates([...data.templates])
  }

  if (!ready) {
    return <div className="min-h-screen bg-gray-100" />
  }

  if (!book) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-gray-100">
        <p className="text-lg font-bold">Book not found.</p>
        <Link href="/" className="text-green underline">
          Back to library
        </Link>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col bg-gray-100">
      {/* top bar */}
      <header className="sticky top-0 z-30 border-b-2 border-black bg-white">
        <div className="container mx-auto flex flex-wrap items-center gap-3 px-4 py-3">
          <Button variant="outline" size="sm" onClick={() => router.push('/')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <input
            value={book.title}
            onChange={(e) => patch({ title: e.target.value })}
            className="min-w-[200px] grow rounded-lg border-2 border-transparent px-3 py-1.5 font-display text-lg font-bold hover:border-gray-200 focus:border-green focus:outline-none"
            placeholder="Book title"
          />
          <Badge variant={book.kind === 'book' ? 'green' : 'red'}>
            {book.kind === 'book' ? 'Book' : 'Paper'}
          </Badge>
          <TemplateDropdown
            templates={templates}
            current={book.templateId}
            onApply={applyTemplate}
          />
          <SaveTemplateButton onSave={saveAsTemplate} />
          <Button variant="green" size="sm" onClick={() => router.push(`/print/${book.id}`)}>
            <span className="inline-flex items-center gap-2">
              <Printer className="h-4 w-4" /> Print / PDF
            </span>
          </Button>
        </div>
      </header>

      <div className="container mx-auto flex grow flex-col gap-6 px-4 py-6 lg:flex-row">
        {/* ── edit panel ─────────────────────────────── */}
        <section className="w-full shrink-0 lg:w-[420px]">
          <div className="mb-4 grid grid-cols-3 overflow-hidden rounded-xl border-2 border-black bg-white">
            {(
              [
                ['cover', 'Cover', ImageIcon],
                ['content', 'Content', ListOrdered],
                ['layout', 'Layout', LayoutTemplate],
              ] as const
            ).map(([key, label, Icon]) => (
              <button
                key={key}
                onClick={() => setTab(key)}
                className={`flex items-center justify-center gap-2 px-3 py-2.5 text-sm font-bold transition ${
                  tab === key ? 'bg-black text-white' : 'text-black hover:bg-gray-100'
                }`}
              >
                <Icon className="h-4 w-4" /> {label}
              </button>
            ))}
          </div>

          {tab === 'cover' && (
            <CoverTab
              book={book}
              patchCover={patchCover}
              patch={patch}
              onUploadImage={onUploadImage}
            />
          )}
          {tab === 'content' && (
            <ContentTab
              book={book}
              patchSection={patchSection}
              addSection={addSection}
              removeSection={removeSection}
            />
          )}
          {tab === 'layout' && <LayoutTab book={book} patchInner={patchInner} />}
        </section>

        {/* ── live preview ───────────────────────────── */}
        <section className="grow">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display font-bold text-black">Live preview — A4</h2>
            <Badge variant="black">Auto-saved</Badge>
          </div>
          <div className="flex flex-wrap gap-6">
            <div className="w-[340px] max-w-full">
              <PageFrame>
                <BookCover cover={book.cover} />
              </PageFrame>
              <p className="mt-2 text-center text-xs text-gray-500">Cover page</p>
            </div>
            {pages.map((chunk, i) => (
              <div key={i} className="w-[340px] max-w-full">
                <PageFrame>
                  <InnerPage sections={chunk.sections} inner={book.inner} pageIndex={i + 1} />
                </PageFrame>
                <p className="mt-2 text-center text-xs text-gray-500">Page {i + 1}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}

/* ─────────────────────────── shared bits ─────────────────────── */

function PageFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="aspect-[210/297] w-full overflow-hidden rounded-lg border-2 border-gray-200 bg-white shadow-md">
      {children}
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-gray-500">
        {label}
      </span>
      {children}
    </label>
  )
}

const inputCls =
  'w-full rounded-lg border-2 border-gray-200 bg-white px-3 py-2 text-sm font-medium text-black focus:border-green focus:outline-none'

/* ─────────────────────────── cover tab ─────────────────────── */

function CoverTab({
  book,
  patch,
  patchCover,
  onUploadImage,
}: {
  book: Book
  patch: (p: Partial<Book>) => void
  patchCover: (p: Partial<Book['cover']>) => void
  onUploadImage: (e: React.ChangeEvent<HTMLInputElement>) => void
}) {
  const c = book.cover
  return (
    <div className="space-y-4 rounded-xl border-2 border-black bg-white p-5">
      <Field label="Cover themes">
        <div className="grid grid-cols-2 gap-2">
          {COVER_THEMES.map((t) => (
            <button
              key={t.id}
              onClick={() => patchCover({ theme: t.id })}
              className={`rounded-lg border-2 p-2 text-left transition ${
                c.theme === t.id
                  ? 'border-green bg-green/5'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <span className="block text-xs font-bold text-black">{t.name}</span>
              <span className="block text-[10px] leading-tight text-gray-500">{t.tagline}</span>
            </button>
          ))}
        </div>
      </Field>

      {c.theme === 'custom' && (
        <Field label="Upload artwork (fills the whole cover)">
          <input type="file" accept="image/*" onChange={onUploadImage} className={inputCls} />
        </Field>
      )}

      <Field label="Title (big, outlined)">
        <input
          value={c.title}
          onChange={(e) => patchCover({ title: e.target.value })}
          className={inputCls}
          placeholder="MATHEMATICS"
        />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Title colour">
          <input
            type="color"
            value={c.titleColor}
            onChange={(e) => patchCover({ titleColor: e.target.value })}
            className="h-10 w-full cursor-pointer rounded-lg border-2 border-gray-200"
          />
        </Field>
        <Field label="Subtitle colour">
          <input
            type="color"
            value={c.subtitleColor}
            onChange={(e) => patchCover({ subtitleColor: e.target.value })}
            className="h-10 w-full cursor-pointer rounded-lg border-2 border-gray-200"
          />
        </Field>
      </div>
      <Field label="Subtitle / grade line">
        <input
          value={c.subtitle}
          onChange={(e) => patchCover({ subtitle: e.target.value })}
          className={inputCls}
          placeholder="Grade 10 & 11"
        />
      </Field>
      <Field label="Author (shown in the white box)">
        <input
          value={c.authorLabel}
          onChange={(e) => patchCover({ authorLabel: e.target.value })}
          className={inputCls}
        />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Toggle
          label="BEYOND logo (bottom-left)"
          checked={c.showLogo}
          onChange={(v) => patchCover({ showLogo: v })}
        />
        <Toggle
          label="Wooden sign"
          checked={c.showSign}
          onChange={(v) => patchCover({ showSign: v })}
        />
      </div>
      <Field label="Book type">
        <div className="flex overflow-hidden rounded-lg border-2 border-black">
          {(['book', 'paper'] as const).map((k) => (
            <button
              key={k}
              onClick={() => patch({ kind: k })}
              className={`grow px-3 py-2 text-sm font-bold capitalize ${
                book.kind === k ? 'bg-black text-white' : 'bg-white text-black'
              }`}
            >
              {k}
            </button>
          ))}
        </div>
      </Field>
    </div>
  )
}

/* ─────────────────────────── content tab ───────────────────── */

function ContentTab({
  book,
  patchSection,
  addSection,
  removeSection,
}: {
  book: Book
  patchSection: (sid: string, p: Partial<Book['sections'][number]>) => void
  addSection: () => void
  removeSection: (sid: string) => void
}) {
  return (
    <div className="space-y-4">
      {book.sections.map((s, i) => (
        <div key={s.id} className="rounded-xl border-2 border-black bg-white p-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wide text-gray-500">
              Section {i + 1}
            </span>
            <button
              onClick={() => removeSection(s.id)}
              className="rounded-lg p-1.5 text-gray-400 hover:bg-red hover:text-white"
              title="Remove section"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
          <input
            value={s.title}
            onChange={(e) => patchSection(s.id, { title: e.target.value })}
            className={`${inputCls} mb-2`}
            placeholder="Heading, e.g. Perimeters of Different Shapes"
          />
          <input
            value={s.subtitle ?? ''}
            onChange={(e) => patchSection(s.id, { subtitle: e.target.value })}
            className={`${inputCls} mb-3`}
            placeholder="Bilingual heading (Sinhala / தமிழ்) — optional"
          />
          <BlockList
            section={s}
            inner={book.inner}
            onChange={(blocks) => patchSection(s.id, { blocks })}
          />
        </div>
      ))}
      <Button variant="green" className="w-full" onClick={addSection}>
        <span className="inline-flex items-center gap-2">
          <Plus className="h-4 w-4" /> Add section
        </span>
      </Button>
    </div>
  )
}

function BlockList({
  section,
  inner,
  onChange,
}: {
  section: Book['sections'][number] // Section
  inner: Book['inner'] // InnerConfig
  onChange: (blocks: Book['sections'][number]['blocks']) => void
}) {
  const style = inner.questionNumbering
  return (
    <ol className="space-y-2">
      {section.blocks.map((bl, bi) => {
        const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
        const label =
          style === 'letters'
            ? `${letters[bi % 26]}${bi >= 26 ? bi : ''}.`
            : style === 'numbers'
              ? `${bi + 1}.`
              : ''
        return (
          <li key={bl.id} className="flex items-start gap-2">
            <span className="mt-2 w-7 shrink-0 text-right text-xs font-bold text-black">
              {label}
            </span>
            <textarea
              value={bl.text}
              onChange={(e) =>
                onChange(
                  section.blocks.map((x) => (x.id === bl.id ? { ...x, text: e.target.value } : x))
                )
              }
              className={`${inputCls} min-h-[64px] resize-y`}
              placeholder="Question text…"
            />
            <button
              onClick={() => onChange(section.blocks.filter((x) => x.id !== bl.id))}
              className="mt-2 rounded-lg p-1.5 text-gray-400 hover:bg-red hover:text-white"
              title="Remove item"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </li>
        )
      })}
      <Button
        variant="outline"
        size="sm"
        onClick={() => onChange([...section.blocks, { id: uid(), text: '' }])}
      >
        <span className="inline-flex items-center gap-2">
          <Plus className="h-4 w-4" /> Add question
        </span>
      </Button>
    </ol>
  )
}

/* ─────────────────────────── layout tab ───────────────────── */

function LayoutTab({
  book,
  patchInner,
}: {
  book: Book
  patchInner: (p: Partial<Book['inner']>) => void
}) {
  const i = book.inner
  const SegButton = ({
    active,
    onClick,
    children,
  }: {
    active: boolean
    onClick: () => void
    children: React.ReactNode
  }) => (
    <button
      onClick={onClick}
      className={`px-3 py-1.5 text-xs font-bold capitalize ${active ? 'bg-black text-white' : 'bg-white text-black'}`}
    >
      {children}
    </button>
  )
  return (
    <div className="space-y-5 rounded-xl border-2 border-black bg-white p-5">
      <Field label="Section headings">
        <div className="flex overflow-hidden rounded-lg border-2 border-black">
          {(['roman', 'numbers'] as const).map((v) => (
            <SegButton
              key={v}
              active={i.sectionNumbering === v}
              onClick={() => patchInner({ sectionNumbering: v })}
            >
              {v === 'roman' ? 'I. II. III. (roman)' : '1. 2. 3. (numbers)'}
            </SegButton>
          ))}
        </div>
      </Field>
      <Field label="Question numbering">
        <div className="flex overflow-hidden rounded-lg border-2 border-black">
          {(['letters', 'numbers', 'roman-off'] as const).map((v) => (
            <SegButton
              key={v}
              active={
                (v === 'letters' && i.questionNumbering === 'letters') ||
                (v === 'numbers' && i.questionNumbering === 'numbers') ||
                (v === 'roman-off' && i.questionNumbering === 'roman')
              }
              onClick={() =>
                patchInner({
                  questionNumbering:
                    v === 'letters' ? 'letters' : v === 'numbers' ? 'numbers' : 'roman',
                })
              }
            >
              {v === 'letters' ? 'A. B. C.' : v === 'numbers' ? '1. 2. 3.' : '— none —'}
            </SegButton>
          ))}
        </div>
      </Field>
      <Field label="Font">
        <div className="flex overflow-hidden rounded-lg border-2 border-black">
          {(['sans', 'serif'] as const).map((v) => (
            <SegButton
              key={v}
              active={i.fontFamily === v}
              onClick={() => patchInner({ fontFamily: v })}
            >
              {v}
            </SegButton>
          ))}
        </div>
      </Field>
      <Field label="Heading size">
        <div className="flex overflow-hidden rounded-lg border-2 border-black">
          {(['normal', 'large'] as const).map((v) => (
            <SegButton
              key={v}
              active={i.headingSize === v}
              onClick={() => patchInner({ headingSize: v })}
            >
              {v}
            </SegButton>
          ))}
        </div>
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Toggle
          label="BEYOND watermark"
          checked={i.showLogoMark}
          onChange={(v) => patchInner({ showLogoMark: v })}
        />
        <Toggle
          label="Page numbers"
          checked={i.showPageNumbers}
          onChange={(v) => patchInner({ showPageNumbers: v })}
        />
      </div>
    </div>
  )
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string
  checked: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={`flex items-center justify-between gap-3 rounded-lg border-2 px-3 py-2.5 text-left transition ${
        checked ? 'border-green bg-green/5' : 'border-gray-200'
      }`}
    >
      <span className="text-xs font-bold text-black">{label}</span>
      <span
        className={`flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition ${checked ? 'bg-green' : 'bg-gray-300'}`}
      >
        <span
          className={`h-4 w-4 rounded-full bg-white shadow transition ${checked ? 'translate-x-4' : ''}`}
        />
      </span>
    </button>
  )
}

/* ─────────────────────────── template controls ─────────────── */

function TemplateDropdown({
  templates,
  current,
  onApply,
}: {
  templates: TemplateV1[]
  current: string
  onApply: (t: TemplateV1) => void
}) {
  const [open, setOpen] = useState(false)
  const sorted = [...templates].sort((a, b) => Number(b.isDefault) - Number(a.isDefault))
  const active = templates.find((t) => t.id === current)
  return (
    <div className="relative">
      <Button variant="white" size="sm" onClick={() => setOpen(!open)}>
        <span className="inline-flex items-center gap-2">
          <Sparkles className="h-4 w-4" />
          {active ? `TemplateV1: ${active.name}` : 'Apply template'}
        </span>
      </Button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute right-0 z-20 mt-1 max-h-80 w-72 overflow-y-auto rounded-xl border-2 border-black bg-white p-1 shadow-xl"
          >
            {sorted.map((t) => (
              <button
                key={t.id}
                onClick={() => {
                  onApply(t)
                  setOpen(false)
                }}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm hover:bg-gray-100"
              >
                <span>
                  <span className="block font-bold text-black">{t.name}</span>
                  <span className="block text-xs text-gray-500">
                    {t.isDefault ? 'Default template' : 'TemplateV1'}
                  </span>
                </span>
                {t.id === current ? <Check className="h-4 w-4 text-green" /> : null}
              </button>
            ))}
          </motion.div>
        </>
      )}
    </div>
  )
}

function SaveTemplateButton({
  onSave,
}: {
  onSave: (o: { name: string; description: string; isDefault: boolean }) => void
}) {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [isDefault, setIsDefault] = useState(false)
  return (
    <div className="relative">
      <Button
        variant="black"
        size="sm"
        onClick={() => setOpen(true)}
        title="Save current styling as a template"
      >
        <span className="inline-flex items-center gap-2">
          <Save className="h-4 w-4" /> Save as template
        </span>
      </Button>
      {open && (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
        >
          <div
            className="w-full max-w-md rounded-2xl border-2 border-black bg-white p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="mb-1 flex items-center gap-2 font-display text-lg font-bold">
              <BookOpen className="h-5 w-5" /> Save as template
            </h3>
            <p className="mb-4 text-sm text-gray-500">
              Saves the current cover &amp; inner-page styling. Content (questions) is not saved.
            </p>
            <div className="space-y-3">
              <Field label="TemplateV1 name">
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={inputCls}
                  placeholder="e.g. Grade 10 Maths — Nature"
                />
              </Field>
              <Field label="Description">
                <input
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className={inputCls}
                  placeholder="What is this template for?"
                />
              </Field>
              <Toggle
                label="Set as the default template"
                checked={isDefault}
                onChange={setIsDefault}
              />
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="green"
                size="sm"
                onClick={() => {
                  onSave({ name: name || 'Untitled template', description, isDefault })
                  setOpen(false)
                  setName('')
                  setDescription('')
                  setIsDefault(false)
                }}
              >
                Save template
              </Button>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  )
}
