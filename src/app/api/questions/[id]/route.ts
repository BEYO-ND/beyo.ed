import { NextRequest, NextResponse } from 'next/server'
import { apiBadRequest, apiNotFound } from '@/lib/apiResponse'
import { getDb, initDb } from '@/lib/db'

export async function PATCH(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await initDb()
  const body = await _req.json().catch(() => ({}))
  const db = getDb()
  const now = Date.now()
  await db.execute({
    sql: 'UPDATE questionsets SET name = COALESCE(?, name), doc_type = COALESCE(?, doc_type), questions_json = COALESCE(?, questions_json), updated_at = ? WHERE id = ?',
    args: [
      String(body.name ?? '') || null,
      (body.docType as string) || null,
      body.questions ? JSON.stringify(body.questions) : null,
      now,
      id,
    ],
  })
  const result = await db.execute({ sql: 'SELECT * FROM questionsets WHERE id = ?', args: [id] })
  const row = result.rows[0]
  if (!row) return apiNotFound('Question set not found')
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
