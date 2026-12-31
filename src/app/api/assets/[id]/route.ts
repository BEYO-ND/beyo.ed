import { NextRequest, NextResponse } from 'next/server'
import { getDb, initDb } from '@/lib/db'
import type { Asset, AssetKind } from '@/lib/types'

function mapAsset(row: any): Asset {
  return {
    id: String(row.id),
    name: String(row.name),
    kind: String(row.kind ?? 'image') as AssetKind,
    mime: String(row.mime ?? 'image/png'),
    size: Number(row.size ?? 0),
    path: String(row.path ?? ''),
    dataUrl: (row.data_url as string) ?? undefined,
    width: row.width ? Number(row.width) : undefined,
    height: row.height ? Number(row.height) : undefined,
    usedBy: JSON.parse(String(row.used_by_json || '[]')),
    createdAt: Number(row.created_at),
    tags: JSON.parse(String(row.tags_json || '[]')),
  }
}

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await initDb()
  const db = getDb()
  const result = await db.execute({ sql: 'SELECT * FROM assets WHERE id = ?', args: [id] })
  const row = result.rows[0]
  if (!row) return NextResponse.json({ error: 'Asset not found' }, { status: 404 })
  return NextResponse.json({ asset: mapAsset(row) })
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await initDb()
  const body = await req.json().catch(() => ({}))
  const db = getDb()
  const existing = await db.execute({ sql: 'SELECT id FROM assets WHERE id = ?', args: [id] })
  if (existing.rows.length === 0) return NextResponse.json({ error: 'Asset not found' }, { status: 404 })

  await db.execute({
    sql: `UPDATE assets SET
      name = COALESCE(?, name),
      kind = COALESCE(?, kind),
      tags_json = COALESCE(?, tags_json),
      used_by_json = COALESCE(?, used_by_json)
      WHERE id = ?`,
    args: [
      body.name !== undefined ? String(body.name) : null,
      body.kind !== undefined ? String(body.kind) : null,
      body.tags !== undefined ? JSON.stringify(body.tags) : null,
      body.usedBy !== undefined ? JSON.stringify(body.usedBy) : null,
      id,
    ],
  })

  const result = await db.execute({ sql: 'SELECT * FROM assets WHERE id = ?', args: [id] })
  const row = result.rows[0]
  if (!row) return NextResponse.json({ error: 'Asset not found' }, { status: 404 })
  return NextResponse.json({ asset: mapAsset(row) })
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await initDb()
  const db = getDb()
  const existing = await db.execute({ sql: 'SELECT id FROM assets WHERE id = ?', args: [id] })
  if (existing.rows.length === 0) return NextResponse.json({ error: 'Asset not found' }, { status: 404 })
  await db.execute({ sql: 'DELETE FROM assets WHERE id = ?', args: [id] })
  return NextResponse.json({ ok: true })
}
