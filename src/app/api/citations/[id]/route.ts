import { NextRequest, NextResponse } from 'next/server'
import { getDb, initDb } from '@/lib/db'

function mapCitation(row: any) {
  return {
    id: String(row.id),
    referenceId: String(row.reference_id),
    docId: row.doc_id ? String(row.doc_id) : undefined,
    quote: row.quote ? String(row.quote) : undefined,
    page: row.page === null || row.page === undefined ? undefined : Number(row.page),
    createdAt: Number(row.created_at),
  }
}

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await initDb()
  const db = getDb()
  const result = await db.execute({ sql: 'SELECT * FROM citations WHERE id = ?', args: [id] })
  const row = result.rows[0]
  if (!row) return NextResponse.json({ error: 'Citation not found' }, { status: 404 })
  return NextResponse.json({ citation: mapCitation(row) })
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await initDb()
  const body = await req.json().catch(() => ({}))
  const db = getDb()
  const existing = await db.execute({ sql: 'SELECT id FROM citations WHERE id = ?', args: [id] })
  if (existing.rows.length === 0) return NextResponse.json({ error: 'Citation not found' }, { status: 404 })

  await db.execute({
    sql: `UPDATE citations SET reference_id = COALESCE(?, reference_id), doc_id = COALESCE(?, doc_id), quote = COALESCE(?, quote), page = COALESCE(?, page) WHERE id = ?`,
    args: [
      body.referenceId !== undefined ? String(body.referenceId) : null,
      body.docId !== undefined ? String(body.docId) : null,
      body.quote !== undefined ? String(body.quote) : null,
      body.page !== undefined ? Number(body.page) : null,
      id,
    ],
  })

  const result = await db.execute({ sql: 'SELECT * FROM citations WHERE id = ?', args: [id] })
  const row = result.rows[0]
  if (!row) return NextResponse.json({ error: 'Citation not found' }, { status: 404 })
  return NextResponse.json({ citation: mapCitation(row) })
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await initDb()
  const db = getDb()
  const existing = await db.execute({ sql: 'SELECT id FROM citations WHERE id = ?', args: [id] })
  if (existing.rows.length === 0) return NextResponse.json({ error: 'Citation not found' }, { status: 404 })
  await db.execute({ sql: 'DELETE FROM citations WHERE id = ?', args: [id] })
  return NextResponse.json({ ok: true })
}
