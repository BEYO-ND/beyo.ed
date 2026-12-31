import { NextRequest, NextResponse } from 'next/server'
import { getDb, initDb } from '@/lib/db'

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; questionId: string }> }
) {
  const { id, questionId } = await params
  await initDb()
  const body = await req.json().catch(() => ({}))
  const db = getDb()
  const existing = await db.execute({
    sql: 'SELECT id FROM questions WHERE id = ? AND set_id = ?',
    args: [questionId, id],
  })
  if (existing.rows.length === 0)
    return NextResponse.json({ error: 'Question not found' }, { status: 404 })

  await db.execute({
    sql: `UPDATE questions SET
      text = COALESCE(?, text),
      type = COALESCE(?, type),
      marks = COALESCE(?, marks),
      difficulty = COALESCE(?, difficulty),
      explanation = COALESCE(?, explanation)
      WHERE id = ? AND set_id = ?`,
    args: [
      body.text !== undefined ? String(body.text) : null,
      body.type !== undefined ? String(body.type) : null,
      body.marks !== undefined ? Number(body.marks) : null,
      body.difficulty !== undefined ? String(body.difficulty) : null,
      body.explanation !== undefined ? String(body.explanation) : null,
      questionId,
      id,
    ],
  })

  const result = await db.execute({
    sql: 'SELECT * FROM questions WHERE id = ? AND set_id = ?',
    args: [questionId, id],
  })
  const row: any = result.rows[0]
  return NextResponse.json({
    question: {
      id: String(row.id),
      setId: String(row.set_id),
      text: String(row.text ?? ''),
      type: String(row.type ?? 'short'),
      marks: Number(row.marks ?? 1),
      difficulty: String(row.difficulty ?? 'medium'),
      explanation: row.explanation ? String(row.explanation) : undefined,
      createdAt: Number(row.created_at),
    },
  })
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string; questionId: string }> }
) {
  const { id, questionId } = await params
  await initDb()
  const db = getDb()
  const existing = await db.execute({
    sql: 'SELECT id FROM questions WHERE id = ? AND set_id = ?',
    args: [questionId, id],
  })
  if (existing.rows.length === 0)
    return NextResponse.json({ error: 'Question not found' }, { status: 404 })
  await db.execute({ sql: 'DELETE FROM questions WHERE id = ? AND set_id = ?', args: [questionId, id] })
  return NextResponse.json({ ok: true })
}
