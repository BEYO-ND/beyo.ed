import React from 'react'
import { PackageOpen } from 'lucide-react'
import { cn } from '@/lib/utils'

interface EmptyStateProps {
  icon?: React.ReactNode
  title: string
  description?: string
  action?: React.ReactNode
  className?: string
}

export default function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-2xl border border-dashed border-border-strong bg-bg-warm/60 px-6 py-16 text-center',
        className
      )}
    >
      <span className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-soft text-accent ring-1 ring-accent/10">
        {icon ?? <PackageOpen className="h-7 w-7" />}
      </span>
      <h3 className="font-display text-xl font-semibold text-ink">{title}</h3>
      {description && (
        <p className="mt-2 max-w-md text-sm leading-relaxed text-text-2">{description}</p>
      )}
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}
