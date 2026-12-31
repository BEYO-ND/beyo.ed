import { NextRequest, NextResponse } from 'next/server'
import { getDb, initDb } from '@/lib/db'
import { uid } from '@/lib/types'

export async function GET(req: NextRequest) {
  await initDb()
  const { searchParams } = new URL(req.url)
  const limit = Math.min(200, Math.max(1, Number(searchParams.get('limit') ?? 100)))
  const offset = Math.max(0, Number(searchParams.get('offset') ?? 0))
  const docId = searchParams.get('docId') ?? undefined
  const db = getDb()
  let sql = 'SELECT * FROM exports WHERE 1=1'
  const args: (string | number)[] = []
  if (docId) {
    sql += ' AND doc_id = ?'
    args.push(docId)
  }
  sql += ' ORDER BY created_at DESC LIMIT ? OFFSET ?'
  args.push(limit, offset)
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
  const format = String(body.format ?? 'pdf')
  const fileName = String(body.fileName ?? 'export')
  const docTitle = String(body.docTitle ?? 'Untitled')
  const status = body.status === 'failed' ? 'failed' : 'completed'

  await db.execute({
    sql: `INSERT INTO exports (id, doc_id, doc_title, format, file_name, size, status, published, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [
      id,
      (body.docId as string) ?? null,
      docTitle,
      format,
      fileName,
      body.size !== undefined && body.size !== null ? Number(body.size) : null,
      status,
      body.published ? 1 : 0,
      now,
    ],
  })

  return NextResponse.json({
    export: {
      id,
      docId: (body.docId as string) ?? undefined,
      docTitle,
      format,
      fileName,
      size: body.size !== undefined && body.size !== null ? Number(body.size) : undefined,
      status,
      published: Boolean(body.published),
      createdAt: now,
    },
  }, { status: 201 })
}
