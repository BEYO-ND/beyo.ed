'use client'

import { Suspense, useCallback, useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Loader2, RefreshCw } from 'lucide-react'
import { api } from '@/lib/api'
import type { Document } from '@/lib/types'
import EditorWorkspace from '@/components/editor/EditorWorkspace'
import { useToast } from '@/components/ui/Toast'
import Button from '@/components/ui/Button'

function EditorInner() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const { toast } = useToast()
  const [doc, setDoc] = useState<Document | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await api.documents.get(params.id)
      setDoc(res)
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Could not load document.'
      setError(message)
      toast(message, 'error')
    } finally {
      setLoading(false)
    }
  }, [params.id, toast])

  useEffect(() => {
    void load()
  }, [load, reloadKey])

  if (loading) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-3 bg-bg">
        <Loader2 className="h-8 w-8 animate-spin text-accent" />
        <p className="text-sm font-semibold text-text-2">Opening document…</p>
      </div>
    )
  }

  if (!doc) {
    const notFound = error?.toLowerCase().includes('not found')
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-4 bg-bg px-6 text-center">
        <p className="font-display text-2xl font-bold tracking-tight text-ink">
          {notFound ? 'Document not found.' : 'Could not open document.'}
        </p>
        <p className="max-w-md text-sm text-text-2">
          {notFound
            ? 'It may have been deleted or the local database may have been reset.'
            : error ?? 'The local database may be unavailable. Try again.'}
        </p>
        <div className="flex gap-2">
          {!notFound && (
            <Button variant="outline" onClick={() => setReloadKey((k) => k + 1)}>
              <RefreshCw className="h-4 w-4" /> Retry
            </Button>
          )}
          <Button variant="primary" onClick={() => router.push('/library')}>
            Go to library
          </Button>
        </div>
      </div>
    )
  }

  return <EditorWorkspace doc={doc} onBack={() => router.push('/library')} />
}

export default function EditorPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center bg-bg">
          <Loader2 className="h-8 w-8 animate-spin text-accent" />
        </div>
      }
    >
      <EditorInner />
    </Suspense>
  )
}
