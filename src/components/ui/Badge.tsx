import React from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface BadgeProps {
  children: React.ReactNode
  className?: string
  variant?: 'accent' | 'dark' | 'danger' | 'outline' | 'amber' | 'info' | 'green' | 'red' | 'black'
}

const variantStyles: Record<string, string> = {
  accent: 'bg-accent-soft text-accent-strong border border-accent/20',
  dark: 'bg-primary-dark text-white border border-primary-dark',
  danger: 'bg-danger-soft text-danger border border-danger/20',
  outline: 'bg-transparent text-text-2 border border-border-strong',
  amber: 'bg-amber-soft text-amber border border-amber/20',
  info: 'bg-info-soft text-info border border-info/20',
  green: 'bg-accent-soft text-accent-strong border border-accent/20',
  red: 'bg-danger-soft text-danger border border-danger/20',
  black: 'bg-primary-dark text-white border border-primary-dark',
}

export default function Badge({ children, className, variant = 'accent' }: BadgeProps) {
  return (
    <motion.span
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em]',
        variantStyles[variant],
        className
      )}
    >
      {children}
    </motion.span>
  )
}
