import React from 'react'
import { cn } from '@/lib/utils'

interface FieldProps {
  label: string
  children: React.ReactNode
  className?: string
}

export default function Field({ label, children, className }: FieldProps) {
  return (
    <div className={cn('block', className)}>
      <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-text-2">
        {label}
      </span>
      {children}
    </div>
  )
}
