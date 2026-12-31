import { NextRequest, NextResponse } from 'next/server'
import { getDb, initDb } from '@/lib/db'
import { uid } from '@/lib/types'
import type { Question, QuestionSet } from '@/lib/types'

// ─── Question sets ───────────────────────────────────────────────────────────

export async function GET() {
  await initDb()
  const db = getDb()
  const setsResult = await db.execute({
    sql: 'SELECT * FROM questionsets ORDER BY updated_at DESC',
  })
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
    args: [
      id,
      String(body.name ?? 'Untitled Question Set'),
      String(body.docType ?? 'question-paper'),
      JSON.stringify(questions),
      now,
      now,
    ],
  })
  return NextResponse.json({
    questionSet: {
      id,
      name: String(body.name ?? 'Untitled Question Set'),
      createdAt: now,
      updatedAt: now,
    },
  })
}
