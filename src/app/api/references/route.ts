import { NextRequest, NextResponse } from 'next/server'
import { getDb, initDb } from '@/lib/db'
import { uid } from '@/lib/types'
import type { Reference, ReferenceType } from '@/lib/types'

export async function GET(req: NextRequest) {
  await initDb()
  const { searchParams } = new URL(req.url)
  const type = searchParams.get('type') ?? 'all'
  const verified = searchParams.get('verified') === '1'
  const db = getDb()
  let sql = 'SELECT * FROM references WHERE 1=1'
  const args: (string | number)[] = []
  if (type !== 'all') {
    sql += ' AND type = ?'
    args.push(type)
  }
  if (verified) {
    sql += ' AND verified = 1'
  }
  sql += ' ORDER BY year DESC, title ASC LIMIT 300'
  const result = await db.execute({ sql, args })
  const refs = result.rows.map((r) => ({
    id: String(r.id),
    type: r.type as ReferenceType,
    title: String(r.title ?? ''),
    authors: JSON.parse(String(r.authors_json || '[]')),
    year: Number(r.year ?? 0),
    publisher: (r.publisher as string) ?? undefined,
    volume: (r.volume as string) ?? undefined,
    issue: (r.issue as string) ?? undefined,
    pages: (r.pages as string) ?? undefined,
    doi: (r.doi as string) ?? undefined,
    isbn: (r.isbn as string) ?? undefined,
    url: (r.url as string) ?? undefined,
    edition: (r.edition as string) ?? undefined,
    verified: Number(r.verified) === 1,
    citationKey: String(r.citation_key ?? ''),
    createdAt: Number(r.created_at),
  }))
  return NextResponse.json({ references: refs })
}

export async function POST(req: NextRequest) {
  await initDb()
  const body = await req.json().catch(() => ({}))
  const db = getDb()
  const id = String(body.id ?? uid())
  const now = Date.now()
  const ref = {
    id,
    type: String(body.type ?? 'book') as ReferenceType,
    title: String(body.title ?? ''),
    authors: Array.isArray(body.authors) ? (body.authors as string[]) : [],
    year: Number(body.year ?? 0),
    publisher: (body.publisher as string) ?? undefined,
    volume: (body.volume as string) ?? undefined,
    issue: (body.issue as string) ?? undefined,
    pages: (body.pages as string) ?? undefined,
    doi: (body.doi as string) ?? undefined,
    isbn: (body.isbn as string) ?? undefined,
    url: (body.url as string) ?? undefined,
    edition: (body.edition as string) ?? undefined,
    verified: body.verified ? 1 : 0,
    citationKey: String(body.citationKey ?? `ref-${id}`),
    createdAt: now,
  }
  await db.execute({
    sql: `INSERT INTO references (id, type, title, authors_json, year, publisher, volume, issue, pages, doi, isbn, url, edition, verified, citation_key, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET type = excluded.type, title = excluded.title, authors_json = excluded.authors_json, year = excluded.year, publisher = excluded.publisher, volume = excluded.volume, issue = excluded.issue, pages = excluded.pages, doi = excluded.doi, isbn = excluded.isbn, url = excluded.url, edition = excluded.edition, verified = excluded.verified, citation_key = excluded.citation_key`,
    args: [
      id,
      ref.type,
      ref.title,
      JSON.stringify(ref.authors),
      ref.year,
      ref.publisher ?? null,
      ref.volume ?? null,
      ref.issue ?? null,
      ref.pages ?? null,
      ref.doi ?? null,
      ref.isbn ?? null,
      ref.url ?? null,
      ref.edition ?? null,
      ref.verified,
      ref.citationKey,
      ref.createdAt,
    ],
  })
  return NextResponse.json({ reference: ref })
}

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
