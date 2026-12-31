import { NextRequest, NextResponse } from 'next/server'
import { getDb, initDb } from '@/lib/db'
import { uid } from '@/lib/types'
import type { Reference, ReferenceType } from '@/lib/types'

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await initDb()
  const body = await req.json().catch(() => ({}))
  const db = getDb()
  await db.execute({
    sql: `UPDATE references SET type = COALESCE(?, type), title = COALESCE(?, title), authors_json = COALESCE(?, authors_json), year = COALESCE(?, year), publisher = COALESCE(?, publisher), volume = COALESCE(?, volume), issue = COALESCE(?, issue), pages = COALESCE(?, pages), doi = COALESCE(?, doi), isbn = COALESCE(?, isbn), url = COALESCE(?, url), edition = COALESCE(?, edition), verified = COALESCE(?, verified), citation_key = COALESCE(?, citation_key) WHERE id = ?`,
    args: [
      (body.type as ReferenceType) || null,
      String(body.title ?? '') || null,
      body.authors ? JSON.stringify(body.authors) : null,
      body.year === undefined ? null : Number(body.year),
      (body.publisher as string) || null,
      (body.volume as string) || null,
      (body.issue as string) || null,
      (body.pages as string) || null,
      (body.doi as string) || null,
      (body.isbn as string) || null,
      (body.url as string) || null,
      (body.edition as string) || null,
      body.verified === undefined ? null : body.verified ? 1 : 0,
      (body.citationKey as string) || null,
      id,
    ],
  })
  const result = await db.execute({ sql: 'SELECT * FROM references WHERE id = ?', args: [id] })
  const row = result.rows[0]
  if (!row) return NextResponse.json({ error: 'Reference not found' }, { status: 404 })
  return NextResponse.json({
    reference: {
      id: String(row.id),
      type: row.type as ReferenceType,
      title: String(row.title ?? ''),
      authors: JSON.parse(String(row.authors_json || '[]')),
      year: Number(row.year ?? 0),
      verified: Number(row.verified) === 1,
      citationKey: String(row.citation_key ?? ''),
      createdAt: Number(row.created_at),
    },
  })
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await initDb()
  const db = getDb()
  await db.execute({ sql: 'DELETE FROM references WHERE id = ?', args: [id] })
  return NextResponse.json({ ok: true })
}
