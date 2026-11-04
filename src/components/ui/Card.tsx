import React from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface CardProps {
  children: React.ReactNode
  className?: string
  variant?: 'default' | 'bordered' | 'elevated'
  animate?: boolean
}

const variantStyles = {
  default: 'bg-white border-2 border-black',
  bordered: 'bg-white border-4 border-black',
  elevated: 'bg-white border-2 border-black shadow-2xl',
}

export default function Card({
  children,
  className,
  variant = 'default',
  animate = true,
}: CardProps) {
  const MotionComponent = animate ? motion.div : 'div'

  return (
    <MotionComponent
      {...(animate && {
        initial: { scale: 0.95, opacity: 0 },
        animate: { scale: 1, opacity: 1 },
        transition: { duration: 0.3 }
      })}
      className={cn(
        'rounded-2xl p-6',
        variantStyles[variant],
        className
      )}
    >
      {children}
    </MotionComponent>
  )
}
