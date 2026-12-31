'use client'

import { Suspense, useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { Printer, ArrowLeft } from 'lucide-react'
import type { Book } from '@/lib/types'
import { loadStore } from '@/lib/store'
import { paginateSections } from '@/lib/paginate'
import BookCover from '@/components/books/BookCover'
import InnerPage from '@/components/books/InnerPage'
import Button from '@/components/ui/Button'

/**
 * Full A4 print view: sheet 1 is the illustrated cover (zero margins),
 * sheets 2..n are the inner worksheet pages. Print dialog opens ready for
 * "Save as PDF".
 */
export default function PrintPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-200 print:hidden" />}>
      <PrintInner />
    </Suspense>
  )
}

function PrintInner() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [book, setBook] = useState<Book | null | 'missing'>(null)

  useEffect(() => {
    const data = loadStore()
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate from localStorage
    setBook(data.books.find((b) => b.id === id) ?? 'missing')
    const t = setTimeout(() => {
      if (data.books.find((b) => b.id === id)) window.print()
    }, 700)
    return () => clearTimeout(t)
  }, [id])

  if (book === 'missing') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4">
        <p className="font-bold">Not found.</p>
        <Link href="/" className="text-green underline">
          Back to library
        </Link>
      </div>
    )
  }

  if (!book) return <div className="min-h-screen bg-gray-200 print:hidden" />

  const pages = paginateSections(book.sections, book.inner)

  return (
    <div className="min-h-screen bg-gray-300 py-8 print:bg-white print:py-0">
      {/* screen-only toolbar */}
      <div className="no-print mx-auto mb-6 flex w-max items-center gap-3 rounded-full border-2 border-black bg-white px-4 py-2 shadow">
        <Button variant="outline" size="sm" onClick={() => router.push(`/builder/${book.id}`)}>
          <ArrowLeft className="h-4 w-4" /> Back to editor
        </Button>
        <span className="text-sm text-gray-500">{pages.length + 1} A4 pages</span>
        <Button variant="green" size="sm" onClick={() => window.print()}>
          <span className="inline-flex items-center gap-2">
            <Printer className="h-4 w-4" /> Print / Save PDF
          </span>
        </Button>
      </div>

      <div className="print-root mx-auto w-[210mm] max-w-full">
        {/* cover sheet — full-bleed */}
        <div className="print-sheet print-sheet--cover">
          <BookCover cover={book.cover} />
        </div>
        {/* inner sheets */}
        {pages.map((chunk, i) => (
          <div key={i} className="print-sheet">
            <InnerPage sections={chunk.sections} inner={book.inner} pageIndex={i + 1} />
          </div>
        ))}
      </div>
    </div>
  )
}
