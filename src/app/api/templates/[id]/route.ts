import { NextRequest, NextResponse } from 'next/server'
import { getDb, initDb } from '@/lib/db'
import { uid } from '@/lib/types'
import type { Template } from '@/lib/types'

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
