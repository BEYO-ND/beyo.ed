'use client'

import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Image as ImageIcon, Plus, Search, Trash2, Upload } from 'lucide-react'
import { api } from '@/lib/api'
import type { Asset, AssetKind } from '@/lib/types'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import Card from '@/components/ui/Card'
import EmptyState from '@/components/ui/EmptyState'
import Input from '@/components/ui/Input'
import { useToast } from '@/components/ui/Toast'

const KIND_FILTERS: Array<AssetKind | 'all'> = [
  'all',
  'image',
  'logo',
  'diagram',
  'chart',
  'document',
  'audio',
  'video',
]

export default function AssetsPage() {
  const { toast } = useToast()
  const [assets, setAssets] = useState<Asset[]>([])
  const [loading, setLoading] = useState(true)
  const [kind, setKind] = useState<AssetKind | 'all'>('all')
  const [search, setSearch] = useState('')
  const [uploadOpen, setUploadOpen] = useState(false)

  async function load() {
    const res = await api.assets.list({ kind: kind === 'all' ? undefined : kind, search })
    setAssets(Array.isArray(res) ? res : ((res as any).assets ?? []))
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [kind])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return assets
    return assets.filter(
      (a) => a.name.toLowerCase().includes(q) || a.tags.some((t) => t.toLowerCase().includes(q))
    )
  }, [assets, search])

  async function onUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const asset = await api.assets.upload(file, 'image')
      toast('Asset uploaded.')
      await load()
    } catch {
      toast('Upload failed.', 'error')
    }
    e.target.value = ''
  }

  async function remove(id: string) {
    try {
      await api.assets.remove(id)
      await load()
      toast('Asset deleted.')
    } catch {
      toast('Delete failed.', 'error')
    }
  }

  return (
    <div className="space-y-8">
      <div className="section-rule">
        <div>
          <p className="section-kicker">Media library</p>
          <h1 className="page-title mt-3">Asset Manager</h1>
          <p className="page-lead">
            Organize images, logos, diagrams and supporting files used across your documents.
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => setUploadOpen(true)}>
            <span className="inline-flex items-center gap-2">
              <Upload className="h-4 w-4" /> Upload asset
            </span>
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-surface p-4">
        <div className="relative min-w-[220px] flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-3" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search assets…"
            className="pl-9"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {KIND_FILTERS.map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setKind(k)}
              className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${kind === k ? 'border-accent bg-accent text-white' : 'border-border bg-surface text-text-2 hover:border-border-strong hover:text-text'}`}
            >
              {k}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-text-2">Loading assets…</p>
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No assets found"
          description="Upload images, logos or diagrams to use in your documents."
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((a) => (
            <motion.div
              key={a.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="overflow-hidden rounded-2xl border border-border bg-surface"
            >
              <div className="aspect-[4/3] bg-surface-2">
                {a.dataUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={a.dataUrl} alt={a.name} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-text-3">
                    <ImageIcon className="h-8 w-8" />
                  </div>
                )}
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="truncate font-display font-semibold text-ink">{a.name}</p>
                    <p className="text-xs font-semibold text-text-2">
                      {a.kind} · {(a.size / 1024).toFixed(1)} KB
                    </p>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => remove(a.id)}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {uploadOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setUploadOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-border bg-surface p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="mb-4 font-display text-xl font-semibold tracking-tight text-ink">
              Upload asset
            </h2>
            <input
              type="file"
              accept="image/*"
              onChange={onUpload}
              className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm font-bold text-text"
            />
            <p className="mt-2 text-xs text-text-2">
              Images up to 15 MB are stored locally in data/assets.
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setUploadOpen(false)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
