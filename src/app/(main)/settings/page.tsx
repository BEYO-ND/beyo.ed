'use client'

import { useEffect, useState } from 'react'
import { api } from '@/lib/api'
import { CITATION_STYLES } from '@/lib/api'
import { useToast } from '@/components/ui/Toast'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'
import Toggle from '@/components/ui/Toggle'
import { ConfirmModal } from '@/components/ui/Modal'
import type { AppSettings } from '@/lib/types'

export default function SettingsPage() {
  const { toast } = useToast()
  const [settings, setSettings] = useState<AppSettings | null>(null)
  const [creatingBackup, setCreatingBackup] = useState(false)
  const [restoring, setRestoring] = useState(false)
  const [restoreFile, setRestoreFile] = useState<File | null>(null)

  useEffect(() => {
    api.settings
      .get()
      .then((r) => setSettings((r as any).settings ?? r))
      .catch(() => undefined)
  }, [])

  async function save(patch: Partial<AppSettings>) {
    const res = await api.settings.update(patch)
    setSettings((res as any).settings ?? res)
    toast('Settings saved.')
  }

  async function createBackup() {
    setCreatingBackup(true)
    try {
      const res = await fetch('/api/backup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'create' }),
      }).then((r) => r.json())
      toast(`Backup created: ${res.path ?? 'unknown path'}`)
    } catch {
      toast('Backup failed.', 'error')
    } finally {
      setCreatingBackup(false)
    }
  }

  async function restoreBackup() {
    if (!restoreFile) return
    const buf = await restoreFile.arrayBuffer()
    const base64 = btoa(String.fromCharCode(...new Uint8Array(buf)))
    const res = await fetch('/api/backup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'restore', fileBase64: base64 }),
    }).then((r) => r.json())
    toast(res.ok ? 'Backup restored.' : 'Restore failed.')
    setRestoring(false)
  }

  if (!settings) {
    return <div className="p-8 text-text-2">Loading settings…</div>
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div className="section-rule">
        <div>
          <p className="section-kicker">Workspace</p>
          <h1 className="page-title mt-3">Settings</h1>
          <p className="page-lead">
            Manage preferences, citation defaults and local backups for your studio.
          </p>
        </div>
      </div>

      <Card>
        <h2 className="mb-4 font-display text-xl font-semibold tracking-tight text-ink">
          Preferences
        </h2>
        <div className="space-y-4">
          <Toggle
            label="Confirm before destructive actions"
            description="Show confirmation dialogs before deleting documents or templates."
            checked={settings.confirmBeforeDelete}
            onChange={(v) => save({ confirmBeforeDelete: v })}
          />
          <Toggle
            label="Auto-increment citations"
            description="Number citations sequentially as they are first used in a document."
            checked={settings.autoIncrementCitations}
            onChange={(v) => save({ autoIncrementCitations: v })}
          />
          <div>
            <label className="mb-1 block text-sm font-bold text-text">Default citation style</label>
            <select
              value={settings.defaultCitationStyle}
              onChange={(e) =>
                save({
                  defaultCitationStyle: e.target.value as typeof settings.defaultCitationStyle,
                })
              }
              className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm font-bold text-text"
            >
              {CITATION_STYLES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.fullName}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-bold text-text">Autosave interval (ms)</label>
            <input
              type="number"
              value={settings.autosaveIntervalMs}
              onChange={(e) => save({ autosaveIntervalMs: Number(e.target.value) || 3000 })}
              className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm font-bold text-text"
            />
          </div>
        </div>
      </Card>

      <Card>
        <h2 className="mb-4 font-display text-xl font-semibold tracking-tight text-ink">
          Backup &amp; restore
        </h2>
        <p className="mb-4 text-sm text-text-2">
          Create a full local SQLite backup of the BEYOND database.
        </p>
        <Button onClick={createBackup} disabled={creatingBackup}>
          {creatingBackup ? 'Creating…' : 'Create backup'}
        </Button>
        <div className="mt-6 border-t border-border pt-6">
          <h3 className="mb-2 font-display font-semibold text-ink">Restore backup</h3>
          <input
            type="file"
            accept=".sqlite,.db"
            onChange={(e) => setRestoreFile(e.target.files?.[0] ?? null)}
            className="mb-3 w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm font-bold text-text"
          />
          <Button variant="outline" onClick={restoreBackup} disabled={!restoreFile || restoring}>
            {restoring ? 'Restoring…' : 'Restore from file'}
          </Button>
        </div>
      </Card>

      <Card>
        <h2 className="mb-4 font-display text-xl font-semibold tracking-tight text-ink">Storage</h2>
        <p className="text-sm text-text-2">
          The application keeps data in the local SQLite database and file storage under the project
          data directory.
        </p>
        <p className="text-xs text-text-2">
          Database is initialised automatically when the local API is used.
        </p>
      </Card>
    </div>
  )
}
