'use client'

import { motion } from 'framer-motion'

export type GeneratedArtVariant = 'constellation' | 'waves'

interface GeneratedArtProps {
  variant?: GeneratedArtVariant
  className?: string
}

interface Orb {
  cx: number
  cy: number
  r: number
  color: string
  opacity: number
}

const ORBS: Orb[] = [
  { cx: 140, cy: 150, r: 72, color: '#00A859', opacity: 0.16 },
  { cx: 660, cy: 130, r: 54, color: '#E4002B', opacity: 0.16 },
  { cx: 540, cy: 330, r: 96, color: '#000000', opacity: 0.08 },
  { cx: 170, cy: 390, r: 64, color: '#00A859', opacity: 0.14 },
  { cx: 730, cy: 460, r: 76, color: '#E4002B', opacity: 0.14 },
]

export default function GeneratedArt({
  variant = 'constellation',
  className,
}: GeneratedArtProps) {
  return (
    <svg
      viewBox="0 0 800 600"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      aria-hidden="true"
    >
      {variant === 'constellation' && (
        <>
          <motion.path
            d="M 80 250 C 220 110, 380 110, 520 190 S 700 350, 740 410"
            fill="none"
            stroke="#00A859"
            strokeWidth={4}
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 4, ease: 'easeInOut' }}
          />
          {ORBS.map((orb, i) => (
            <motion.circle
              key={`orb-${i}`}
              cx={orb.cx}
              cy={orb.cy}
              r={orb.r}
              fill={orb.color}
              animate={{ opacity: [orb.opacity, orb.opacity * 1.9, orb.opacity] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: i * 0.5 }}
            />
          ))}
          {ORBS.map((orb, i) => (
            <motion.circle
              key={`dot-${i}`}
              cx={orb.cx}
              cy={orb.cy}
              r={5}
              fill="#FFFFFF"
              animate={{ opacity: [0.2, 0.9, 0.2] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut', delay: i * 0.9 }}
            />
          ))}
        </>
      )}
      {variant === 'waves' && (
        <>
          <motion.path
            d="M -20 220 Q 150 140, 300 220 T 560 220 T 820 220"
            fill="none"
            stroke="#E4002B"
            strokeWidth={5}
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 5, ease: 'easeInOut' }}
          />
          <motion.path
            d="M -20 300 Q 150 220, 300 300 T 560 300 T 820 300"
            fill="none"
            stroke="#00A859"
            strokeWidth={5}
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 6, delay: 1, ease: 'easeInOut' }}
          />
          {ORBS.slice(0, 3).map((orb, i) => (
            <motion.circle
              key={`wave-orb-${i}`}
              cx={orb.cx}
              cy={orb.cy}
              r={orb.r}
              fill={orb.color}
              animate={{ opacity: [orb.opacity, orb.opacity * 1.9, orb.opacity] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: i * 0.7 }}
            />
          ))}
        </>
      )}
    </svg>
  )
}
