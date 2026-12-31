'use client'

import { Suspense, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { Printer, ArrowLeft } from 'lucide-react'
import { api } from '@/lib/api'
import { contentToHtml } from '@/lib/exporters'
import type { Document } from '@/lib/types'
import Button from '@/components/ui/Button'

const PAGE_SIZE_MM: Record<string, { width: number; height: number }> = {
  a4: { width: 210, height: 297 },
  a3: { width: 297, height: 420 },
  letter: { width: 215.9, height: 279.4 },
  legal: { width: 215.9, height: 355.6 },
}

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
        setTimeout(() => window.print(), 600)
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

  const pageStyle = useMemo(() => {
    const settings = ((doc && doc !== 'missing' ? doc.meta?.pageSettings : null) ?? {}) as {
      pageSize?: string
      orientation?: 'portrait' | 'landscape'
      widthMm?: number
      heightMm?: number
      margins?: { top?: number; right?: number; bottom?: number; left?: number }
      background?: string
      header?: { enabled?: boolean; text?: string; alignment?: 'left' | 'center' | 'right'; fontSize?: number } | null
      footer?: { enabled?: boolean; text?: string; alignment?: 'left' | 'center' | 'right'; fontSize?: number; showPageNumber?: boolean } | null
      pageNumbers?: { enabled?: boolean; start?: number; format?: string; fontSize?: number } | null
    }

    const base = PAGE_SIZE_MM[settings.pageSize ?? 'a4'] ?? PAGE_SIZE_MM.a4
    let width = settings.pageSize === 'custom' ? Number(settings.widthMm ?? base.width) : base.width
    let height = settings.pageSize === 'custom' ? Number(settings.heightMm ?? base.height) : base.height
    if (settings.orientation === 'landscape') {
      const w = width
      width = height
      height = w
    }
    const m = settings.margins ?? {}
    const margins = {
      top: Number(m.top ?? 18),
      right: Number(m.right ?? 18),
      bottom: Number(m.bottom ?? 18),
      left: Number(m.left ?? 18),
    }
    return { width, height, margins, settings }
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

  const { width, height, margins, settings } = pageStyle
  const header = settings.header?.enabled ? settings.header : null
  const footer = settings.footer?.enabled ? settings.footer : null
  const pageNumbers = settings.pageNumbers?.enabled ? settings.pageNumbers : null

  const printCss = `
    @page { size: ${width}mm ${height}mm; margin: ${margins.top}mm ${margins.right}mm ${margins.bottom}mm ${margins.left}mm; }
    .print-sheet { width: ${width}mm; min-height: ${height}mm; padding: ${margins.top}mm ${margins.right}mm ${margins.bottom}mm ${margins.left}mm; background: ${settings.background ?? '#ffffff'}; }
    .print-content { color: #111827; font-size: 12pt; line-height: 1.65; }
    .print-content h1 { font-size: 24pt; line-height: 1.15; margin: 0 0 12pt; }
    .print-content h2 { font-size: 18pt; margin: 18pt 0 8pt; }
    .print-content h3 { font-size: 14pt; margin: 14pt 0 6pt; }
    .print-content p { margin: 0 0 8pt; }
    .print-content ul, .print-content ol { margin: 0 0 8pt 18pt; padding: 0; }
    .print-content table { border-collapse: collapse; width: 100%; margin: 10pt 0; }
    .print-content th, .print-content td { border: 1px solid #d1d5db; padding: 5pt 7pt; }
    .print-content img { max-width: 100%; height: auto; }
    .print-content pre { white-space: pre-wrap; background: #f3f4f6; padding: 8pt; border-radius: 6pt; }
    .print-content blockquote { border-left: 3pt solid #059669; padding-left: 10pt; color: #374151; margin: 8pt 0; }
    @media print {
      html, body { background: #fff !important; }
      .print-toolbar { display: none !important; }
      .print-backdrop { background: #fff !important; padding: 0 !important; }
      .print-sheet { width: auto !important; min-height: auto !important; padding: 0 !important; margin: 0 !important; box-shadow: none !important; }
    }
  `

  return (
    <div className="print-backdrop min-h-screen bg-gray-300 py-8 print:bg-white print:py-0">
      <style dangerouslySetInnerHTML={{ __html: printCss }} />
      <div className="print-toolbar no-print mx-auto mb-6 flex w-max items-center gap-3 rounded-full border-2 border-black bg-white px-4 py-2 shadow">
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

      <div className="print-sheet mx-auto max-w-full bg-white shadow">
        {header?.text ? (
          <div
            className="mb-4 border-b border-gray-200 pb-2 text-gray-700"
            style={{ fontSize: `${header.fontSize ?? 10}pt`, textAlign: header.alignment ?? 'center' }}
          >
            {header.text}
          </div>
        ) : null}

        <header className="mb-8 border-b border-gray-200 pb-4">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gray-500">
            {doc.type.replace(/-/g, ' ')}
          </p>
          <h1 className="mt-2 text-3xl font-bold text-gray-900">{doc.title}</h1>
          <p className="mt-2 text-sm text-gray-600">
            {doc.author ? doc.author : 'Beyon.ed'}
            {doc.institution ? ` · ${doc.institution}` : ''}
          </p>
        </header>

        <article className="print-content" dangerouslySetInnerHTML={{ __html: html }} />

        {footer?.text || pageNumbers?.enabled ? (
          <div
            className="mt-8 border-t border-gray-200 pt-2 text-gray-600"
            style={{ fontSize: `${footer?.fontSize ?? pageNumbers?.fontSize ?? 10}pt`, textAlign: footer?.alignment ?? 'center' }}
          >
            {footer?.text ? <span>{footer.text}</span> : null}
            {footer?.showPageNumber && pageNumbers?.enabled ? (
              <span className="ml-2">Page {pageNumbers.start ?? 1}</span>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  )
}
