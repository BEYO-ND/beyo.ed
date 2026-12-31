import { NextRequest, NextResponse } from 'next/server'
import { getDb, initDb } from '@/lib/db'
import { uid } from '@/lib/types'

export async function GET(req: NextRequest) {
  await initDb()
  const { searchParams } = new URL(req.url)
  const docId = searchParams.get('docId') ?? undefined
  const db = getDb()
  let sql = 'SELECT c.id, c.reference_id, c.doc_id, c.quote, c.page, c.created_at, r.type, r.title, r.authors, r.year, r.publisher, r.volume, r.issue, r.pages, r.doi, r.url, r.verified, r.citation_key FROM citations c JOIN references r ON r.id = c.reference_id WHERE 1=1'
  const args: (string | number)[] = []
  if (docId) {
    sql += ' AND c.doc_id = ?'
    args.push(docId)
  }
  sql += ' ORDER BY c.created_at DESC LIMIT 200'
  const result = await db.execute({ sql, args })
  const citations = result.rows.map((r) => ({
    id: String(r.id),
    referenceId: String(r.reference_id),
    docId: (r.doc_id as string) ?? undefined,
    quote: (r.quote as string) ?? undefined,
    page: r.page ? Number(r.page) : undefined,
    createdAt: Number(r.created_at),
    reference: {
      id: String(r.reference_id),
      type: r.type as string,
      title: String(r.title ?? ''),
      authors: JSON.parse(String(r.authors ?? '[]')),
      year: Number(r.year ?? 0),
      publisher: (r.publisher as string) ?? undefined,
      doi: (r.doi as string) ?? undefined,
      url: (r.url as string) ?? undefined,
      verified: Number(r.verified) === 1,
      citationKey: String(r.citation_key ?? ''),
    },
  }))
  return NextResponse.json({ citations })
}

export async function POST(req: NextRequest) {
  await initDb()
  const body = await req.json().catch(() => ({}))
  const db = getDb()
  const id = uid()
  const now = Date.now()
  await db.execute({
    sql: 'INSERT INTO citations (id, reference_id, doc_id, quote, page, created_at) VALUES (?, ?, ?, ?, ?, ?)',
    args: [id, String(body.referenceId), (body.docId as string) ?? null, (body.quote as string) ?? null, body.page ? Number(body.page) : null, now],
  })
  return NextResponse.json({ citation: { id } })
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await initDb()
  const db = getDb()
  await db.execute({ sql: 'DELETE FROM citations WHERE id = ?', args: [id] })
  return NextResponse.json({ ok: true })
}
