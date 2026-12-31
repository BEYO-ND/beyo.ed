import { NextRequest, NextResponse } from 'next/server'
import { getDb, initDb } from '@/lib/db'
import type { AppSettings } from '@/lib/types'
import { apiBadRequest } from '@/lib/apiResponse'

const ALLOWED_STYLES = ['apa', 'ieee', 'harvard', 'mla', 'chicago'] as const
const ALLOWED_LANGS = ['en', 'si'] as const

function mapSettings(row: any): AppSettings {
  return {
    defaultTemplateId: (row?.default_template_id as string) ?? undefined,
    autosaveIntervalMs: Number(row?.autosave_interval_ms ?? 3000),
    confirmBeforeDelete: Number(row?.confirm_before_delete ?? 1) === 1,
    autoIncrementCitations: Number(row?.auto_increment_citations ?? 1) === 1,
    defaultCitationStyle: String(row?.default_citation_style ?? 'apa') as AppSettings['defaultCitationStyle'],
    defaultDocLanguage: String(row?.default_doc_language ?? 'en') as AppSettings['defaultDocLanguage'],
  }
}

async function getSettings() {
  const db = getDb()
  const result = await db.execute({ sql: 'SELECT * FROM app_settings WHERE id = 1' })
  const row = result.rows[0]
  if (!row) {
    await db.execute({
      sql: `INSERT OR IGNORE INTO app_settings (id, default_template_id, autosave_interval_ms, confirm_before_delete, auto_increment_citations, default_citation_style, default_doc_language)
            VALUES (1, NULL, 3000, 1, 1, 'apa', 'en')`,
    })
    const again = await db.execute({ sql: 'SELECT * FROM app_settings WHERE id = 1' })
    return mapSettings(again.rows[0])
  }
  return mapSettings(row)
}

export async function GET() {
  await initDb()
  return NextResponse.json({ settings: await getSettings() })
}

export async function PUT(req: NextRequest) {
  await initDb()
  const body = await req.json().catch(() => ({}))
  const db = getDb()

  if (body.autosaveIntervalMs !== undefined) {
    const ms = Number(body.autosaveIntervalMs)
    if (!Number.isFinite(ms) || ms < 1000 || ms > 60000) {
      return apiBadRequest('autosaveIntervalMs must be between 1000 and 60000')
    }
  }
  if (body.defaultCitationStyle !== undefined && !ALLOWED_STYLES.includes(body.defaultCitationStyle)) {
    return apiBadRequest('Invalid citation style')
  }
  if (body.defaultDocLanguage !== undefined && !ALLOWED_LANGS.includes(body.defaultDocLanguage)) {
    return apiBadRequest('Invalid language')
  }

  await db.execute({
    sql: `UPDATE app_settings SET
      default_template_id = COALESCE(?, default_template_id),
      autosave_interval_ms = COALESCE(?, autosave_interval_ms),
      confirm_before_delete = COALESCE(?, confirm_before_delete),
      auto_increment_citations = COALESCE(?, auto_increment_citations),
      default_citation_style = COALESCE(?, default_citation_style),
      default_doc_language = COALESCE(?, default_doc_language)
      WHERE id = 1`,
    args: [
      body.defaultTemplateId === undefined ? null : (body.defaultTemplateId || null),
      body.autosaveIntervalMs === undefined ? null : Number(body.autosaveIntervalMs),
      body.confirmBeforeDelete === undefined ? null : body.confirmBeforeDelete ? 1 : 0,
      body.autoIncrementCitations === undefined ? null : body.autoIncrementCitations ? 1 : 0,
      body.defaultCitationStyle === undefined ? null : String(body.defaultCitationStyle),
      body.defaultDocLanguage === undefined ? null : String(body.defaultDocLanguage),
    ],
  })

  return NextResponse.json({ settings: await getSettings() })
}
