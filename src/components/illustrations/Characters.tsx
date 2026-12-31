import React from 'react'
import { motion } from 'framer-motion'

interface CharacterProps {
  size?: number
  animate?: boolean
  className?: string
}

export const Rabbit = ({ size = 80, animate = true }: CharacterProps) => (
  <motion.svg
    width={size}
    height={size}
    viewBox="0 0 80 80"
    initial={animate ? { scale: 0 } : undefined}
    animate={animate ? { scale: 1 } : undefined}
    transition={{ duration: 0.5, type: 'spring' }}
  >
    {/* Body */}
    <ellipse cx="40" cy="55" rx="20" ry="15" fill="#000000" />
    {/* Head */}
    <circle cx="40" cy="40" r="12" fill="#000000" />
    {/* Ears */}
    <motion.ellipse
      cx="35"
      cy="28"
      rx="4"
      ry="12"
      fill="#000000"
      animate={animate ? { rotate: [-5, 5, -5] } : undefined}
      transition={{ duration: 1, repeat: Infinity }}
    />
    <motion.ellipse
      cx="45"
      cy="28"
      rx="4"
      ry="12"
      fill="#000000"
      animate={animate ? { rotate: [5, -5, 5] } : undefined}
      transition={{ duration: 1, repeat: Infinity }}
    />
    {/* Eyes */}
    <circle cx="36" cy="38" r="2" fill="#FFFFFF" />
    <circle cx="44" cy="38" r="2" fill="#FFFFFF" />
    {/* Nose */}
    <circle cx="40" cy="42" r="1.5" fill="#E4002B" />
    {/* Tail */}
    <circle cx="60" cy="55" r="5" fill="#FFFFFF" stroke="#000000" strokeWidth="2" />
  </motion.svg>
)

export const Turtle = ({ size = 80, animate = true }: CharacterProps) => (
  <motion.svg
    width={size}
    height={size}
    viewBox="0 0 80 80"
    initial={animate ? { scale: 0 } : undefined}
    animate={animate ? { scale: 1 } : undefined}
    transition={{ duration: 0.5, type: 'spring' }}
  >
    {/* Shell */}
    <ellipse cx="40" cy="45" rx="22" ry="18" fill="#00A859" stroke="#000000" strokeWidth="2" />
    {/* Shell pattern */}
    <ellipse cx="40" cy="45" rx="15" ry="12" fill="none" stroke="#000000" strokeWidth="1" />
    <line x1="40" y1="33" x2="40" y2="57" stroke="#000000" strokeWidth="1" />
    <line x1="25" y1="45" x2="55" y2="45" stroke="#000000" strokeWidth="1" />
    {/* Head */}
    <circle cx="62" cy="45" r="8" fill="#00A859" stroke="#000000" strokeWidth="2" />
    {/* Eyes */}
    <circle cx="64" cy="43" r="2" fill="#FFFFFF" />
    <circle cx="66" cy="43" r="0.5" fill="#000000" />
    {/* Legs */}
    <ellipse cx="25" cy="55" rx="6" ry="4" fill="#00A859" stroke="#000000" strokeWidth="2" />
    <ellipse cx="55" cy="55" rx="6" ry="4" fill="#00A859" stroke="#000000" strokeWidth="2" />
    <ellipse cx="30" cy="35" rx="5" ry="3" fill="#00A859" stroke="#000000" strokeWidth="2" />
    <ellipse cx="50" cy="35" rx="5" ry="3" fill="#00A859" stroke="#000000" strokeWidth="2" />
    {/* Tail */}
    <ellipse cx="18" cy="45" rx="4" ry="3" fill="#00A859" stroke="#000000" strokeWidth="2" />
  </motion.svg>
)

