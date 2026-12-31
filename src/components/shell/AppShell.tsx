'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion } from 'framer-motion'
import {
  LayoutDashboard,
  GraduationCap,
  BookOpenCheck,
  FilePenLine,
  LayoutTemplate,
  LibraryBig,
  Image,
  FileOutput,
  Settings,
  Menu,
  X,
  Sun,
  Moon,
} from 'lucide-react'
import { useTheme } from '@/lib/theme'
import { cn } from '@/lib/utils'

const NAV_ITEMS = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/studio', label: 'Education Studio', icon: GraduationCap },
  { href: '/publishing', label: 'Academic Publishing', icon: BookOpenCheck },
  { href: '/editor', label: 'Document Editor', icon: FilePenLine },
  { href: '/templates', label: 'Templates', icon: LayoutTemplate },
  { href: '/library', label: 'My Library', icon: LibraryBig },
  { href: '/assets', label: 'Asset Manager', icon: Image },
  { href: '/exports', label: 'Export & Publishing', icon: FileOutput },
  { href: '/settings', label: 'Settings', icon: Settings },
]

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const { theme, toggle } = useTheme()
  const [mobileOpen, setMobileOpen] = useState(false)

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/'
    return pathname === href || pathname.startsWith(`${href}/`)
  }

  const sidebar = (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-[260px] flex-col border-r border-border bg-surface md:flex">
      <div className="flex h-[72px] items-center gap-3 border-b border-border px-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-dark font-display text-xl font-bold text-white shadow-sm">
          B
        </div>
        <div className="leading-none">
          <div className="font-display text-[22px] font-bold tracking-[-0.01em] text-ink">
            Bey<span className="text-accent">on</span>
            <span className="text-ink/70">.ed</span>
          </div>
          <div className="mt-1 text-[9px] font-semibold uppercase tracking-[0.22em] text-text-3">
            Education &amp; Publishing
          </div>
        </div>
      </div>

      <div className="px-4 pt-5 pb-2">
        <p className="px-2 text-[10px] font-bold uppercase tracking-[0.18em] text-text-3">
          Workspace
        </p>
      </div>
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 pb-4">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const active = isActive(item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold transition-all duration-150',
                active
                  ? 'bg-primary-dark text-white shadow-sm'
                  : 'text-text-2 hover:bg-surface-2 hover:text-text'
              )}
            >
              <Icon
                className={cn(
                  'h-[18px] w-[18px] shrink-0',
                  active ? 'text-white/90' : 'text-text-3 group-hover:text-accent'
                )}
              />
              <span className="truncate">{item.label}</span>
            </Link>
          )
        })}
      </nav>

      <div className="border-t border-border p-4">
        <div className="rounded-xl border border-border bg-bg-warm p-4">
          <p className="font-display text-sm font-semibold text-ink">Local-first studio</p>
          <p className="mt-1 text-[11px] leading-relaxed text-text-2">
            Your documents stay on this machine. SQLite, offline friendly.
          </p>
        </div>
      </div>
    </aside>
  )

  const mobileNav = (
    <div className="md:hidden">
      <div className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-border bg-header-bg px-4 backdrop-blur">
        <Link href="/" className="flex items-center gap-2 font-display text-xl font-bold text-ink">
          Bey<span className="text-accent">on</span>.ed
        </Link>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggle}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border text-text-2"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border text-text-2"
            aria-label="Open menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {mobileOpen && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="border-b border-border bg-surface px-3 py-3"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const active = isActive(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold',
                  active ? 'bg-primary-dark text-white' : 'text-text-2'
                )}
              >
                <Icon className="h-4.5 w-4.5" />
                {item.label}
              </Link>
            )
          })}
        </motion.div>
      )}
    </div>
  )

  return (
    <div className="min-h-screen bg-bg text-text">
      {sidebar}
      <div className="md:pl-[260px]">
        {mobileNav}
        <header className="sticky top-0 z-30 hidden h-[72px] items-center justify-between border-b border-border bg-header-bg px-8 backdrop-blur md:flex">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-text-3">
              Beyond Studio
            </p>
            <p className="mt-0.5 text-sm font-medium text-text-2">
              Education &amp; Publication Workspace
            </p>
          </div>
          <div className="flex items-center gap-4">
            <span className="hidden items-center gap-2 text-xs font-medium text-text-3 lg:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              Local-first · offline ready
            </span>
            <button
              type="button"
              onClick={toggle}
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-border px-3 text-xs font-semibold text-text-2 transition hover:bg-surface-2 hover:text-text"
              aria-label="Toggle appearance"
            >
              {theme === 'dark' ? (
                <Sun className="h-3.5 w-3.5" />
              ) : (
                <Moon className="h-3.5 w-3.5" />
              )}
              {theme === 'dark' ? 'Light' : 'Dark'}
            </button>
          </div>
        </header>
        <main className="mx-auto max-w-[1440px] px-4 py-8 md:px-8 md:py-10">{children}</main>
      </div>
    </div>
  )
}
