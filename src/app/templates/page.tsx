'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { ArrowLeft, Copy, Plus, Sparkles, Star, Trash2, Wand2 } from 'lucide-react'
import type { Template } from '@/lib/types'
import {
  createBook,
  deleteTemplate,
  loadStore,
  saveTemplate,
  setDefaultTemplate,
} from '@/lib/store'
import { COVER_THEMES } from '@/components/books/CoverArt'
import BookCover from '@/components/books/BookCover'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'

export default function TemplatesPage() {
  const router = useRouter()
  const [templates, setTemplates] = useState<Template[]>([])
  const [ready, setReady] = useState(false)
  const [creating, setCreating] = useState(false)

  useEffect(() => {
    const data = loadStore()
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate from localStorage
    setTemplates(data.templates)
    setReady(true)
  }, [])

  const sorted = useMemo(
    () => [...templates].sort((a, b) => Number(b.isDefault) - Number(a.isDefault)),
    [templates]
  )

  function refresh() {
    setTemplates([...loadStore().templates])
  }

  function duplicate(t: Template) {
    saveTemplate({
      id: undefined,
      name: `${t.name} (copy)`,
      description: t.description,
      isDefault: false,
      sampleKind: t.sampleKind,
      cover: JSON.parse(JSON.stringify(t.cover)),
      inner: JSON.parse(JSON.stringify(t.inner)),
    })
    refresh()
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="sticky top-0 z-30 border-b-2 border-black bg-white">
        <div className="container mx-auto flex items-center justify-between px-6 py-3">
          <Link href="/" className="inline-flex items-center gap-2 font-bold text-black hover:text-green">
            <ArrowLeft className="h-4 w-4" /> Library
          </Link>
          <h1 className="font-display text-lg font-bold">Templates</h1>
          <Button variant="green" size="sm" onClick={() => setCreating(true)}>
            <span className="inline-flex items-center gap-2">
              <Plus className="h-4 w-4" /> New template
            </span>
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-6 py-10">
        <p className="mb-8 max-w-2xl text-gray-800">
          Templates store the cover and inner-page styling so every new paper or
          book starts in your house style. <Badge variant="green"><Sparkles className="mr-1 inline h-3 w-3" />Default</Badge>{' '}
          is used for everything you create unless you pick another one.
        </p>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {ready &&
            sorted.map((t) => (
              <div
                key={t.id}
                className="flex flex-col overflow-hidden rounded-2xl border-2 border-black bg-white shadow-[0_4px_0_rgba(0,0,0,1)]"
              >
                <div className="relative aspect-[210/297] border-b-2 border-black">
                  <BookCover cover={t.cover} />
                  {t.isDefault && (
                    <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-green px-2.5 py-1 text-xs font-bold text-white shadow">
                      <Sparkles className="h-3.5 w-3.5" /> Default
                    </span>
                  )}
                </div>
                <div className="flex grow flex-col gap-1 p-4">
                  <h3 className="font-display font-bold text-black">{t.name}</h3>
                  <p className="text-sm text-gray-800">{t.description}</p>
                  <div className="mt-3 flex flex-wrap gap-2 pt-2">
                    {!t.isDefault && (
                      <Button
                        variant="black"
                        size="sm"
                        onClick={() => {
                          setDefaultTemplate(t.id)
                          refresh()
                        }}
                      >
                        <span className="inline-flex items-center gap-1 text-xs">
                          <Star className="h-3.5 w-3.5" /> Set default
                        </span>
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => router.push(`/builder/${createBook(t).id}`)}
                      title="Start a new paper/book with this template"
                    >
                      <Wand2 className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => duplicate(t)} title="Duplicate">
                      <Copy className="h-4 w-4" />
                    </Button>
                    {!t.builtin && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          if (confirm(`Delete template “${t.name}”?`)) {
                            deleteTemplate(t.id)
                            refresh()
                          }
                        }}
                        className="hover:bg-red hover:text-white"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))}
        </div>
      </main>

      {creating && (
        <CreateTemplateModal
          onClose={() => setCreating(false)}
          onCreate={({ name, description, theme }) => {
            const base = sorted.find((x) => x.isDefault) ?? sorted[0]
            const copiedTheme = COVER_THEMES.find((ct) => ct.id === theme)?.id === theme ? theme : base.cover.theme
            const tpl = saveTemplate({
              id: undefined,
              name,
              description,
              isDefault: false,
              sampleKind: base.sampleKind,
              cover: {
                ...base.cover,
                theme: copiedTheme as never,
                title: 'TITLE HERE',
                customImage: theme === 'custom' ? base.cover.customImage : undefined,
              },
              inner: JSON.parse(JSON.stringify(base.inner)),
            })
            setCreating(false)
            refresh()
            router.push(`/builder/${createBook(tpl).id}`)
          }}
        />
      )}

      <footer className="container mx-auto px-6 py-8 text-center text-gray-800">
        © 2026 BEYOND Education · Papers &amp; Books Studio
      </footer>
    </div>
  )
}

function CreateTemplateModal({
  onClose,
  onCreate,
}: {
  onClose: () => void
  onCreate: (o: { name: string; description: string; theme: string }) => void
}) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [theme, setTheme] = useState('nature')
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-2xl border-2 border-black bg-white p-6"
      >
        <h3 className="mb-1 font-display text-lg font-bold">New template</h3>
        <p className="mb-4 text-sm text-gray-500">
          Pick a starting cover theme — you fine-tune everything in the editor and save again.
        </p>
        <label className="mb-4 block">
          <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-gray-500">Name</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-lg border-2 border-gray-200 px-3 py-2 focus:border-green focus:outline-none"
            placeholder="e.g. Primary Science — Ocean"
          />
        </label>
        <label className="mb-4 block">
          <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-gray-500">Description</span>
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-lg border-2 border-gray-200 px-3 py-2 focus:border-green focus:outline-none"
            placeholder="What is this template for?"
          />
        </label>
        <span className="mb-2 block text-xs font-bold uppercase tracking-wide text-gray-500">Cover theme</span>
        <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
          {COVER_THEMES.map((t) => (
            <button
              key={t.id}
              onClick={() => setTheme(t.id)}
              className={`rounded-lg border-2 px-3 py-2 text-left text-xs font-bold transition ${
                theme === t.id ? 'border-green bg-green/5' : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              {t.name}
            </button>
          ))}
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="green" size="sm" onClick={() => onCreate({ name: name || 'Untitled template', description, theme })}>
            Create template
          </Button>
        </div>
      </motion.div>
    </div>
  )
}
