import { NextRequest, NextResponse } from 'next/server'
import { getDb, initDb } from '@/lib/db'
import { uid } from '@/lib/types'

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await initDb()
  const db = getDb()
  await db.execute({ sql: 'DELETE FROM citations WHERE id = ?', args: [id] })
  return NextResponse.json({ ok: true })
}
