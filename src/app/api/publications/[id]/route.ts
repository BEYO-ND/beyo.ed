import { NextRequest, NextResponse } from 'next/server'
import { getDb, initDb } from '@/lib/db'
import { apiNotFound } from '@/lib/apiResponse'

function mapPublication(row: any) {
  return {
    id: String(row.id),
    docId: String(row.doc_id),
    title: String(row.title),
    venue: String(row.venue ?? ''),
    status: String(row.status ?? 'draft') as 'draft' | 'in-review' | 'accepted' | 'published',
    doi: (row.doi as string) ?? undefined,
    publishedAt: row.published_at ? Number(row.published_at) : undefined,
    version: String(row.version ?? '1.0'),
  }
}

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await initDb()
  const db = getDb()
  const result = await db.execute({ sql: 'SELECT * FROM publications WHERE id = ?', args: [id] })
  const row = result.rows[0]
  if (!row) return apiNotFound('Publication not found')
  return NextResponse.json({ publication: mapPublication(row) })
}

export async function PATCH(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await initDb()
  const body = await _req.json().catch(() => ({}))
  const db = getDb()
  const existing = await db.execute({ sql: 'SELECT id FROM publications WHERE id = ?', args: [id] })
  if (existing.rows.length === 0) return apiNotFound('Publication not found')

  await db.execute({
    sql: 'UPDATE publications SET title = COALESCE(?, title), venue = COALESCE(?, venue), status = COALESCE(?, status), doi = COALESCE(?, doi), published_at = COALESCE(?, published_at), version = COALESCE(?, version) WHERE id = ?',
    args: [
      body.title !== undefined ? String(body.title) : null,
      body.venue !== undefined ? String(body.venue) : null,
      body.status !== undefined ? String(body.status) : null,
      body.doi !== undefined ? String(body.doi) : null,
      body.publishedAt !== undefined ? Number(body.publishedAt) : null,
      body.version !== undefined ? String(body.version) : null,
      id,
    ],
  })
  const result = await db.execute({ sql: 'SELECT * FROM publications WHERE id = ?', args: [id] })
  const row = result.rows[0]
  if (!row) return apiNotFound('Publication not found')
  return NextResponse.json({ publication: mapPublication(row) })
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await initDb()
  const db = getDb()
  const existing = await db.execute({ sql: 'SELECT id FROM publications WHERE id = ?', args: [id] })
  if (existing.rows.length === 0) return apiNotFound('Publication not found')
  await db.execute({ sql: 'DELETE FROM publications WHERE id = ?', args: [id] })
  return NextResponse.json({ ok: true })
}
