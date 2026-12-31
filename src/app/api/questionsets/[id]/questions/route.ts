import { NextRequest, NextResponse } from 'next/server'
import { apiBadRequest, apiNotFound } from '@/lib/apiResponse'
import { getDb, initDb } from '@/lib/db'
import { uid } from '@/lib/types'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await initDb()
  const db = getDb()
  const result = await db.execute({
    sql: 'SELECT * FROM questions WHERE set_id = ? ORDER BY created_at ASC',
    args: [id],
  })
  const questions = result.rows.map((row: any) => ({
    id: String(row.id),
    setId: String(row.set_id),
    text: String(row.text ?? ''),
    type: String(row.type ?? 'short'),
    marks: Number(row.marks ?? 1),
    difficulty: String(row.difficulty ?? 'medium'),
    explanation: row.explanation ? String(row.explanation) : undefined,
    createdAt: Number(row.created_at),
  }))
  return NextResponse.json({ questions })
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await initDb()
  const body = await req.json().catch(() => ({}))
  const text = String(body.text ?? '').trim()
  if (!text) return apiBadRequest('Question text is required')

  const db = getDb()
  const question = {
    id: uid(),
    setId: id,
    text,
    type: String(body.type ?? 'short'),
    marks: Number(body.marks ?? 1),
    difficulty: String(body.difficulty ?? 'medium'),
    explanation: body.explanation ? String(body.explanation) : null,
    createdAt: Date.now(),
  }

  await db.execute({
    sql: 'INSERT INTO questions (id, set_id, text, type, marks, difficulty, explanation, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    args: [
      question.id,
      question.setId,
      question.text,
      question.type,
      question.marks,
      question.difficulty,
      question.explanation,
      question.createdAt,
    ],
  })

  return NextResponse.json({ question }, { status: 201 })
}
