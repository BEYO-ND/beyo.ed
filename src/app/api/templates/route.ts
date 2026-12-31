import { NextRequest, NextResponse } from 'next/server'
import { getDb, initDb } from '@/lib/db'
import { uid } from '@/lib/types'
import type { Template } from '@/lib/types'

export async function GET(req: NextRequest) {
  await initDb()
  const { searchParams } = new URL(req.url)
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
  const now = Date.now()
  const id = String(body.id ?? uid())
  const db = getDb()
  await db.execute({
    sql: `INSERT INTO templates (id, name, description, category, doc_type, status, is_default, builtin, config_json, created_at, updated_at, used_count)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET name = excluded.name, description = excluded.description, category = excluded.category, doc_type = excluded.doc_type, status = excluded.status, is_default = excluded.is_default, config_json = excluded.config_json, updated_at = excluded.updated_at`,
    args: [
      id,
      String(body.name ?? 'Untitled Template'),
      String(body.description ?? ''),
      String(body.category ?? 'Academic Papers'),
      String(body.docType ?? 'research-paper'),
      (body.status as Template['status']) || 'draft',
      body.isDefault ? 1 : 0,
      body.builtin ? 1 : 0,
      JSON.stringify(body.config ?? {}),
      now,
      now,
      Number(body.usedCount ?? 0),
    ],
  })
  return NextResponse.json({ template: { id, name: String(body.name), createdAt: now, updatedAt: now } })
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await initDb()
  const body = await req.json().catch(() => ({}))
  const db = getDb()
  await db.execute({
    sql: `UPDATE templates SET name = COALESCE(?, name), description = COALESCE(?, description), category = COALESCE(?, category), docType = COALESCE(?, doc_type), status = COALESCE(?, status), is_default = COALESCE(?, is_default), config_json = COALESCE(?, config_json), updated_at = ? WHERE id = ?`,
    args: [
      String(body.name ?? '') || null,
      String(body.description ?? '') || null,
      (body.category as string) || null,
      (body.docType as Template['docType']) || null,
      (body.status as Template['status']) || null,
      body.isDefault === undefined ? null : body.isDefault ? 1 : 0,
      body.config ? JSON.stringify(body.config) : null,
      Date.now(),
      id,
    ],
  })
  const result = await db.execute({ sql: 'SELECT * FROM templates WHERE id = ?', args: [id] })
  const row = result.rows[0]
  if (!row) return NextResponse.json({ error: 'Template not found' }, { status: 404 })
  return NextResponse.json({
    template: {
      id: String(row.id),
      name: String(row.name),
      description: String(row.description ?? ''),
      category: String(row.category ?? ''),
      docType: String(row.doc_type ?? 'research-paper') as Template['docType'],
      status: String(row.status ?? 'draft') as Template['status'],
      isDefault: Number(row.is_default) === 1,
      builtin: Number(row.builtin) === 1,
      config: JSON.parse(String(row.config_json || '{}')),
      createdAt: Number(row.created_at),
      updatedAt: Number(row.updated_at),
      usedCount: Number(row.used_count ?? 0),
    },
  })
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await initDb()
  const db = getDb()
  await db.execute({ sql: 'DELETE FROM templates WHERE id = ?', args: [id] })
  return NextResponse.json({ ok: true })
}
