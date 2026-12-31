import { NextRequest, NextResponse } from 'next/server'
import { apiBadRequest, apiNotFound } from '@/lib/apiResponse'
import { getDb, initDb } from '@/lib/db'
import { uid } from '@/lib/types'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await initDb()
  const db = getDb()
  const result = await db.execute({
    sql: 'SELECT id, version, saved_at, label, content_json, author FROM document_versions WHERE doc_id = ? ORDER BY version DESC LIMIT 50',
    args: [id],
  })
  const versions = result.rows.map((r) => ({
    id: String(r.id),
    version: Number(r.version),
    savedAt: Number(r.saved_at),
    label: String(r.label ?? ''),
    content: JSON.parse(String(r.content_json)),
    author: String(r.author ?? 'local'),
  }))
  return NextResponse.json({ versions })
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await initDb()
  const body = await req.json().catch(() => ({}))
  const db = getDb()
  const doc = await db.execute({ sql: 'SELECT id FROM documents WHERE id = ?', args: [id] })
  if (doc.rows.length === 0)
    return apiNotFound('Document not found')

  const content = body.content ?? {}
  const version = (
    await db.execute({
      sql: 'SELECT COALESCE(MAX(version), 0) AS m FROM document_versions WHERE doc_id = ?',
      args: [id],
    })
  ).rows[0]
  const nextVersion = Number(version?.m ?? 0) + 1
  const versionId = uid()

  await db.execute({
    sql: `INSERT INTO document_versions (id, doc_id, version, saved_at, label, content_json, author)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(doc_id, version) DO UPDATE SET saved_at = excluded.saved_at, label = excluded.label, content_json = excluded.content_json, author = excluded.author`,
    args: [
      versionId,
      id,
      nextVersion,
      Date.now(),
      String(body.label ?? `Version ${nextVersion}`),
      JSON.stringify(content),
      'local',
    ],
  })

  const now = Date.now()
  await db.execute({
    sql: 'UPDATE documents SET content_json = ?, updated_at = ? WHERE id = ?',
    args: [JSON.stringify(content), now, id],
  })

  return NextResponse.json({ version: nextVersion, versionId })
}

export async function PUT() {
  return NextResponse.json({ ok: true })
}
