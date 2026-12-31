import { NextRequest, NextResponse } from 'next/server'
import { getDb, initDb } from '@/lib/db'
import { uid } from '@/lib/types'
import type { Question, QuestionSet } from '@/lib/types'

// ─── Question sets ───────────────────────────────────────────────────────────

export async function GET() {
  await initDb()
  const db = getDb()
  const setsResult = await db.execute({ sql: 'SELECT * FROM questionsets ORDER BY updated_at DESC' })
  const sets = setsResult.rows.map((r) => ({
    id: String(r.id),
    name: String(r.name),
    docType: String(r.doc_type),
    questions: JSON.parse(String(r.questions_json || '[]')),
    createdAt: Number(r.created_at),
    updatedAt: Number(r.updated_at),
  }))
  return NextResponse.json({ questionSets: sets })
}

export async function POST(req: NextRequest) {
  await initDb()
  const body = await req.json().catch(() => ({}))
  const db = getDb()
  const id = String(body.id ?? uid())
  const now = Date.now()
  const questions: Question[] = Array.isArray(body.questions) ? (body.questions as Question[]) : []
  await db.execute({
    sql: `INSERT INTO questionsets (id, name, doc_type, questions_json, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET name = excluded.name, doc_type = excluded.doc_type, questions_json = excluded.questions_json, updated_at = excluded.updated_at`,
    args: [id, String(body.name ?? 'Untitled Question Set'), String(body.docType ?? 'question-paper'), JSON.stringify(questions), now, now],
  })
  return NextResponse.json({ questionSet: { id, name: String(body.name ?? 'Untitled Question Set'), createdAt: now, updatedAt: now } })
}

export async function PATCH(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await initDb()
  const body = await _req.json().catch(() => ({}))
  const db = getDb()
  const now = Date.now()
  await db.execute({
    sql: 'UPDATE questionsets SET name = COALESCE(?, name), doc_type = COALESCE(?, doc_type), questions_json = COALESCE(?, questions_json), updated_at = ? WHERE id = ?',
    args: [String(body.name ?? '') || null, (body.docType as string) || null, body.questions ? JSON.stringify(body.questions) : null, now, id],
  })
  const result = await db.execute({ sql: 'SELECT * FROM questionsets WHERE id = ?', args: [id] })
  const row = result.rows[0]
  if (!row) return NextResponse.json({ error: 'Question set not found' }, { status: 404 })
  return NextResponse.json({
    questionSet: {
      id: String(row.id),
      name: String(row.name),
      docType: String(row.doc_type),
      questions: JSON.parse(String(row.questions_json || '[]')),
      createdAt: Number(row.created_at),
      updatedAt: Number(row.updated_at),
    },
  })
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await initDb()
  const db = getDb()
  await db.execute({ sql: 'DELETE FROM questionsets WHERE id = ?', args: [id] })
  return NextResponse.json({ ok: true })
}

// ─── Questions (child of question set) ───────────────────────────────────────

export async function POST(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await initDb()
  const body = await _req.json().catch(() => ({}))
  const db = getDb()
  const questionId = uid()
  await db.execute({
    sql: 'INSERT INTO questions (id, set_id, text, type, marks, difficulty, explanation, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    args: [questionId, id, String(body.text ?? ''), String(body.type ?? 'short'), Number(body.marks ?? 1), String(body.difficulty ?? 'medium'), (body.explanation as string) ?? null, Date.now()],
  })
  const result = await db.execute({ sql: 'SELECT * FROM questions WHERE id = ?', args: [questionId] })
  const row = result.rows[0]
  if (!row) return NextResponse.json({ error: 'Question not found' }, { status: 404 })
  const question: Question = {
    id: String(row.id),
    setId: id,
    text: String(row.text ?? ''),
    type: String(row.type ?? 'short') as Question['type'],
    marks: Number(row.marks ?? 1),
    difficulty: String(row.difficulty ?? 'medium') as Question['difficulty'],
    explanation: (row.explanation as string) ?? undefined,
  }
  return NextResponse.json({ question })
}

export async function PATCH(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await initDb()
  const body = await _req.json().catch(() => ({}))
  const db = getDb()
  await db.execute({
    sql: 'UPDATE questions SET text = COALESCE(?, text), type = COALESCE(?, type), marks = COALESCE(?, marks), difficulty = COALESCE(?, difficulty), explanation = COALESCE(?, explanation) WHERE id = ?',
    args: [String(body.text ?? '') || null, (body.type as Question['type']) || null, body.marks === undefined ? null : Number(body.marks), (body.difficulty as Question['difficulty']) || null, (body.explanation as string) || null, id],
  })
  const result = await db.execute({ sql: 'SELECT * FROM questions WHERE id = ?', args: [id] })
  const row = result.rows[0]
  if (!row) return NextResponse.json({ error: 'Question not found' }, { status: 404 })
  const question: Question = {
    id: String(row.id),
    setId: String(row.set_id),
    text: String(row.text ?? ''),
    type: String(row.type ?? 'short') as Question['type'],
    marks: Number(row.marks ?? 1),
    difficulty: String(row.difficulty ?? 'medium') as Question['difficulty'],
    explanation: (row.explanation as string) ?? undefined,
  }
  return NextResponse.json({ question })
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await initDb()
  const db = getDb()
  await db.execute({ sql: 'DELETE FROM questions WHERE id = ?', args: [id] })
  return NextResponse.json({ ok: true })
}
