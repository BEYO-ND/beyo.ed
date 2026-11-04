import React from 'react'
import Link from 'next/link'
import { motion, HTMLMotionProps } from 'framer-motion'
import { cn } from '@/lib/utils'

interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'children' | 'href'> {
  variant?: 'green' | 'red' | 'black' | 'white' | 'outline'
  size?: 'sm' | 'md' | 'lg'
  children: React.ReactNode
  href?: string
}

const variantStyles = {
  green: 'bg-green hover:bg-green-light text-white shadow-lg',
  red: 'bg-red hover:bg-red-light text-white shadow-lg',
  black: 'bg-black hover:bg-gray-800 text-white shadow-lg',
  white: 'bg-white hover:bg-gray-100 text-black border-2 border-black shadow-lg',
  outline: 'bg-transparent hover:bg-gray-100 text-black border-2 border-black',
}

const sizeStyles = {
  sm: 'px-6 py-2 text-sm rounded-lg',
  md: 'px-8 py-3 text-base rounded-xl',
  lg: 'px-10 py-4 text-lg rounded-2xl',
}

export default function Button({
  variant = 'green',
  size = 'md',
  className,
  children,
  href,
  ...props
}: ButtonProps) {
  const buttonContent = (
    <>
      {children}
    </>
  )

  if (href) {
    return (
      <Link href={href} className="inline-block">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className={cn(
            'font-bold transition-all duration-200',
            variantStyles[variant],
            sizeStyles[size],
            className
          )}
          {...props}
        >
          {buttonContent}
        </motion.button>
      </Link>
    )
  }

  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className={cn(
        'font-bold transition-all duration-200',
        variantStyles[variant],
        sizeStyles[size],
        className
      )}
      {...props}
    >
      {buttonContent}
    </motion.button>
  )
}
