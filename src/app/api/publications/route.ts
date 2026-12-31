import { NextRequest, NextResponse } from 'next/server'
import { getDb, initDb } from '@/lib/db'

export async function GET(req: NextRequest) {
  await initDb()
  const { searchParams } = new URL(req.url)
  const limit = Math.min(200, Math.max(1, Number(searchParams.get('limit') ?? 100)))
  const offset = Math.max(0, Number(searchParams.get('offset') ?? 0))
  const db = getDb()
  const pubs = await db.execute({
    sql: 'SELECT * FROM publications ORDER BY published_at DESC LIMIT ? OFFSET ?',
    args: [limit, offset],
  })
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
    args: [
      id,
      String(body.docId ?? ''),
      String(body.title ?? ''),
      String(body.venue ?? ''),
      (body.status as 'draft' | 'in-review' | 'accepted' | 'published') ?? 'draft',
      (body.doi as string) ?? null,
      body.publishedAt ? Number(body.publishedAt) : null,
      String(body.version ?? '1.0'),
      now,
    ],
  })
  const pubs = await db.execute({
    sql: 'SELECT * FROM publications ORDER BY published_at DESC LIMIT 100',
  })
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
