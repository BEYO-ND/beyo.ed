import { NextRequest, NextResponse } from 'next/server'
import { getDb, initDb } from '@/lib/db'
import { mkdir, writeFile, readFile, stat } from 'fs/promises'
import path from 'path'

const BACKUP_DIR = path.join(process.cwd(), 'data', 'backups')
const DEFAULT_DB_PATH = path.join(process.cwd(), 'data', 'database', 'beyon.db')

function dbFilePath(): string {
  const url = process.env.BEYON_DB_PATH ?? `file:${DEFAULT_DB_PATH}`
  const clean = url.replace(/^file:/, '')
  if (clean.startsWith('/')) return clean
  return path.join(process.cwd(), clean)
}

export async function POST(req: NextRequest) {
  await initDb()
  const body = await req.json().catch(() => ({}))
  const action = String(body.action ?? 'create')

  if (action === 'create') {
    await mkdir(BACKUP_DIR, { recursive: true })
    const db = getDb() as unknown as { storage?: { path?: string }; _internal?: unknown }
    const source = (db as { storage?: { path?: string } }).storage?.path
    const src = source ?? dbFilePath()
    const stats = await stat(src)
    const stamp = new Date().toISOString().replace(/[:.]/g, '-')
    const dest = path.join(BACKUP_DIR, `beyon-backup-${stamp}.sqlite`)
    await writeFile(dest, await readFile(src))
    const destStats = await stat(dest)
    return NextResponse.json({
      ok: true,
      path: path.relative(process.cwd(), dest),
      size: destStats.size,
    })
  }

  if (action === 'restore') {
    const fileBase64 = String(body.fileBase64 ?? '')
    if (!fileBase64) return NextResponse.json({ error: 'fileBase64 is required' }, { status: 400 })
    const buffer = Buffer.from(fileBase64, 'base64')
    const dest = dbFilePath()
    await mkdir(path.dirname(dest), { recursive: true })
    await writeFile(dest, buffer)
    return NextResponse.json({ ok: true, restored: true })
  }

  return NextResponse.json({ error: 'Unsupported action' }, { status: 400 })
}
