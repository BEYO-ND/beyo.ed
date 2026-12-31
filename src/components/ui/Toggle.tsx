'use client'

import React from 'react'
import { cn } from '@/lib/utils'

interface ToggleProps {
  checked: boolean
  onChange: (v: boolean) => void
  label?: string
  description?: string
  className?: string
}

export default function Toggle({ checked, onChange, label, description, className }: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={cn(
        'flex w-full items-center justify-between gap-3 rounded-xl border-2 px-4 py-3 text-left transition',
        checked ? 'border-accent bg-accent-soft' : 'border-border bg-surface',
        className
      )}
    >
      <span>
        {label && <span className="block text-sm font-bold text-text">{label}</span>}
        {description && <span className="mt-0.5 block text-xs text-text-2">{description}</span>}
      </span>
      <span
        className={cn(
          'relative h-6 w-11 shrink-0 rounded-full transition-colors',
          checked ? 'bg-accent' : 'bg-border-strong'
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform',
            checked ? 'translate-x-5' : 'translate-x-0.5'
          )}
        />
      </span>
    </button>
  )
}
