import { NextRequest, NextResponse } from 'next/server'
import { getDb, initDb } from '@/lib/db'
import type { Template } from '@/lib/types'

function mapTemplate(row: any): Template {
  return {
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
  }
}

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await initDb()
  const db = getDb()
  const result = await db.execute({ sql: 'SELECT * FROM templates WHERE id = ?', args: [id] })
  const row = result.rows[0]
  if (!row) return NextResponse.json({ error: 'Template not found' }, { status: 404 })
  return NextResponse.json({ template: mapTemplate(row) })
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await initDb()
  const body = await req.json().catch(() => ({}))
  const db = getDb()

  const existing = await db.execute({ sql: 'SELECT id FROM templates WHERE id = ?', args: [id] })
  if (existing.rows.length === 0) return NextResponse.json({ error: 'Template not found' }, { status: 404 })

  if (body.name !== undefined && !String(body.name).trim()) {
    return NextResponse.json({ error: 'Template name cannot be empty' }, { status: 400 })
  }

  const nextIsDefault = body.isDefault === undefined ? null : body.isDefault ? 1 : 0
  if (nextIsDefault === 1) {
    await db.execute({ sql: 'UPDATE templates SET is_default = 0 WHERE id != ?', args: [id] })
  }

  await db.execute({
    sql: `UPDATE templates SET
      name = COALESCE(?, name),
      description = COALESCE(?, description),
      category = COALESCE(?, category),
      doc_type = COALESCE(?, doc_type),
      status = COALESCE(?, status),
      is_default = COALESCE(?, is_default),
      config_json = COALESCE(?, config_json),
      updated_at = ?
      WHERE id = ?`,
    args: [
      body.name !== undefined ? String(body.name).trim() : null,
      body.description !== undefined ? String(body.description) : null,
      body.category !== undefined ? String(body.category) : null,
      body.docType !== undefined ? String(body.docType) : null,
      body.status !== undefined ? String(body.status) : null,
      nextIsDefault,
      body.config !== undefined ? JSON.stringify(body.config) : null,
      Date.now(),
      id,
    ],
  })

  const result = await db.execute({ sql: 'SELECT * FROM templates WHERE id = ?', args: [id] })
  const row = result.rows[0]
  if (!row) return NextResponse.json({ error: 'Template not found' }, { status: 404 })
  return NextResponse.json({ template: mapTemplate(row) })
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await initDb()
  const db = getDb()
  const existing = await db.execute({ sql: 'SELECT id, builtin FROM templates WHERE id = ?', args: [id] })
  const row = existing.rows[0]
  if (!row) return NextResponse.json({ error: 'Template not found' }, { status: 404 })
  if (Number(row.builtin) === 1) return NextResponse.json({ error: 'Built-in templates cannot be deleted' }, { status: 400 })

  await db.execute({ sql: 'DELETE FROM templates WHERE id = ?', args: [id] })
  return NextResponse.json({ ok: true })
}
