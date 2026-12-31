'use client'

import { Suspense, useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import { api } from '@/lib/api'
import type { Document } from '@/lib/types'
import EditorWorkspace from '@/components/editor/EditorWorkspace'
import { useToast } from '@/components/ui/Toast'

function EditorInner() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const { toast } = useToast()
  const [doc, setDoc] = useState<Document | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const res = await api.documents.get(params.id)
        if (!cancelled) setDoc(res)
      } catch {
        if (!cancelled) toast('Document not found in the local library.', 'error')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [params.id, toast])

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-bg">
        <Loader2 className="h-8 w-8 animate-spin text-accent" />
      </div>
    )
  }

  if (!doc) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-4 bg-bg">
        <p className="font-display text-xl font-semibold tracking-tight text-ink">
          Document not found.
        </p>
        <button
          type="button"
          onClick={() => router.push('/library')}
          className="rounded-xl bg-accent px-5 py-2.5 font-bold text-white"
        >
          Go to library
        </button>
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
