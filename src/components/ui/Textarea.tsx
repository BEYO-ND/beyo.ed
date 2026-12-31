import React from 'react'
import { cn } from '@/lib/utils'

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

export default function Textarea({ className, ...props }: TextareaProps) {
  return (
    <textarea
      className={cn(
        'w-full rounded-xl border-2 border-border bg-surface px-4 py-2.5 text-sm font-medium text-text placeholder:text-text-3',
        'focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30',
        'disabled:cursor-not-allowed disabled:opacity-60',
        'min-h-[96px] resize-y',
        className
      )}
      {...props}
    />
  )
}
