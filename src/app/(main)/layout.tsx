'use client'

import React, { Suspense } from 'react'
import AppShell from '@/components/shell/AppShell'
import { ToastProvider } from '@/components/ui/Toast'

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <Suspense fallback={<div className="min-h-screen bg-bg" />}>
        <AppShell>{children}</AppShell>
      </Suspense>
    </ToastProvider>
  )
}
