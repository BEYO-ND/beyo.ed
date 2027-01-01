'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { ArrowLeft, Copy, Plus, Sparkles, Star, Trash2, Wand2 } from 'lucide-react'
import { api } from '@/lib/api'
import { createDocument } from '@/lib/createDoc'
import type { DocType, Template } from '@/lib/types'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import Card from '@/components/ui/Card'
import Modal from '@/components/ui/Modal'
import { useToast } from '@/components/ui/Toast'

export default function TemplatesPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [templates, setTemplates] = useState<Template[]>([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [newName, setNewName] = useState('')
  const [newDesc, setNewDesc] = useState('')
  const [preview, setPreview] = useState<Template | null>(null)
  const [editing, setEditing] = useState<Template | null>(null)
  const [editName, setEditName] = useState('')
  const [editDesc, setEditDesc] = useState('')

  async function load() {
    const res = await api.templates.list()
    setTemplates(Array.isArray(res) ? res : ((res as any).templates ?? []))
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [])

  const sorted = useMemo(
    () => [...templates].sort((a, b) => Number(b.isDefault) - Number(a.isDefault)),
    [templates]
  )

  async function createFromPreset(
    name: string,
    description: string,
    docType: DocType,
    theme: string
  ) {
    const base = sorted.find((x) => x.isDefault) ?? sorted[0]
    const res = await api.templates.create({
      name,
      description,
      docType,
      isDefault: false,
      config: {
        pageSize: 'a4',
        orientation: 'portrait',
        widthMm: 210,
        heightMm: 297,
        margins: { top: 10, right: 10, bottom: 10, left: 10 },
        fontFamily: 'sans',
        headingSize: 24,
        paragraphFontSize: 12,
        lineSpacing: 1.5,
        paragraphSpacing: 8,
        headingStyles: {},
        paragraphStyles: {},
        pageBackground: '#ffffff',
        components: [],
      },
      cover: {
        theme,
        title: 'TITLE HERE',
        titleColor: '#e4002b',
        subtitle: 'Subtitle',
        subtitleColor: '#b8860b',
        authorLabel: 'Author',
        showLogo: true,
        showSign: false,
      } as any,
    })
    const doc = await createDocument({ type: docType })
    void doc
    setCreating(false)
    setNewName('')
    setNewDesc('')
    await load()
    toast('Template created.')
  }

  async function duplicate(t: Template) {
    const res = await api.templates.create({
      name: `${t.name} (copy)`,
      description: t.description,
      docType: t.docType,
      isDefault: false,
      config: t.config,
    })
    void res
    await load()
    toast('Template duplicated.')
  }

  async function remove(t: Template) {
    await api.templates.remove(t.id)
    await load()
    toast('Template deleted.')
  }

  async function setDefault(t: Template) {
    await api.templates.update(t.id, { isDefault: true })
    await load()
    toast('Default template updated.')
  }

  return (
    <div className="space-y-8">
      <div className="section-rule">
        <div>
          <p className="section-kicker">Design system</p>
          <h1 className="page-title mt-3">Templates</h1>
          <p className="page-lead">
            Create, preview and manage reusable templates for consistent, professional documents.
          </p>
        </div>
        <Button onClick={() => setCreating(true)}>
          <span className="inline-flex items-center gap-2">
            <Plus className="h-4 w-4" /> New template
          </span>
        </Button>
      </div>

      {loading ? (
        <p className="text-sm text-text-2">Loading templates…</p>
      ) : sorted.length === 0 ? (
        <p className="text-sm text-text-2">No templates yet.</p>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {sorted.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl border border-border bg-surface p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-display font-semibold text-ink">{t.name}</h3>
                  <p className="mt-0.5 text-xs font-semibold text-text-2">
                    {t.docType} · {t.category}
                  </p>
                </div>
                {t.isDefault && (
                  <Badge variant="accent">
                    <Sparkles className="mr-1 inline h-3 w-3" />
                    Default
                  </Badge>
                )}
              </div>
              <p className="mt-2 text-sm text-text-2">{t.description}</p>
              <p className="mt-1 text-xs font-semibold text-text-3">Used {t.usedCount} time(s)</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="primary"
                  onClick={async () => {
                    try {
                      await api.templates.use(t.id)
                      const d = await createDocument({ type: (t.docType || 'textbook') as never })
                      await load()
                      router.push(`/editor/${d.id}`)
                    } catch {
                      toast('Could not use template.', 'error')
                    }
                  }}
                >
                  <Wand2 className="h-3.5 w-3.5" /> Use
                </Button>
                {!t.isDefault && (
                  <Button size="sm" variant="outline" onClick={() => setDefault(t)}>
                    <Star className="h-3.5 w-3.5" /> Set default
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setEditing(t)
                    setEditName(t.name)
                    setEditDesc(t.description)
                  }}
                >
                  Edit
                </Button>
                <Button size="sm" variant="outline" onClick={() => duplicate(t)}>
                  <Copy className="h-3.5 w-3.5" /> Duplicate
                </Button>
                {!t.builtin && (
                  <Button size="sm" variant="outline" onClick={() => remove(t)}>
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </Button>
                )}
                <Button size="sm" variant="outline" onClick={() => setPreview(t)}>
                  Preview
                </Button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <Modal open={creating} onClose={() => setCreating(false)} title="New template">
        <div className="space-y-4">
          <label className="block">
            <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-text-2">
              Name
            </span>
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm font-bold text-text"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-text-2">
              Description
            </span>
            <input
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm font-bold text-text"
            />
          </label>
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => setCreating(false)}>
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={() =>
                createFromPreset(
                  newName || 'Untitled Template',
                  newDesc,
                  'research-paper',
                  'nature'
                )
              }
              disabled={!newName.trim()}
            >
              Create &amp; use
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        open={!!preview}
        onClose={() => setPreview(null)}
        title={preview?.name ?? 'Template preview'}
      >
        <div className="space-y-3">
          <p className="text-sm text-text-2">{preview?.description}</p>
          <div className="aspect-[210/297] w-full rounded-xl border border-border bg-white p-4">
            <div className="flex h-full flex-col justify-between rounded-lg bg-primary-dark p-6">
              <div>
                <p className="font-display text-2xl font-bold text-white">
                  {preview?.config?.cover?.title ?? 'TITLE HERE'}
                </p>
                <p className="mt-2 text-sm font-bold text-accent-2">
                  {preview?.config?.cover?.subtitle ?? ''}
                </p>
              </div>
              <p className="text-xs font-bold text-white/70">
                {preview?.config?.cover?.author ?? 'Author'}
              </p>
            </div>
          </div>
        </div>
      </Modal>

      <Modal open={!!editing} onClose={() => setEditing(null)} title="Edit template">
        <div className="space-y-4">
          <label className="block">
            <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-text-2">
              Name
            </span>
            <input
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm font-bold text-text"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-text-2">
              Description
            </span>
            <input
              value={editDesc}
              onChange={(e) => setEditDesc(e.target.value)}
              className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm font-bold text-text"
            />
          </label>
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={async () => {
                if (!editing) return
                if (!editName.trim()) {
                  toast('Template name cannot be empty.', 'error')
                  return
                }
                try {
                  await api.templates.update(editing.id, {
                    name: editName.trim(),
                    description: editDesc,
                  })
                  setEditing(null)
                  await load()
                  toast('Template updated.')
                } catch {
                  toast('Could not update template.', 'error')
                }
              }}
            >
              Save
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
