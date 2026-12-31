import { NextRequest, NextResponse } from 'next/server'
import { apiBadRequest } from '@/lib/apiResponse'
import { initDb } from '@/lib/db'
import { mkdir, writeFile, readFile, stat, readdir } from 'fs/promises'
import path from 'path'

const BACKUP_DIR = path.join(process.cwd(), 'data', 'backups')
const DEFAULT_DB_FILE = path.join(process.cwd(), 'data', 'beyon.db')

function dbFilePath(): string {
  const url = process.env.BEYOND_DB_PATH ?? `file:${DEFAULT_DB_FILE}`
  const clean = url.replace(/^file:/, '')
  if (path.isAbsolute(clean)) return clean
  return path.join(process.cwd(), clean)
}

export async function GET() {
  await mkdir(BACKUP_DIR, { recursive: true })
  const files = await readdir(BACKUP_DIR).catch(() => [])
  const backups = await Promise.all(
    files
      .filter((f) => f.endsWith('.sqlite') || f.endsWith('.db'))
      .map(async (name) => {
        const full = path.join(BACKUP_DIR, name)
        const s = await stat(full)
        return { name, path: path.relative(process.cwd(), full), size: s.size, createdAt: s.mtimeMs }
      })
  )
  backups.sort((a, b) => b.createdAt - a.createdAt)
  return NextResponse.json({ backups, dbPath: path.relative(process.cwd(), dbFilePath()) })
}

export async function POST(req: NextRequest) {
  await initDb()
  const body = await req.json().catch(() => ({}))
  const action = String(body.action ?? 'create')

  if (action === 'create' || action === 'export') {
    await mkdir(BACKUP_DIR, { recursive: true })
    const src = dbFilePath()
    await stat(src)
    const stamp = new Date().toISOString().replace(/[:.]/g, '-')
    const dest = path.join(BACKUP_DIR, `beyon-backup-${stamp}.db`)
    const bytes = await readFile(src)
    await writeFile(dest, bytes)
    const destStats = await stat(dest)
    return NextResponse.json({
      ok: true,
      backup: {
        name: path.basename(dest),
        path: path.relative(process.cwd(), dest),
        size: destStats.size,
        createdAt: Date.now(),
      },
    })
  }

  if (action === 'restore' || action === 'import') {
    const fileBase64 = String(body.fileBase64 ?? '')
    if (!fileBase64) return apiBadRequest('fileBase64 is required')
    const buffer = Buffer.from(fileBase64, 'base64')
    const dest = dbFilePath()
    await mkdir(path.dirname(dest), { recursive: true })
    await writeFile(dest, buffer)
    return NextResponse.json({ ok: true, restored: true })
  }

  return apiBadRequest('Unsupported action')
}
