import React from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface BadgeProps {
  children: React.ReactNode
  className?: string
  variant?: 'green' | 'red' | 'black' | 'white' | 'outline'
}

const variantStyles = {
  green: 'bg-green text-white',
  red: 'bg-red text-white',
  black: 'bg-black text-white',
  white: 'bg-white text-black border-2 border-black',
  outline: 'bg-transparent text-black border-2 border-black',
}

export default function Badge({
  children,
  className,
  variant = 'green',
}: BadgeProps) {
  return (
    <motion.span
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      className={cn(
        'inline-flex items-center px-3 py-1 rounded-full text-sm font-bold',
        variantStyles[variant],
        className
      )}
    >
      {children}
    </motion.span>
  )
}
