import { NextRequest, NextResponse } from 'next/server'
import { getDb, initDb } from '@/lib/db'
import { uid } from '@/lib/types'

export async function GET(req: NextRequest) {
  await initDb()
  const { searchParams } = new URL(req.url)
  const docId = searchParams.get('docId') ?? undefined
  const db = getDb()
  let sql = 'SELECT * FROM exports WHERE 1=1'
  const args: (string | number)[] = []
  if (docId) {
    sql += ' AND doc_id = ?'
    args.push(docId)
  }
  sql += ' ORDER BY created_at DESC LIMIT 100'
  const result = await db.execute({ sql, args })
  const exports = result.rows.map((r) => ({
    id: String(r.id),
    docId: (r.doc_id as string) ?? undefined,
    docTitle: String(r.doc_title ?? ''),
    format: String(r.format) as 'pdf' | 'docx' | 'html' | 'markdown' | 'template-json',
    fileName: String(r.file_name ?? ''),
    size: r.size ? Number(r.size) : undefined,
    status: String(r.status ?? 'completed') as 'completed' | 'failed',
    published: Number(r.published) === 1,
    createdAt: Number(r.created_at),
  }))
  return NextResponse.json({ exports })
}

export async function POST(req: NextRequest) {
  await initDb()
  const body = await req.json().catch(() => ({}))
  const db = getDb()
  const id = uid()
  const now = Date.now()
  await db.execute({
    sql: `INSERT INTO exports (id, doc_id, doc_title, format, file_name, size, status, published, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [id, (body.docId as string) ?? null, String(body.docTitle ?? 'Untitled'), String(body.format ?? 'pdf'), String(body.fileName ?? 'export'), body.size ? Number(body.size) : null, 'completed', body.published ? 1 : 0, now],
  })
  return NextResponse.json({ export: { id } })
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await initDb()
  const db = getDb()
  await db.execute({ sql: 'DELETE FROM exports WHERE id = ?', args: [id] })
  return NextResponse.json({ ok: true })
}
