import React from 'react'
import { motion, HTMLMotionProps } from 'framer-motion'
import { cn } from '@/lib/utils'

type Variant =
  | 'primary'
  | 'secondary'
  | 'ghost'
  | 'danger'
  | 'outline'
  | 'dark'
  | 'green'
  | 'red'
  | 'black'
  | 'white'
type Size = 'sm' | 'md' | 'lg'

interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'children' | 'href'> {
  variant?: Variant
  size?: Size
  children: React.ReactNode
  href?: string
}

const variantStyles: Record<Variant, string> = {
  primary:
    'bg-accent text-white shadow-sm hover:bg-accent-strong hover:shadow-md active:translate-y-px',
  secondary:
    'bg-primary-dark text-white shadow-sm hover:bg-primary-dark-2 hover:shadow-md active:translate-y-px',
  dark: 'bg-ink text-white hover:bg-text active:translate-y-px',
  ghost: 'bg-transparent text-text-2 hover:bg-surface-2 hover:text-text',
  danger: 'bg-danger text-white shadow-sm hover:bg-danger/90',
  outline:
    'bg-transparent text-text border border-border-strong hover:border-accent hover:text-accent hover:bg-accent-soft',
  green:
    'bg-accent text-white shadow-sm hover:bg-accent-strong hover:shadow-md active:translate-y-px',
  red: 'bg-danger text-white shadow-sm hover:bg-danger/90 active:translate-y-px',
  black: 'bg-ink text-white hover:bg-text active:translate-y-px',
  white: 'bg-white text-ink border border-border hover:bg-surface-2 active:translate-y-px',
}

const sizeStyles: Record<Size, string> = {
  sm: 'px-3.5 py-2 text-xs rounded-lg',
  md: 'px-5 py-2.5 text-[13px] rounded-xl',
  lg: 'px-6 py-3 text-sm rounded-xl',
}

export default function Button({
  variant = 'primary',
  size = 'md',
  className,
  children,
  href,
  ...props
}: ButtonProps) {
  const classes = cn(
    'inline-flex items-center justify-center gap-2 font-semibold tracking-[0.01em] transition-all duration-200',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30 focus-visible:ring-offset-2 focus-visible:ring-offset-bg',
    'disabled:opacity-50 disabled:pointer-events-none',
    variantStyles[variant],
    sizeStyles[size],
    className
  )

  const content = <span className="inline-flex items-center gap-2">{children}</span>

  if (href) {
    return (
      <a href={href} className={classes}>
        {content}
      </a>
    )
  }

  return (
    <motion.button
      whileHover={{ y: -1 }}
      whileTap={{ scale: 0.985 }}
      className={classes}
      {...props}
    >
      {content}
    </motion.button>
  )
}
