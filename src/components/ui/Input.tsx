import React from 'react'
import { cn } from '@/lib/utils'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

export default function Input({ className, ...props }: InputProps) {
  return (
    <input
      className={cn(
        'w-full rounded-xl border border-border bg-surface px-4 py-2.5 text-sm text-text placeholder:text-text-3 shadow-[inset_0_1px_2px_rgba(15,31,26,0.03)]',
        'transition focus:border-accent focus:outline-none focus:ring-3 focus:ring-accent/10',
        'disabled:cursor-not-allowed disabled:opacity-60',
        className
      )}
      {...props}
    />
  )
}
