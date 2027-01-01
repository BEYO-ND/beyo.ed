'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  BookOpen,
  ClipboardList,
  FileQuestion,
  GraduationCap,
  Lightbulb,
  Plus,
  Users,
} from 'lucide-react'
import { api } from '@/lib/api'
import { createDocument } from '@/lib/createDoc'
import { starterContentFor } from '@/lib/starterContent'
import { EDUCATIONAL_DOC_TYPES } from '@/lib/types'
import type { DocType, Document, Question, QuestionSet } from '@/lib/types'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import Card from '@/components/ui/Card'
import EmptyState from '@/components/ui/EmptyState'
import Input from '@/components/ui/Input'
import Textarea from '@/components/ui/Textarea'
import { useToast } from '@/components/ui/Toast'

export default function StudioPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [documents, setDocuments] = useState<Document[]>([])
  const [questionSets, setQuestionSets] = useState<QuestionSet[]>([])
  const [loading, setLoading] = useState(true)

  const [setEditorOpen, setSetEditorOpen] = useState(false)
  const [setName, setSetName] = useState('')
  const [setDocType, setSetDocType] = useState<DocType | 'question-paper'>('question-paper')
  const [questions, setQuestions] = useState<Question[]>([])
  const [editingSetId, setEditingSetId] = useState<string | null>(null)

  useEffect(() => {
    async function load() {
      try {
        const [docsRes, setsRes] = await Promise.all([
          api.documents.list(),
          api.questionSets.list(),
        ])
        setDocuments(Array.isArray(docsRes) ? docsRes : [])
        setQuestionSets(Array.isArray(setsRes) ? setsRes : ((setsRes as any).questionSets ?? []))
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const educationDocs = useMemo(
    () => documents.filter((d) => EDUCATIONAL_DOC_TYPES.includes(d.type)),
    [documents]
  )

  async function quickCreate(type: DocType) {
    try {
      const doc = await createDocument({
        type,
        category: 'Education',
        content: starterContentFor(type) ?? undefined,
      })
      toast('Educational document created.')
      router.push(`/editor/${doc.id}`)
    } catch {
      toast('Could not create the document.', 'error')
    }
  }

  function startNewSet() {
    setEditingSetId(null)
    setSetName('Untitled Question Set')
    setSetDocType('question-paper')
    setQuestions([
      {
        id: Math.random().toString(36).slice(2, 10),
        text: '',
        type: 'mcq',
        marks: 1,
        difficulty: 'medium',
      },
    ])
    setSetEditorOpen(true)
  }

  function startEditSet(set: QuestionSet) {
    setEditingSetId(set.id)
    setSetName(set.name)
    setSetDocType(set.docType)
    setQuestions(JSON.parse(JSON.stringify(set.questions ?? [])))
    setSetEditorOpen(true)
  }

  async function saveSet() {
    const cleanQuestions = questions.filter((q) => q.text.trim().length > 0)
    try {
      if (editingSetId) {
        const updated = await api.questionSets.update(editingSetId, {
          name: setName,
          docType: setDocType,
          questions: cleanQuestions,
        })
        setQuestionSets((prev) =>
          prev.map((s) => (s.id === editingSetId ? ((updated as any).questionSet ?? updated) : s))
        )
      } else {
        const created = await api.questionSets.create({
          name: setName,
          docType: setDocType,
          questions: cleanQuestions,
        })
        setQuestionSets((prev) => [((created as any).questionSet ?? created) as any, ...prev])
      }
      setSetEditorOpen(false)
      toast('Question set saved.')
    } catch {
      toast('Could not save the question set.', 'error')
    }
  }

  async function createDocFromSet(set: QuestionSet) {
    try {
      const created = await api.documents.create({
        type: set.docType ?? 'question-paper',
        title: set.name,
        category: 'Education',
      })
      router.push(`/editor/${created.id}`)
    } catch {
      toast('Could not create document from question set.', 'error')
    }
  }

  return (
    <div className="space-y-10">
      <div className="section-rule">
        <div>
          <p className="section-kicker">Teach &amp; assess</p>
          <h1 className="page-title mt-3">Education Studio</h1>
          <p className="page-lead">
            Build textbooks, worksheets, examinations and teaching materials — structured for real
            classrooms.
          </p>
        </div>
        <Button onClick={startNewSet}>
          <span className="inline-flex items-center gap-2">
            <Plus className="h-4 w-4" /> New question set
          </span>
        </Button>
      </div>

      {/* Document type grid */}
      <section>
        <div className="mb-5">
          <p className="section-kicker">Formats</p>
          <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-ink">
            Educational document types
          </h2>
          <p className="mt-1 text-sm text-text-2">
            Choose a format to start with the right structure.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {EDUCATIONAL_DOC_TYPES.map((t) => (
            <motion.button
              key={t}
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => quickCreate(t)}
              className="group rounded-2xl border border-border bg-surface p-4 text-left transition hover:border-accent hover:shadow-md"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent">
                <GraduationCap className="h-5 w-5" />
              </span>
              <span className="mt-3 block text-sm font-bold text-text group-hover:text-accent">
                {t.replace(/-/g, ' ')}
              </span>
            </motion.button>
          ))}
        </div>
      </section>

      {/* Builders */}
      <section>
        <div className="mb-5">
          <p className="section-kicker">Builders</p>
          <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-ink">
            Structured starter builders
          </h2>
          <p className="mt-1 text-sm text-text-2">
            Lesson, worksheet and question paper builders with a structured block layout.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {(['lesson-notes', 'worksheet', 'question-paper'] as DocType[]).map((t) => (
            <motion.button
              key={t}
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => quickCreate(t)}
              className="group rounded-2xl border border-border bg-surface p-4 text-left transition hover:border-accent hover:shadow-md"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
                <GraduationCap className="h-5 w-5" />
              </span>
              <span className="mt-3 block text-sm font-bold text-text group-hover:text-ink">
                {t.replace(/-/g, ' ')}
              </span>
              <span className="mt-1 block text-xs text-text-2">Structured starter blocks</span>
            </motion.button>
          ))}
        </div>
      </section>

      {/* Question sets */}
      <section>
        <div className="section-rule">
          <div>
            <p className="section-kicker">Assessment</p>
            <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-ink">
              Question bank &amp; sets
            </h2>
            <p className="mt-1 text-sm text-text-2">
              Build reusable question sets with marks and answer guidance.
            </p>
          </div>
          <Button size="sm" variant="outline" onClick={startNewSet}>
            New question set
          </Button>
        </div>
        {questionSets.length === 0 ? (
          <EmptyState
            title="No question sets"
            description="Create reusable question sets with marks and answer guidance."
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {questionSets.map((s) => (
              <Card key={s.id}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display font-semibold text-ink">{s.name}</h3>
                    <p className="text-xs font-semibold text-text-2">
                      {s.docType} · {s.questions.length} questions
                    </p>
                  </div>
                  <Badge variant="outline">
                    <ClipboardList className="mr-1 inline h-3 w-3" />
                    {s.questions.reduce((acc, q) => acc + q.marks, 0)} marks
                  </Badge>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button size="sm" variant="outline" onClick={() => startEditSet(s)}>
                    Edit
                  </Button>
                  <Button size="sm" variant="primary" onClick={() => createDocFromSet(s)}>
                    Use in document
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Educational documents */}
      <section>
        <div className="section-rule">
          <div>
            <p className="section-kicker">Your materials</p>
            <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-ink">
              Educational documents
            </h2>
            <p className="mt-1 text-sm text-text-2">
              Recent teaching and learning documents from your library.
            </p>
          </div>
          <Link
            href="/library"
            className="hidden sm:inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:text-accent-strong"
          >
            Open library <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        {loading ? (
          <Card>
            <p className="text-sm text-text-2">Loading…</p>
          </Card>
        ) : educationDocs.length === 0 ? (
          <EmptyState
            title="No educational documents yet"
            description="Create a textbook, worksheet, lesson notes or question paper."
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {educationDocs.slice(0, 9).map((d) => (
              <Card key={d.id}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Link
                      href={`/editor/${d.id}`}
                      className="font-display font-semibold text-ink hover:text-accent"
                    >
                      {d.title}
                    </Link>
                    <p className="mt-0.5 text-xs font-semibold text-text-2">
                      {d.type} · {d.category}
                    </p>
                  </div>
                  <Badge variant={d.status === 'published' ? 'accent' : 'outline'}>
                    {d.status}
                  </Badge>
                </div>
                {d.meta.subject && (
                  <p className="mt-2 text-xs text-text-2">Subject: {d.meta.subject}</p>
                )}
                {d.meta.grade && <p className="text-xs text-text-2">Grade: {d.meta.grade}</p>}
                {d.meta.durationMinutes && (
                  <p className="text-xs text-text-2">Duration: {d.meta.durationMinutes} min</p>
                )}
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Question set editor modal */}
      {setEditorOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-border bg-surface p-6">
            <h2 className="font-display text-2xl font-bold tracking-tight text-ink">
              {editingSetId ? 'Edit question set' : 'New question set'}
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-text-2">
                  Set name
                </label>
                <Input value={setName} onChange={(e) => setSetName(e.target.value)} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-text-2">
                  Target document type
                </label>
                <select
                  value={setDocType}
                  onChange={(e) => setSetDocType(e.target.value as DocType | 'question-paper')}
                  className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm font-bold text-text"
                >
                  {EDUCATIONAL_DOC_TYPES.filter(
                    (t) =>
                      t.includes('question') ||
                      t.includes('exam') ||
                      t.includes('test') ||
                      t.includes('assessment')
                  ).map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-6 space-y-4">
              <h3 className="font-display font-semibold text-ink">Questions</h3>
              {questions.map((q, i) => (
                <div key={q.id} className="rounded-2xl border border-border p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wide text-text-2">
                      Q{i + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuestions((prev) => prev.filter((x) => x.id !== q.id))}
                      className="text-text-3 hover:text-danger"
                    >
                      Remove
                    </button>
                  </div>
                  <Textarea
                    value={q.text}
                    onChange={(e) =>
                      setQuestions((prev) =>
                        prev.map((x) => (x.id === q.id ? { ...x, text: e.target.value } : x))
                      )
                    }
                    placeholder="Question text…"
                  />
                  <div className="mt-3 grid grid-cols-4 gap-3">
                    <div>
                      <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-text-2">
                        Type
                      </label>
                      <select
                        value={q.type}
                        onChange={(e) =>
                          setQuestions((prev) =>
                            prev.map((x) =>
                              x.id === q.id ? { ...x, type: e.target.value as Question['type'] } : x
                            )
                          )
                        }
                        className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm font-bold text-text"
                      >
                        <option value="mcq">MCQ</option>
                        <option value="truefalse">True / False</option>
                        <option value="short">Short answer</option>
                        <option value="long">Long answer</option>
                        <option value="fill">Fill in the blank</option>
                        <option value="essay">Essay</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-text-2">
                        Marks
                      </label>
                      <Input
                        type="number"
                        min={1}
                        value={q.marks}
                        onChange={(e) =>
                          setQuestions((prev) =>
                            prev.map((x) =>
                              x.id === q.id ? { ...x, marks: Number(e.target.value) || 1 } : x
                            )
                          )
                        }
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-text-2">
                        Difficulty
                      </label>
                      <select
                        value={q.difficulty}
                        onChange={(e) =>
                          setQuestions((prev) =>
                            prev.map((x) =>
                              x.id === q.id
                                ? { ...x, difficulty: e.target.value as Question['difficulty'] }
                                : x
                            )
                          )
                        }
                        className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm font-bold text-text"
                      >
                        <option value="easy">Easy</option>
                        <option value="medium">Medium</option>
                        <option value="hard">Hard</option>
                      </select>
                    </div>
                    <div className="flex items-end">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          setQuestions((prev) => [
                            ...prev,
                            {
                              id: 'q-' + Date.now(),
                              text: '',
                              type: 'short',
                              marks: 1,
                              difficulty: 'medium',
                            },
                          ])
                        }
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <Button variant="outline" onClick={() => setSetEditorOpen(false)}>
                Cancel
              </Button>
              <Button onClick={saveSet}>Save question set</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
