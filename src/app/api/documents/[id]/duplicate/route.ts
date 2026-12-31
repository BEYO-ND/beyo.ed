import { NextRequest, NextResponse } from 'next/server'
import { getDb, initDb } from '@/lib/db'
import { uid } from '@/lib/types'
import { apiNotFound } from '@/lib/apiResponse'

export async function POST(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await initDb()
  const db = getDb()
  const result = await db.execute({ sql: 'SELECT * FROM documents WHERE id = ?', args: [id] })
  const row: any = result.rows[0]
  if (!row) return apiNotFound('Document not found')

  const now = Date.now()
  const newId = uid()
  const title = `${String(row.title ?? 'Untitled')} (Copy)`

  await db.execute({
    sql: `INSERT INTO documents (id, title, type, status, category, tags, favorites, template_id, template_name, author, institution, created_at, updated_at, published_at, published_by, content_json, meta_json, created_by, updated_by)
          VALUES (?, ?, ?, 'draft', ?, ?, 0, ?, ?, ?, ?, ?, ?, NULL, NULL, ?, ?, 'local', 'local')`,
    args: [
      newId,
      title,
      String(row.type),
      String(row.category ?? 'General Knowledge'),
      String(row.tags ?? '[]'),
      row.template_id ?? null,
      row.template_name ?? null,
      String(row.author ?? ''),
      row.institution ?? null,
      now,
      now,
      row.content_json ?? null,
      String(row.meta_json ?? '{}'),
    ],
  })

  const created = await db.execute({ sql: 'SELECT * FROM documents WHERE id = ?', args: [newId] })
  const c: any = created.rows[0]
  return NextResponse.json({
    document: {
      id: String(c.id),
      title: String(c.title),
      type: c.type,
      status: c.status,
      category: String(c.category),
      tags: JSON.parse(String(c.tags ?? '[]')),
      favorites: Number(c.favorites) === 1,
      templateId: c.template_id ?? undefined,
      templateName: c.template_name ?? undefined,
      author: String(c.author ?? ''),
      institution: c.institution ?? undefined,
      createdAt: Number(c.created_at),
      updatedAt: Number(c.updated_at),
      content: c.content_json ? JSON.parse(String(c.content_json)) : null,
      meta: JSON.parse(String(c.meta_json || '{}')),
    },
  }, { status: 201 })
}
