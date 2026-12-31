import { NextRequest, NextResponse } from 'next/server'
import { apiBadRequest, apiNotFound } from '@/lib/apiResponse'
import { createDocumentSchema } from '@/lib/validation'
import { getDb, initDb } from '@/lib/db'
import { uid } from '@/lib/types'
import { ALL_DOC_TYPES, type DocStatus, type DocType } from '@/lib/types'

export async function GET(req: NextRequest) {
  await initDb()
  const { searchParams } = new URL(req.url)
  const status = searchParams.get('status') ?? 'all'
  const type = searchParams.get('type') ?? 'all'
  const category = searchParams.get('category') ?? 'all'
  const search = (searchParams.get('search') ?? '').trim()
  const favorites = searchParams.get('favorites') === '1'
  const sort = searchParams.get('sort') ?? 'updated'
  const limit = Math.min(200, Math.max(1, Number(searchParams.get('limit') ?? 50)))
  const offset = Math.max(0, Number(searchParams.get('offset') ?? 0))

  const db = getDb()
  const trash = searchParams.get('trash') === '1'
  let sql = 'SELECT * FROM documents WHERE 1=1'
  sql += trash ? ' AND deleted_at IS NOT NULL' : ' AND deleted_at IS NULL'
  const args: (string | number | null)[] = []

  if (status !== 'all') {
    sql += ' AND status = ?'
    args.push(status)
  }
  if (type !== 'all') {
    sql += ' AND type = ?'
    args.push(type)
  }
  if (category !== 'all') {
    sql += ' AND category = ?'
    args.push(category)
  }
  if (favorites) {
    sql += ' AND favorites = 1'
  }
  if (search) {
    sql += ' AND (title LIKE ? OR author LIKE ? OR institution LIKE ? OR category LIKE ?)'
    const like = `%${search}%`
    args.push(like, like, like, like)
  }

  sql += sort === 'title' ? ' ORDER BY LOWER(title) ASC LIMIT ? OFFSET ?' : ' ORDER BY updated_at DESC LIMIT ? OFFSET ?'
  args.push(limit, offset)

  const result = await db.execute({ sql, args })
  const rows = result.rows.map((r) => ({
    id: String(r.id),
    title: String(r.title),
    type: r.type as DocType,
    status: r.status as DocStatus,
    category: String(r.category),
    tags: JSON.parse(String(r.tags ?? '[]')),
    favorites: Number(r.favorites) === 1,
    templateId: (r.template_id as string) ?? undefined,
    templateName: (r.template_name as string) ?? undefined,
    author: String(r.author ?? ''),
    institution: (r.institution as string) ?? undefined,
    createdAt: Number(r.created_at),
    updatedAt: Number(r.updated_at),
    publishedAt: r.published_at ? Number(r.published_at) : undefined,
    publishedBy: (r.published_by as string) ?? undefined,
    content: r.content_json ? JSON.parse(String(r.content_json)) : null,
    meta: JSON.parse(String(r.meta_json || '{}')),
  }))

  return NextResponse.json({ documents: rows })
}

export async function POST(req: NextRequest) {
  await initDb()
  const body = await req.json().catch(() => ({}))
  const parsed = createDocumentSchema.safeParse(body)
  if (!parsed.success) return apiBadRequest(parsed.error.issues[0]?.message ?? 'Invalid request body')
  const title = String((parsed.data.title ?? (body as any).title) ?? '').trim()
  const type = String(parsed.data.type ?? '') as DocType
  const status = ((parsed.data.status ?? 'draft') as DocStatus) || 'draft'
  const author = String(parsed.data.author ?? 'Local Author')

  if (!ALL_DOC_TYPES.includes(type))
    return apiBadRequest('Invalid document type')

  const now = Date.now()
  const id = String(body.id ?? uid())
  const db = getDb()

  await db.execute({
    sql: `INSERT INTO documents (id, title, type, status, category, tags, favorites, template_id, template_name, author, institution, created_at, updated_at, published_at, published_by, content_json, meta_json, created_by, updated_by)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           title = excluded.title, type = excluded.type, status = excluded.status, category = excluded.category,
           tags = excluded.tags, favorites = excluded.favorites, template_id = excluded.template_id, template_name = excluded.template_name,
           author = excluded.author, institution = excluded.institution, published_at = excluded.published_at, published_by = excluded.published_by,
           content_json = excluded.content_json, meta_json = excluded.meta_json, updated_at = excluded.updated_at, updated_by = excluded.updated_by`,
    args: [
      id,
      title,
      type,
      status,
      String(body.category ?? 'General Knowledge'),
      JSON.stringify(body.tags ?? []),
      body.favorites ? 1 : 0,
      (body.templateId as string) ?? null,
      (body.templateName as string) ?? null,
      author,
      (body.institution as string) ?? null,
      now,
      now,
      body.publishedAt ? Number(body.publishedAt) : null,
      (body.publishedBy as string) ?? null,
      body.content ? JSON.stringify(body.content) : null,
      JSON.stringify(body.meta ?? {}),
      String(body.createdBy ?? 'local'),
      String(body.updatedBy ?? 'local'),
    ],
  })

  return NextResponse.json({
    document: { id, title, type, status, createdAt: now, updatedAt: now },
  })
}
