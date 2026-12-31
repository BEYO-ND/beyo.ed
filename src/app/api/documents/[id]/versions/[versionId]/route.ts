import { NextRequest, NextResponse } from 'next/server'
import { apiBadRequest, apiNotFound } from '@/lib/apiResponse'
import { getDb, initDb } from '@/lib/db'

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string; versionId: string }> }
) {
  const { id, versionId } = await params
  await initDb()
  const db = getDb()
  const version = await db.execute({
    sql: 'SELECT * FROM document_versions WHERE id = ? AND doc_id = ?',
    args: [versionId, id],
  })
  const v = version.rows[0]
  if (!v) return apiNotFound('Version not found')

  const now = Date.now()
  await db.execute({
    sql: 'UPDATE documents SET content_json = ?, updated_at = ? WHERE id = ?',
    args: [String(v.content_json), now, id],
  })
  await db.execute({
    sql: 'UPDATE document_versions SET saved_at = ?, label = ? WHERE id = ?',
    args: [now, `Restored from v${v.version}`, versionId],
  })
  return NextResponse.json({ ok: true })
}
