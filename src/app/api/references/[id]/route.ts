import { NextRequest, NextResponse } from 'next/server'
import { getDb, initDb } from '@/lib/db'
import type { Reference, ReferenceType } from '@/lib/types'

function mapReference(row: any): Reference {
  return {
    id: String(row.id),
    type: String(row.type) as ReferenceType,
    title: String(row.title),
    authors: JSON.parse(String(row.authors_json || '[]')),
    year: Number(row.year ?? 0),
    publisher: row.publisher ? String(row.publisher) : undefined,
    volume: row.volume ? String(row.volume) : undefined,
    issue: row.issue ? String(row.issue) : undefined,
    pages: row.pages ? String(row.pages) : undefined,
    doi: row.doi ? String(row.doi) : undefined,
    isbn: row.isbn ? String(row.isbn) : undefined,
    url: row.url ? String(row.url) : undefined,
    edition: row.edition ? String(row.edition) : undefined,
    verified: Number(row.verified) === 1,
    citationKey: String(row.citation_key ?? ''),
    createdAt: Number(row.created_at),
  }
}

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await initDb()
  const db = getDb()
  const result = await db.execute({ sql: 'SELECT * FROM references WHERE id = ?', args: [id] })
  const row = result.rows[0]
  if (!row) return NextResponse.json({ error: 'Reference not found' }, { status: 404 })
  return NextResponse.json({ reference: mapReference(row) })
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await initDb()
  const body = await req.json().catch(() => ({}))
  const db = getDb()
  const existing = await db.execute({ sql: 'SELECT id FROM references WHERE id = ?', args: [id] })
  if (existing.rows.length === 0) return NextResponse.json({ error: 'Reference not found' }, { status: 404 })

  await db.execute({
    sql: `UPDATE references SET type = COALESCE(?, type), title = COALESCE(?, title), authors_json = COALESCE(?, authors_json), year = COALESCE(?, year), publisher = COALESCE(?, publisher), volume = COALESCE(?, volume), issue = COALESCE(?, issue), pages = COALESCE(?, pages), doi = COALESCE(?, doi), isbn = COALESCE(?, isbn), url = COALESCE(?, url), edition = COALESCE(?, edition), verified = COALESCE(?, verified), citation_key = COALESCE(?, citation_key) WHERE id = ?`,
    args: [
      (body.type as ReferenceType) || null,
      body.title !== undefined ? String(body.title) : null,
      body.authors ? JSON.stringify(body.authors) : null,
      body.year === undefined ? null : Number(body.year),
      body.publisher !== undefined ? String(body.publisher) : null,
      body.volume !== undefined ? String(body.volume) : null,
      body.issue !== undefined ? String(body.issue) : null,
      body.pages !== undefined ? String(body.pages) : null,
      body.doi !== undefined ? String(body.doi) : null,
      body.isbn !== undefined ? String(body.isbn) : null,
      body.url !== undefined ? String(body.url) : null,
      body.edition !== undefined ? String(body.edition) : null,
      body.verified === undefined ? null : body.verified ? 1 : 0,
      body.citationKey !== undefined ? String(body.citationKey) : null,
      id,
    ],
  })
  const result = await db.execute({ sql: 'SELECT * FROM references WHERE id = ?', args: [id] })
  const row = result.rows[0]
  if (!row) return NextResponse.json({ error: 'Reference not found' }, { status: 404 })
  return NextResponse.json({ reference: mapReference(row) })
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await initDb()
  const db = getDb()
  const existing = await db.execute({ sql: 'SELECT id FROM references WHERE id = ?', args: [id] })
  if (existing.rows.length === 0) return NextResponse.json({ error: 'Reference not found' }, { status: 404 })
  await db.execute({ sql: 'DELETE FROM references WHERE id = ?', args: [id] })
  return NextResponse.json({ ok: true })
}
