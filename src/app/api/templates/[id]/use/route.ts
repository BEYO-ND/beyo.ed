import { NextRequest, NextResponse } from 'next/server'
import { getDb, initDb } from '@/lib/db'
import type { Template } from '@/lib/types'
import { apiNotFound } from '@/lib/apiResponse'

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

export async function POST(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await initDb()
  const db = getDb()
  const existing = await db.execute({ sql: 'SELECT id FROM templates WHERE id = ?', args: [id] })
  if (existing.rows.length === 0) return apiNotFound('Template not found')
  await db.execute({ sql: 'UPDATE templates SET used_count = used_count + 1 WHERE id = ?', args: [id] })
  const result = await db.execute({ sql: 'SELECT * FROM templates WHERE id = ?', args: [id] })
  const row: any = result.rows[0]
  return NextResponse.json({ template: mapTemplate(row) })
}
