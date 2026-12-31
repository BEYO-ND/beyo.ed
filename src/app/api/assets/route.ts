import { NextRequest, NextResponse } from 'next/server'
import { getDb, initDb } from '@/lib/db'
import { uid } from '@/lib/types'
import type { Asset, AssetKind } from '@/lib/types'
import { mkdir, writeFile } from 'fs/promises'
import path from 'path'

const MAX_SIZE = 15 * 1024 * 1024 // 15 MB

export async function GET(req: NextRequest) {
  await initDb()
  const { searchParams } = new URL(req.url)
  const kind = searchParams.get('kind') ?? 'all'
  const search = (searchParams.get('search') ?? '').trim()
  const db = getDb()
  let sql = 'SELECT * FROM assets WHERE 1=1'
  const args: (string | number)[] = []
  if (kind !== 'all') {
    sql += ' AND kind = ?'
    args.push(kind)
  }
  if (search) {
    sql += ' AND (name LIKE ? OR tags_json LIKE ?)'
    const like = `%${search}%`
    args.push(like, like)
  }
  sql += ' ORDER BY created_at DESC LIMIT 200'
  const result = await db.execute({ sql, args })
  const assets = result.rows.map((r) => ({
    id: String(r.id),
    name: String(r.name),
    kind: String(r.kind ?? 'image') as AssetKind,
    mime: String(r.mime ?? 'image/png'),
    size: Number(r.size ?? 0),
    path: String(r.path ?? ''),
    dataUrl: (r.data_url as string) ?? undefined,
    width: r.width ? Number(r.width) : undefined,
    height: r.height ? Number(r.height) : undefined,
    usedBy: JSON.parse(String(r.used_by_json || '[]')),
    createdAt: Number(r.created_at),
    tags: JSON.parse(String(r.tags_json || '[]')),
  }))
  return NextResponse.json({ assets })
}

export async function POST(req: NextRequest) {
  await initDb()
  const formData = await req.formData()
  const file = formData.get('file')
  const kind = (formData.get('kind') as string) || 'image'
  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'No file uploaded' }, { status: 400 })
  }
  if (!file.type.startsWith('image/') && kind === 'image') {
    return NextResponse.json({ error: 'Only image files are allowed' }, { status: 400 })
  }
  if (file.size > MAX_SIZE) {
    return NextResponse.json({ error: 'File exceeds the 15 MB limit' }, { status: 413 })
  }
  const buffer = Buffer.from(await file.arrayBuffer())
  const ext = path.extname(file.name) || '.png'
  const safeName = `${Date.now().toString(36)}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '-')}${ext}`
  const dir = path.join(process.cwd(), 'data', 'assets', kind)
  await mkdir(dir, { recursive: true })
  const filePath = path.join(dir, safeName)
  await writeFile(filePath, buffer)

  const dataUrl = `data:${file.type};base64,${buffer.toString('base64')}`
  const id = uid()
  const db = getDb()
  const now = Date.now()
  await db.execute({
    sql: `INSERT INTO assets (id, name, kind, mime, size, path, data_url, used_by_json, created_at, tags_json) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [id, safeName, kind, file.type, file.size, `assets/${kind}/${safeName}`, dataUrl, JSON.stringify([]), now, JSON.stringify([kind])],
  })
  const result = await db.execute({ sql: 'SELECT * FROM assets WHERE id = ?', args: [id] })
  const row = result.rows[0]
  const asset: Asset = {
    id,
    name: safeName,
    kind,
    mime: file.type,
    size: file.size,
    path: `assets/${kind}/${safeName}`,
    dataUrl,
    usedBy: [],
    createdAt: now,
    tags: [kind],
  }
  return NextResponse.json({ asset })
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await initDb()
  const db = getDb()
  const result = await db.execute({ sql: 'DELETE FROM assets WHERE id = ?', args: [id] })
  return NextResponse.json({ ok: (result.rowsAffected[0]?.changes ?? 0) > 0 })
}