export const Calculator = ({ size = 64, animate = true, className }: CharacterProps) => (
  <motion.svg
    className={className}
    width={size}
    height={size}
    viewBox="0 0 64 64"
    initial={animate ? { rotate: -10 } : undefined}
    animate={animate ? { rotate: 10 } : undefined}
    transition={{ duration: 1, repeat: Infinity, repeatType: 'reverse' }}
  >
    {/* Body */}
    <rect
      x="8"
      y="8"
      width="48"
      height="48"
      rx="4"
      fill="#FFFFFF"
      stroke="#000000"
      strokeWidth="2"
    />
    {/* Screen */}
    <rect x="12" y="12" width="40" height="16" fill="#E5E5E5" stroke="#000000" strokeWidth="1" />
    {/* Display number */}
    <text x="32" y="24" textAnchor="middle" fontSize="12" fill="#000000" fontWeight="bold">
      123
    </text>
    {/* Buttons */}
    <circle cx="20" cy="36" r="5" fill="#00A859" stroke="#000000" strokeWidth="1" />
    <circle cx="32" cy="36" r="5" fill="#00A859" stroke="#000000" strokeWidth="1" />
    <circle cx="44" cy="36" r="5" fill="#00A859" stroke="#000000" strokeWidth="1" />
    <circle cx="20" cy="48" r="5" fill="#E4002B" stroke="#000000" strokeWidth="1" />
    <circle cx="32" cy="48" r="5" fill="#E4002B" stroke="#000000" strokeWidth="1" />
    <circle cx="44" cy="48" r="5" fill="#E4002B" stroke="#000000" strokeWidth="1" />
  </motion.svg>
)

export const Book = ({ size = 64, animate = true }: CharacterProps) => (
  <motion.svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    initial={animate ? { rotate: -5 } : undefined}
    animate={animate ? { rotate: 5 } : undefined}
    transition={{ duration: 2, repeat: Infinity, repeatType: 'reverse' }}
  >
    {/* Book spine */}
    <rect x="12" y="12" width="40" height="40" rx="2" fill="#000000" />
    {/* Pages left */}
    <rect x="14" y="14" width="18" height="36" fill="#FFFFFF" stroke="#000000" strokeWidth="1" />
    {/* Pages right */}
    <rect x="32" y="14" width="18" height="36" fill="#FFFFFF" stroke="#000000" strokeWidth="1" />
    {/* Lines representing text */}
    <line x1="16" y1="20" x2="30" y2="20" stroke="#000000" strokeWidth="1" />
    <line x1="16" y1="24" x2="30" y2="24" stroke="#000000" strokeWidth="1" />
    <line x1="16" y1="28" x2="28" y2="28" stroke="#000000" strokeWidth="1" />
    <line x1="34" y1="20" x2="48" y2="20" stroke="#000000" strokeWidth="1" />
    <line x1="34" y1="24" x2="48" y2="24" stroke="#000000" strokeWidth="1" />
    <line x1="34" y1="28" x2="46" y2="28" stroke="#000000" strokeWidth="1" />
  </motion.svg>
)

export const Trophy = ({ size = 64, animate = true }: CharacterProps) => (
  <motion.svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    initial={animate ? { y: -10 } : undefined}
    animate={animate ? { y: 0 } : undefined}
    transition={{ duration: 0.5, repeat: Infinity, repeatType: 'reverse' }}
  >
    {/* Base */}
    <rect x="24" y="52" width="16" height="8" fill="#000000" />
    {/* Stem */}
    <rect x="28" y="44" width="8" height="8" fill="#000000" />
    {/* Cup */}
    <path d="M 16 20 Q 16 44 32 44 Q 48 44 48 20" fill="#E4002B" stroke="#000000" strokeWidth="2" />
    {/* Handles */}
    <path d="M 16 24 Q 8 24 8 32 Q 8 40 16 40" fill="none" stroke="#000000" strokeWidth="2" />
    <path d="M 48 24 Q 56 24 56 32 Q 56 40 48 40" fill="none" stroke="#000000" strokeWidth="2" />
    {/* Star */}
    <polygon points="32,26 34,32 40,32 35,36 37,42 32,38 27,42 29,36 24,32 30,32" fill="#00A859" />
  </motion.svg>
)
