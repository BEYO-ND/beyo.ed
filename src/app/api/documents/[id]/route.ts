import { NextRequest, NextResponse } from 'next/server'
import { apiBadRequest, apiError, apiNotFound } from '@/lib/apiResponse'
import { getDb, initDb } from '@/lib/db'
import { uid } from '@/lib/types'
import { type DocStatus, type DocType } from '@/lib/types'

interface Params {
  params: Promise<{ id: string }>
}

export async function GET(_req: NextRequest, { params }: Params) {
  const { id } = await params
  await initDb()
  const db = getDb()
  const result = await db.execute({ sql: 'SELECT * FROM documents WHERE id = ?', args: [id] })
  const row = result.rows[0]
  if (!row) return apiNotFound('Document not found')
  return NextResponse.json({
    document: {
      id: String(row.id),
      title: String(row.title),
      type: row.type as DocType,
      status: row.status as DocStatus,
      category: String(row.category),
      tags: JSON.parse(String(row.tags ?? '[]')),
      favorites: Number(row.favorites) === 1,
      templateId: (row.template_id as string) ?? undefined,
      templateName: (row.template_name as string) ?? undefined,
      author: String(row.author ?? ''),
      institution: (row.institution as string) ?? undefined,
      createdAt: Number(row.created_at),
      updatedAt: Number(row.updated_at),
      publishedAt: row.published_at ? Number(row.published_at) : undefined,
      publishedBy: (row.published_by as string) ?? undefined,
      content: row.content_json ? JSON.parse(String(row.content_json)) : null,
      meta: JSON.parse(String(row.meta_json || '{}')),
    },
  })
}

export async function PATCH(req: NextRequest, { params }: Params) {
  const { id } = await params
  await initDb()
  const body = await req.json().catch(() => ({}))
  const db = getDb()
  const now = Date.now()

  const current = await db.execute({ sql: 'SELECT updated_at FROM documents WHERE id = ?', args: [id] })
  if (current.rows.length === 0) return apiNotFound('Document not found')
  if (
    body.expectedUpdatedAt !== undefined &&
    Number(current.rows[0].updated_at) !== Number(body.expectedUpdatedAt)
  ) {
    return apiError('Document was modified in another tab or session.', 409, 'DOCUMENT_CONFLICT')
  }

  await db.execute({
    sql: `UPDATE documents SET
      title = COALESCE(?, title),
      status = COALESCE(?, status),
      category = COALESCE(?, category),
      tags = COALESCE(?, tags),
      favorites = COALESCE(?, favorites),
      published_at = COALESCE(?, published_at),
      published_by = COALESCE(?, published_by),
      content_json = COALESCE(?, content_json),
      meta_json = COALESCE(?, meta_json),
      updated_at = ?,
      updated_by = ?
      WHERE id = ?`,
    args: [
      String(body.title ?? '') || null,
      (body.status as DocStatus) || null,
      (body.category as string) || null,
      body.tags ? JSON.stringify(body.tags) : null,
      body.favorites === undefined ? null : body.favorites ? 1 : 0,
      body.publishedAt ? Number(body.publishedAt) : null,
      (body.publishedBy as string) ?? null,
      body.content ? JSON.stringify(body.content) : null,
      body.meta ? JSON.stringify(body.meta) : null,
      now,
      String(body.updatedBy ?? 'local'),
      id,
    ],
  })

  const result = await db.execute({ sql: 'SELECT * FROM documents WHERE id = ?', args: [id] })
  const row = result.rows[0]
  if (!row) return apiNotFound('Document not found')

  return NextResponse.json({
    document: {
      id: String(row.id),
      title: String(row.title),
      type: row.type as DocType,
      status: row.status as DocStatus,
      category: String(row.category),
      tags: JSON.parse(String(row.tags ?? '[]')),
      favorites: Number(row.favorites) === 1,
      author: String(row.author ?? ''),
      createdAt: Number(row.created_at),
      updatedAt: Number(row.updated_at),
      content: row.content_json ? JSON.parse(String(row.content_json)) : null,
      meta: JSON.parse(String(row.meta_json || '{}')),
    },
  })
}

export async function DELETE(req: NextRequest, { params }: Params) {
  const { id } = await params
  await initDb()
  const db = getDb()
  const permanent = new URL(req.url).searchParams.get('permanent') === '1'
  if (permanent) {
    const result = await db.execute({ sql: 'DELETE FROM documents WHERE id = ?', args: [id] })
    return NextResponse.json({ ok: Number(result.rowsAffected ?? 0) > 0, permanent: true })
  }
  const now = Date.now()
  const result = await db.execute({
    sql: 'UPDATE documents SET deleted_at = ?, updated_at = ? WHERE id = ? AND deleted_at IS NULL',
    args: [now, now, id],
  })
  return NextResponse.json({ ok: Number(result.rowsAffected ?? 0) > 0, deletedAt: now })
}
