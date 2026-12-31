'use client'

import { Suspense, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { Printer, ArrowLeft } from 'lucide-react'
import { api } from '@/lib/api'
import { contentToHtml } from '@/lib/exporters'
import type { Document } from '@/lib/types'
import Button from '@/components/ui/Button'

export default function PrintPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-200 print:hidden" />}>
      <PrintInner />
    </Suspense>
  )
}

function PrintInner() {
  const { id } = useParams<{ id: string }>()
  const [doc, setDoc] = useState<Document | null | 'missing'>(null)

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const res = await api.documents.get(id)
        if (cancelled) return
        setDoc(res)
        setTimeout(() => window.print(), 500)
      } catch {
        if (!cancelled) setDoc('missing')
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [id])

  const html = useMemo(() => {
    if (!doc || doc === 'missing') return ''
    return contentToHtml((doc.content as Record<string, unknown>) ?? null)
  }, [doc])

  if (doc === 'missing') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4">
        <p className="font-bold">Document not found.</p>
        <Link href="/library" className="text-green-700 underline">
          Back to library
        </Link>
      </div>
    )
  }

  if (!doc) return <div className="min-h-screen bg-gray-200 print:hidden" />

  return (
    <div className="min-h-screen bg-gray-300 py-8 print:bg-white print:py-0">
      <div className="no-print mx-auto mb-6 flex w-max items-center gap-3 rounded-full border-2 border-black bg-white px-4 py-2 shadow">
        <Link href={`/editor/${doc.id}`}>
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4" /> Back to editor
          </Button>
        </Link>
        <span className="text-sm text-gray-500">{doc.title}</span>
        <Button variant="green" size="sm" onClick={() => window.print()}>
          <span className="inline-flex items-center gap-2">
            <Printer className="h-4 w-4" /> Print / Save PDF
          </span>
        </Button>
      </div>

      <div className="mx-auto w-[210mm] max-w-full bg-white p-[20mm] shadow print:w-auto print:p-0 print:shadow-none">
        <header className="mb-8 border-b border-gray-200 pb-4">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gray-500">
            {doc.type.replace(/-/g, ' ')}
          </p>
          <h1 className="mt-2 text-3xl font-bold text-gray-900">{doc.title}</h1>
          <p className="mt-2 text-sm text-gray-600">
            {doc.author ? `${doc.author}` : 'Beyon.ed'}
            {doc.institution ? ` · ${doc.institution}` : ''}
          </p>
        </header>
        <article className="prose prose-neutral max-w-none" dangerouslySetInnerHTML={{ __html: html }} />
      </div>
    </div>
  )
}
