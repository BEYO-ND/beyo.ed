import React from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface CardProps {
  children: React.ReactNode
  className?: string
  variant?:
    'default' | 'muted' | 'outlined' | 'white' | 'red' | 'green' | 'black' | 'elevated' | 'bordered'
}

const cardVariants: Record<string, string> = {
  default: 'border-border bg-surface',
  muted: 'border-border bg-surface-2',
  outlined: 'border-border-strong bg-transparent',
  white: 'border-border bg-white',
  red: 'border-danger/20 bg-danger-soft',
  green: 'border-accent/20 bg-accent-soft',
  black: 'border-ink bg-ink text-white',
  elevated: 'border-border bg-surface shadow-md',
  bordered: 'border-border-strong bg-surface',
}

export default function Card({ children, className, variant = 'default' }: CardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        'rounded-2xl border p-6 shadow-sm',
        cardVariants[variant] ?? cardVariants.default,
        className
      )}
    >
      {children}
    </motion.div>
  )
}
