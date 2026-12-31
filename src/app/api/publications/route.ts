import { NextRequest, NextResponse } from 'next/server'
import { getDb, initDb } from '@/lib/db'

export async function GET() {
  await initDb()
  const db = getDb()
  const pubs = await db.execute({ sql: 'SELECT * FROM publications ORDER BY published_at DESC LIMIT 100' })
  const publications = pubs.rows.map((r) => ({
    id: String(r.id),
    docId: String(r.doc_id),
    title: String(r.title),
    venue: String(r.venue ?? ''),
    status: String(r.status ?? 'draft') as 'draft' | 'in-review' | 'accepted' | 'published',
    doi: (r.doi as string) ?? undefined,
    publishedAt: r.published_at ? Number(r.published_at) : undefined,
    version: String(r.version ?? '1.0'),
  }))
  return NextResponse.json({ publications })
}

export async function POST(req: NextRequest) {
  await initDb()
  const body = await req.json().catch(() => ({}))
  const db = getDb()
  const id = `pub-${Date.now().toString(36)}`
  const now = Date.now()
  await db.execute({
    sql: `INSERT INTO publications (id, doc_id, title, venue, status, doi, published_at, version, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [id, String(body.docId ?? ''), String(body.title ?? ''), String(body.venue ?? ''), (body.status as 'draft' | 'in-review' | 'accepted' | 'published') ?? 'draft', (body.doi as string) ?? null, body.publishedAt ? Number(body.publishedAt) : null, String(body.version ?? '1.0'), now],
  })
  const pubs = await db.execute({ sql: 'SELECT * FROM publications ORDER BY published_at DESC LIMIT 100' })
  const publications = pubs.rows.map((r) => ({
    id: String(r.id),
    docId: String(r.doc_id),
    title: String(r.title),
    venue: String(r.venue ?? ''),
    status: String(r.status ?? 'draft') as 'draft' | 'in-review' | 'accepted' | 'published',
    doi: (r.doi as string) ?? undefined,
    publishedAt: r.published_at ? Number(r.published_at) : undefined,
    version: String(r.version ?? '1.0'),
  }))
  return NextResponse.json({ publications })
}

export async function PATCH(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await initDb()
  const body = await _req.json().catch(() => ({}))
  const db = getDb()
  await db.execute({
    sql: 'UPDATE publications SET title = COALESCE(?, title), venue = COALESCE(?, venue), status = COALESCE(?, status), doi = COALESCE(?, doi), published_at = COALESCE(?, published_at), version = COALESCE(?, version) WHERE id = ?',
    args: [String(body.title ?? '') || null, String(body.venue ?? '') || null, (body.status as 'draft' | 'in-review' | 'accepted' | 'published') || null, (body.doi as string) || null, body.publishedAt ? Number(body.publishedAt) : null, String(body.version ?? '') || null, id],
  })
  const pubs = await db.execute({ sql: 'SELECT * FROM publications ORDER BY published_at DESC LIMIT 100' })
  const publications = pubs.rows.map((r) => ({
    id: String(r.id),
    docId: String(r.doc_id),
    title: String(r.title),
    venue: String(r.venue ?? ''),
    status: String(r.status ?? 'draft') as 'draft' | 'in-review' | 'accepted' | 'published',
    doi: (r.doi as string) ?? undefined,
    publishedAt: r.published_at ? Number(r.published_at) : undefined,
    version: String(r.version ?? '1.0'),
  }))
  return NextResponse.json({ publications })
}
