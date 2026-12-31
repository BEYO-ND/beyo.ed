import { NextRequest, NextResponse } from 'next/server'
import { getDb, initDb } from '@/lib/db'
import { uid } from '@/lib/types'
import type { Asset, AssetKind } from '@/lib/types'
import { mkdir, writeFile } from 'fs/promises'
import path from 'path'

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await initDb()
  const db = getDb()
  const result = await db.execute({ sql: 'DELETE FROM assets WHERE id = ?', args: [id] })
  return NextResponse.json({ ok: Number(result.rowsAffected ?? 0) > 0 })
}
