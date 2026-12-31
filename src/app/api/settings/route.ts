import { NextRequest, NextResponse } from 'next/server'
import { getDb, initDb } from '@/lib/db'
import type { AppSettings } from '@/lib/types'

export async function GET() {
  await initDb()
  const db = getDb()
  const result = await db.execute({ sql: 'SELECT * FROM app_settings WHERE id = 1' })
  const row = result.rows[0]
  const settings: AppSettings = {
    defaultTemplateId: (row?.default_template_id as string) ?? undefined,
    autosaveIntervalMs: Number(row?.autosave_interval_ms ?? 3000),
    confirmBeforeDelete: Number(row?.confirm_before_delete ?? 1) === 1,
    autoIncrementCitations: Number(row?.auto_increment_citations ?? 1) === 1,
    defaultCitationStyle: String(
      row?.default_citation_style ?? 'apa'
    ) as AppSettings['defaultCitationStyle'],
    defaultDocLanguage: String(
      row?.default_doc_language ?? 'en'
    ) as AppSettings['defaultDocLanguage'],
  }
  return NextResponse.json({ settings })
}

export async function PUT(req: NextRequest) {
  await initDb()
  const body = await req.json().catch(() => ({}))
  const db = getDb()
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
      (body.defaultTemplateId as string) || null,
      body.autosaveIntervalMs === undefined ? null : Number(body.autosaveIntervalMs),
      body.confirmBeforeDelete === undefined ? null : body.confirmBeforeDelete ? 1 : 0,
      body.autoIncrementCitations === undefined ? null : body.autoIncrementCitations ? 1 : 0,
      (body.defaultCitationStyle as AppSettings['defaultCitationStyle']) || null,
      (body.defaultDocLanguage as AppSettings['defaultDocLanguage']) || null,
    ],
  })
  const result = await db.execute({ sql: 'SELECT * FROM app_settings WHERE id = 1' })
  const row = result.rows[0]
  const settings: AppSettings = {
    defaultTemplateId: (row?.default_template_id as string) ?? undefined,
    autosaveIntervalMs: Number(row?.autosave_interval_ms ?? 3000),
    confirmBeforeDelete: Number(row?.confirm_before_delete ?? 1) === 1,
    autoIncrementCitations: Number(row?.auto_increment_citations ?? 1) === 1,
    defaultCitationStyle: String(
      row?.default_citation_style ?? 'apa'
    ) as AppSettings['defaultCitationStyle'],
    defaultDocLanguage: String(
      row?.default_doc_language ?? 'en'
    ) as AppSettings['defaultDocLanguage'],
  }
  return NextResponse.json({ settings })
}
