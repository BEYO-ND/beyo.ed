import { NextRequest, NextResponse } from 'next/server'
import { getDb, initDb } from '@/lib/db'
import { uid } from '@/lib/types'
import type { Template } from '@/lib/types'
import { apiBadRequest } from '@/lib/apiResponse'
import { createTemplateSchema } from '@/lib/validation'

export async function GET(req: NextRequest) {
  await initDb()
  const { searchParams } = new URL(req.url)
  const limit = Math.min(200, Math.max(1, Number(searchParams.get('limit') ?? 100)))
  const offset = Math.max(0, Number(searchParams.get('offset') ?? 0))
  const category = searchParams.get('category') ?? 'all'
  const docType = searchParams.get('docType') ?? 'all'

  const db = getDb()
  let sql = 'SELECT * FROM templates WHERE 1=1'
  const args: (string | number)[] = []
  if (category !== 'all') {
    sql += ' AND category = ?'
    args.push(category)
  }
  if (docType && docType !== 'all') {
    sql += ' AND doc_type = ?'
    args.push(docType)
  }
  sql += ' ORDER BY is_default DESC, updated_at DESC'

  const result = await db.execute({ sql, args })
  const templates = result.rows.map((r) => ({
    id: String(r.id),
    name: String(r.name),
    description: String(r.description ?? ''),
    category: String(r.category ?? ''),
    docType: String(r.doc_type ?? 'research-paper') as Template['docType'],
    status: String(r.status ?? 'draft') as Template['status'],
    isDefault: Number(r.is_default) === 1,
    builtin: Number(r.builtin) === 1,
    config: JSON.parse(String(r.config_json || '{}')),
    createdAt: Number(r.created_at),
    updatedAt: Number(r.updated_at),
    usedCount: Number(r.used_count ?? 0),
  }))
  return NextResponse.json({ templates })
}

export async function POST(req: NextRequest) {
  await initDb()
  const body = await req.json().catch(() => ({}))
  const parsed = createTemplateSchema.safeParse(body)
  if (!parsed.success) return apiBadRequest(parsed.error.issues[0]?.message ?? 'Invalid request body')
  const data = parsed.data
  const now = Date.now()
  const id = String(body.id ?? uid())
  const db = getDb()
  await db.execute({
    sql: `INSERT INTO templates (id, name, description, category, doc_type, status, is_default, builtin, config_json, created_at, updated_at, used_count)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET name = excluded.name, description = excluded.description, category = excluded.category, doc_type = excluded.doc_type, status = excluded.status, is_default = excluded.is_default, config_json = excluded.config_json, updated_at = excluded.updated_at`,
    args: [
      id,
      String(data.name),
      String(data.description ?? ''),
      String(data.category ?? 'Academic Papers'),
      String(data.docType ?? 'research-paper'),
      (body.status as Template['status']) || 'draft',
      data.isDefault ? 1 : 0,
      body.builtin ? 1 : 0,
      JSON.stringify(data.config ?? {}),
      now,
      now,
      Number(body.usedCount ?? 0),
    ],
  })
  return NextResponse.json({
    template: { id, name: String(body.name), createdAt: now, updatedAt: now },
  })
}
